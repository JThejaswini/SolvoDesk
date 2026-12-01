import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createProblem,
  listProblems,
  getProblem,
  updateProblem,
  deleteProblem,
} from "../controllers/problem.controller";

const router = Router();

router.use(requireAuth); // every route below needs a logged-in user

router.post("/", createProblem);
router.get("/", listProblems);
router.get("/:id", getProblem);
router.patch("/:id", updateProblem);
router.delete("/:id", deleteProblem);

export default router;