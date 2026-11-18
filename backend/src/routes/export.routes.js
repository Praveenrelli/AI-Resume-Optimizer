import express from "express";
import { exportDocx, exportPdf } from "../controllers/export.controller.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/docx/:resumeId", optionalAuth, exportDocx);
router.get("/pdf/:resumeId", optionalAuth, exportPdf);
router.post("/pdf", optionalAuth, exportPdf);

export default router;
