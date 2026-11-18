import express from "express";
import {
  uploadAndParseResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume,
} from "../controllers/resume.controller.js";
import { uploadResume } from "../middleware/upload.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/upload", optionalAuth, uploadResume.single("resume"), uploadAndParseResume);
router.get("/", optionalAuth, getResumes);
router.get("/:id", optionalAuth, getResumeById);
router.put("/:id", optionalAuth, updateResume);
router.delete("/:id", optionalAuth, deleteResume);

export default router;
