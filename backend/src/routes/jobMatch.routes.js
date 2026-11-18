import express from "express";
import { matchJobDescription } from "../controllers/jobMatch.controller.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/match/:resumeId", optionalAuth, matchJobDescription);

export default router;
