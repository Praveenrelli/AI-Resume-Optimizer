import express from "express";
import {
  uploadAndParseResume,
  createResume,
  getResumes,
  getResumeById,
  updateResume,
  saveResumeVersion,
  deleteResume,
} from "../controllers/resume.controller.js";
import { uploadResume } from "../middleware/upload.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/upload", optionalAuth, uploadResume.single("resume"), uploadAndParseResume);
router.post("/", optionalAuth, createResume);
router.get("/", optionalAuth, getResumes);
router.get("/:id", optionalAuth, getResumeById);
router.put("/:id", optionalAuth, updateResume);
router.post("/:id/versions", optionalAuth, saveResumeVersion);
router.delete("/:id", optionalAuth, deleteResume);

export default router;
