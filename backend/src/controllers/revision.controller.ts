import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/errors";
import { AuthRequest } from "../middleware/auth";
import { logRevisionSchema } from "../schemas/revision.schema";
import { include, formatProblem } from "./problem.controller";

// confidence -> days until the next review
const INTERVAL_DAYS: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };
const DAY_MS = 24 * 60 * 60 * 1000;

export async function logRevision(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const id = req.params.id as string;
  const { confidence, notes } = logRevisionSchema.parse(req.body);

  const problem = await prisma.problem.findFirst({ where: { id, userId } });
  if (!problem) throw new AppError(404, "Problem not found");

  const now = new Date();
  const next = new Date(now.getTime() + INTERVAL_DAYS[confidence] * DAY_MS);

  // Both writes succeed together, or neither does
  const [revision, updated] = await prisma.$transaction([
    prisma.revision.create({
      data: { problemId: problem.id, userId, confidence, notes, revisedAt: now },
    }),
    prisma.problem.update({
      where: { id: problem.id },
      data: {
        lastRevisedAt: now,
        nextReviewAt: next,
        needsRevision: confidence <= 2, // still shaky -> keep flagged
      },
      include,
    }),
  ]);

  res.status(201).json({ revision, problem: formatProblem(updated) });
}

export async function listRevisions(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const problem = await prisma.problem.findFirst({
    where: { id, userId: req.userId },
  });
  if (!problem) throw new AppError(404, "Problem not found");

  const revisions = await prisma.revision.findMany({
    where: { problemId: problem.id },
    orderBy: { revisedAt: "desc" },
  });
  res.json({ revisions });
}

export async function listDue(req: AuthRequest, res: Response) {
  const problems = await prisma.problem.findMany({
    where: {
      userId: req.userId,
      OR: [
        { nextReviewAt: { lte: new Date() } },
        { needsRevision: true, nextReviewAt: null },
      ],
    },
    include,
    orderBy: { nextReviewAt: { sort: "asc", nulls: "first" } },
  });
  res.json({ problems: problems.map(formatProblem) });
}