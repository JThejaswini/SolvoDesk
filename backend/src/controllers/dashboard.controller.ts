import { Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export async function getDashboard(req: AuthRequest, res: Response) {
  const userId = req.userId!;
  const now = new Date();

  const [
    total,
    solved,
    needsRevision,
    dueNow,
    totalRevisions,
    byDifficulty,
    byPlatform,
    byTag,
    solvedOverTime,
    revisionsOverTime,
  ] = await Promise.all([
    prisma.problem.count({ where: { userId } }),
    prisma.problem.count({ where: { userId, solved: true } }),
    prisma.problem.count({ where: { userId, needsRevision: true } }),
    prisma.problem.count({
      where: {
        userId,
        OR: [
          { nextReviewAt: { lte: now } },
          { needsRevision: true, nextReviewAt: null },
        ],
      },
    }),
    prisma.revision.count({ where: { userId } }),

    prisma.problem.groupBy({
      by: ["difficulty"],
      where: { userId },
      _count: { _all: true },
    }),

    prisma.problem.groupBy({
      by: ["platform"],
      where: { userId },
      _count: { _all: true },
    }),

    // Tag distribution: join table -> tag name, counted per tag
    prisma.$queryRaw<{ name: string; count: number }[]>(Prisma.sql`
      SELECT t."name", COUNT(*)::int AS count
      FROM "ProblemTag" pt
      JOIN "Tag" t ON t."id" = pt."tagId"
      WHERE t."userId" = ${userId}
      GROUP BY t."name"
      ORDER BY count DESC
      LIMIT 10
    `),

    // Problems solved per day, last 30 days
    prisma.$queryRaw<{ day: Date; count: number }[]>(Prisma.sql`
      SELECT DATE_TRUNC('day', "solvedAt") AS day, COUNT(*)::int AS count
      FROM "Problem"
      WHERE "userId" = ${userId}
        AND "solved" = true
        AND "solvedAt" >= NOW() - INTERVAL '30 days'
      GROUP BY day
      ORDER BY day
    `),

    // Revisions per day, last 30 days
    prisma.$queryRaw<{ day: Date; count: number }[]>(Prisma.sql`
      SELECT DATE_TRUNC('day', "revisedAt") AS day, COUNT(*)::int AS count
      FROM "Revision"
      WHERE "userId" = ${userId}
        AND "revisedAt" >= NOW() - INTERVAL '30 days'
      GROUP BY day
      ORDER BY day
    `),
  ]);

  res.json({
    totals: {
      total,
      solved,
      unsolved: total - solved,
      needsRevision,
      dueNow,
      totalRevisions,
    },
    byDifficulty: byDifficulty.map((d) => ({
      difficulty: d.difficulty,
      count: d._count._all,
    })),
    byPlatform: byPlatform.map((p) => ({
      platform: p.platform ?? "Unknown",
      count: p._count._all,
    })),
    byTag,
    solvedOverTime,
    revisionsOverTime,
  });
}