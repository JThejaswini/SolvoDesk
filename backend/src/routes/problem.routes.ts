import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createProblem,
  listProblems,
  getProblem,
  updateProblem,
  deleteProblem,
} from "../controllers/problem.controller";

import {
  logRevision,
  listRevisions,
  listDue,
} from "../controllers/revision.controller";



const router = Router();

router.use(requireAuth); // every route below needs a logged-in user


router.post("/", createProblem);
router.get("/", listProblems);
router.get("/due", listDue);          
router.get("/:id", getProblem);
router.patch("/:id", updateProblem);
router.delete("/:id", deleteProblem);
router.post("/:id/revisions", logRevision);
router.get("/:id/revisions", listRevisions);

export default router;