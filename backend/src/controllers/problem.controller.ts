import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/errors";
import { AuthRequest } from "../middleware/auth";
import {
  createProblemSchema,
  updateProblemSchema,
} from "../schemas/problem.schema";
import { Prisma } from "@prisma/client";
import { listProblemsSchema } from "../schemas/problem.schema";

export const include = {
  tags: { include: { tag: true } },
  _count: { select: { revisions: true } },
};

export function formatProblem(p: any) {
  const { tags, _count, ...rest } = p;
  return {
    ...rest,
    revisionCount: _count.revisions,
    tags: tags.map((pt: any) => pt.tag.name),
  };
}

// For each tag name: reuse the user's tag if it exists, otherwise create it
function tagLinks(userId: string, names: string[]) {
  const unique = [...new Set(names)];
  return unique.map((name) => ({
    tag: {
      connectOrCreate: {
        where: { userId_name: { userId, name } },
        create: { userId, name },
      },
    },
  }));
}

// Same title on the same platform for the same user counts as a duplicate
async function assertNotDuplicate(
  userId: string,
  title: string,
  platform: string | null | undefined,
  excludeId?: string
) {
  const dup = await prisma.problem.findFirst({
    where: {
      userId,
      title: { equals: title, mode: "insensitive" },
      platform: platform ? { equals: platform, mode: "insensitive" } : null,
      ...(excludeId && { id: { not: excludeId } }),
    },
  });
  if (dup) throw new AppError(409, "This problem already exists in your list");
}

export async function createProblem(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const { tags, solvedAt, ...data } = createProblemSchema.parse(req.body);
  await assertNotDuplicate(userId, data.title, data.platform);
  const problem = await prisma.problem.create({
    data: {
      ...data,
      userId,
      solvedAt: data.solved ? solvedAt ?? new Date() : null,
      tags: { create: tagLinks(userId, tags) },
    },
    include,
  });

  res.status(201).json({ problem: formatProblem(problem) });
}

export async function listProblems(req: AuthRequest, res: Response) {
  const q = listProblemsSchema.parse(req.query);

  // Start with the user scope, then add a condition only for filters that were sent
  const where: Prisma.ProblemWhereInput = {
    userId: req.userId,
    ...(q.search && {
      title: { contains: q.search, mode: "insensitive" },
    }),
    ...(q.difficulty && { difficulty: q.difficulty }),
    ...(q.platform && {
      platform: { equals: q.platform, mode: "insensitive" },
    }),
    ...(q.solved !== undefined && { solved: q.solved }),
    ...(q.needsRevision !== undefined && { needsRevision: q.needsRevision }),
    ...(q.tag && {
      tags: {
        some: { tag: { name: { equals: q.tag, mode: "insensitive" } } },
      },
    }),
  };

  const orderBy: Prisma.ProblemOrderByWithRelationInput =
    q.sort === "oldest"
      ? { createdAt: "asc" }
      : q.sort === "title"
      ? { title: "asc" }
      : q.sort === "solvedAt"
      ? { solvedAt: { sort: "desc", nulls: "last" } }
      : { createdAt: "desc" };

  const [total, problems] = await prisma.$transaction([
    prisma.problem.count({ where }),
    prisma.problem.findMany({
      where,
      include,
      orderBy,
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
  ]);

  res.json({
    problems: problems.map(formatProblem),
    total,
    page: q.page,
    totalPages: Math.ceil(total / q.limit),
  });
}

export async function getProblem(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const problem = await prisma.problem.findFirst({
    where: { id, userId: req.userId },
    include,
  });
  if (!problem) throw new AppError(404, "Problem not found");
  res.json({ problem: formatProblem(problem) });
}

export async function updateProblem(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const id = req.params.id as string;
  const existing = await prisma.problem.findFirst({
    where: { id, userId },
  });
  if (!existing) throw new AppError(404, "Problem not found");

  const { tags, solvedAt, ...data } = updateProblemSchema.parse(req.body);

  if (data.title !== undefined || data.platform !== undefined) {
    await assertNotDuplicate(
      userId,
      data.title ?? existing.title,
      data.platform !== undefined ? data.platform : existing.platform,
      existing.id // don't count the problem against itself
    );
  }

  // Keep solvedAt consistent with the solved flag
  let solvedAtValue: Date | null | undefined = undefined;
  if (data.solved === true) {
    solvedAtValue = solvedAt ?? existing.solvedAt ?? new Date();
  } else if (data.solved === false) {
    solvedAtValue = null;
  } else if (solvedAt) {
    solvedAtValue = solvedAt;
  }

  const problem = await prisma.problem.update({
    where: { id: existing.id },
    data: {
      ...data,
      ...(solvedAtValue !== undefined && { solvedAt: solvedAtValue }),
      // If tags were sent, replace the old set with the new one
      ...(tags && {
        tags: { deleteMany: {}, create: tagLinks(userId, tags) },
      }),
    },
    include,
  });

  res.json({ problem: formatProblem(problem) });
}

export async function deleteProblem(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const existing = await prisma.problem.findFirst({
    where: { id, userId: req.userId },
  });
  if (!existing) throw new AppError(404, "Problem not found");

  await prisma.problem.delete({ where: { id: existing.id } });
  res.status(204).send();
}