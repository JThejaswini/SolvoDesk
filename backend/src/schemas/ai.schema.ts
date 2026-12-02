import { z } from "zod";

export const parseInputSchema = z.object({
  text: z.string().trim().min(5, "Describe the problem a bit more").max(1000),
});

// What we accept back from the model. null means "the model wasn't sure".
export const aiProblemSchema = z.object({
  title: z.string().trim().min(1),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).nullable().default(null),
  platform: z.string().trim().min(1).nullable().default(null),
  tags: z.array(z.string().trim().min(1)).default([]),
  solved: z.boolean().default(false),
  needsRevision: z.boolean().default(false),
  notes: z.string().trim().nullable().default(null),
});