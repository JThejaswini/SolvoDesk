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