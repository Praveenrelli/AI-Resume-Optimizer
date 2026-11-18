import express from "express";
import { getAtsScore, recalculateAtsScore } from "../controllers/ats.controller.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/:resumeId", optionalAuth, getAtsScore);
router.post("/recalculate/:resumeId", optionalAuth, recalculateAtsScore);

export default router;
