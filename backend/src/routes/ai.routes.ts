import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth";
import { parseProblem } from "../controllers/ai.controller";

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { error: "Too many AI requests, slow down" },
});

router.post("/parse-problem", requireAuth, aiLimiter, parseProblem);

export default router;