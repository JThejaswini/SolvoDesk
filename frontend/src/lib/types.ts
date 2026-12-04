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