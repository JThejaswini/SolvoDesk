import { z } from "zod";

export const logRevisionSchema = z.object({
  confidence: z.number().int().min(1).max(5),
  notes: z.string().trim().optional(),
});