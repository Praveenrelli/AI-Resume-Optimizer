import express from "express";
import { getOptimizationSuggestions, applySuggestion } from "../controllers/optimizer.controller.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/suggestions/:resumeId", optionalAuth, getOptimizationSuggestions);
router.post("/apply/:resumeId", optionalAuth, applySuggestion);

export default router;
