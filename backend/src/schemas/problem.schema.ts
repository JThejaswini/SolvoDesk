import {z} from "zod";

export const createProblemSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  platform: z.string().trim().min(1).optional(),
  url: z.string().url().optional(),
  notes: z.string().optional(),
  solved: z.boolean().optional().default(false),
  solvedAt: z.coerce.date().optional(),
  needsRevision: z.boolean().optional().default(false),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
});

// For editing: every field becomes optional
export const updateProblemSchema = createProblemSchema.partial();

const boolString = z
  .enum(["true", "false"])
  .transform((v) => v === "true");

export const listProblemsSchema = z.object({
  search: z.string().trim().optional(),
  difficulty: z.string().trim().transform((v) => v.toUpperCase()).pipe(z.enum(["EASY", "MEDIUM", "HARD"])).optional(),
  platform: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  solved: boolString.optional(),
  needsRevision: boolString.optional(),
  sort: z.enum(["newest", "oldest", "title", "solvedAt"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});