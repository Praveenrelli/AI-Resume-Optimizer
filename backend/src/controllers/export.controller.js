import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { generateResumeDocx, generatePdfFromHtml, generatePdfFromResume } from "../services/export.service.js";

const findResumeForExport = async (resumeId) => {
  if (!isDbConnected()) {
    return fallbackStore.getResumeById(resumeId);
  }
  if (!mongoose.Types.ObjectId.isValid(resumeId)) {
    return null;
  }
  return Resume.findById(resumeId);
};

// Export resume as Word (.docx) - High-fidelity layout
export const exportDocx = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await findResumeForExport(resumeId);

    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const docxBuffer = await generateResumeDocx(resume);
    const filename = `${(resume.personalInfo?.fullName || "Resume").replace(/\s+/g, "_")}_Optimized.docx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    return res.send(docxBuffer);
  } catch (error) {
    console.error("Export DOCX Error:", error);
    return res.status(500).json({ success: false, message: "Failed to generate DOCX file" });
  }
};

// Export resume as PDF - Supports both direct resumeId (GET) and custom HTML (POST)
export const exportPdf = async (req, res) => {
  try {
    const resumeId = req.params.resumeId || req.body?.resumeId;
    const html = req.body?.html;

    let pdfBuffer;
    let filename = "Resume_Optimized.pdf";

    if (resumeId) {
      const resume = await findResumeForExport(resumeId);
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      filename = `${(resume.personalInfo?.fullName || "Resume").replace(/\s+/g, "_")}_Optimized.pdf`;
      pdfBuffer = await generatePdfFromResume(resume);
    } else if (html) {
      filename = req.body.filename || "Resume_Optimized.pdf";
      pdfBuffer = await generatePdfFromHtml({ html });
    } else {
      return res.status(400).json({
        success: false,
        message: "Resume ID or HTML content is required to generate PDF",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("Export PDF Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate PDF document",
      error: error.message,
    });
  }
};
