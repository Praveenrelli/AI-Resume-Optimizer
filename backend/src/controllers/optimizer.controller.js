import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { generateResumeOptimizations } from "../services/aiOptimizer.service.js";

const applySuggestionMutation = (resume, suggestion) => {
  const { targetBind, action, enhanced } = suggestion;

  if (targetBind === "summary") {
    if (action === "append" && resume.summary) {
      resume.summary = `${resume.summary}\n${enhanced}`.trim();
    } else {
      resume.summary = enhanced;
    }
  } else if (targetBind === "headline") {
    resume.headline = enhanced;
  } else if (targetBind === "skills_technical" || targetBind === "technicalSkills") {
    if (!Array.isArray(resume.technicalSkills)) resume.technicalSkills = [];
    if (!resume.technicalSkills.includes(enhanced)) {
      resume.technicalSkills.push(enhanced);
    }
  } else if (targetBind.startsWith("experience_")) {
    const parts = targetBind.split("_");
    const expIndex = parseInt(parts[1], 10);

    if (!isNaN(expIndex) && resume.experiences?.[expIndex]) {
      const exp = resume.experiences[expIndex];
      if (!exp.bullets) exp.bullets = [];

      if (parts.length >= 4 && parts[2] === "bullet") {
        const bulletIdx = parseInt(parts[3], 10);
        if (!isNaN(bulletIdx) && action === "replace") {
          exp.bullets[bulletIdx] = enhanced;
        } else {
          exp.bullets.push(enhanced);
        }
      } else {
        exp.bullets.push(enhanced);
      }
    }
  }

  resume.isOptimized = true;
  return resume;
};

// Generate AI suggestions for resume
export const getOptimizationSuggestions = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { jobDescription = "" } = req.body || {};

    let resume;
    if (!isDbConnected()) {
      resume = fallbackStore.getResumeById(resumeId);
    } else {
      if (!mongoose.Types.ObjectId.isValid(resumeId)) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      resume = await Resume.findById(resumeId);
    }

    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    console.log(`[Optimizer] Generating AI enhancements for resume ${resumeId}...`);
    const optimizations = await generateResumeOptimizations(resume, jobDescription);

    return res.status(200).json({
      success: true,
      optimizations,
    });
  } catch (error) {
    console.error("Optimizer Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Apply an accepted optimization suggestion to the resume
export const applySuggestion = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { suggestion } = req.body || {};

    if (!suggestion || !suggestion.targetBind) {
      return res.status(400).json({ success: false, message: "Invalid suggestion payload" });
    }

    if (!isDbConnected()) {
      const existing = fallbackStore.getResumeById(resumeId);
      if (!existing) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      const mutated = applySuggestionMutation(structuredClone(existing), suggestion);
      const saved = fallbackStore.updateResume(resumeId, mutated);
      return res.status(200).json({
        success: true,
        message: "Suggestion applied successfully",
        resume: saved,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    applySuggestionMutation(resume, suggestion);
    await resume.save();

    return res.status(200).json({
      success: true,
      message: "Suggestion applied successfully",
      resume,
    });
  } catch (error) {
    console.error("Apply suggestion error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
