export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export type Problem = {
  id: string;
  title: string;
  difficulty: Difficulty;
  platform: string | null;
  url: string | null;
  notes: string | null;
  solved: boolean;
  solvedAt: string | null;
  needsRevision: boolean;
  lastRevisedAt: string | null;
  nextReviewAt: string | null;
  revisionCount: number;
  tags: string[];
};

export type ProblemList = {
  problems: Problem[];
  total: number;
  page: number;
  totalPages: number;
};

export type Revision = {
  id: string;
  confidence: number;
  notes: string | null;
  revisedAt: string;
};

export type DashboardData = {
  totals: {
    total: number;
    solved: number;
    unsolved: number;
    needsRevision: number;
    dueNow: number;
    totalRevisions: number;
  };
  byDifficulty: { difficulty: Difficulty; count: number }[];
  byPlatform: { platform: string; count: number }[];
  byTag: { name: string; count: number }[];
  solvedOverTime: { day: string; count: number }[];
  revisionsOverTime: { day: string; count: number }[];
};