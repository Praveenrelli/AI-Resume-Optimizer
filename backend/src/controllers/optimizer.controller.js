import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { findResumeById } from "../utils/resumeStore.js";
import { generateResumeOptimizations } from "../services/aiOptimizer.service.js";

const applyBulletMutation = (items, targetBind, action, enhanced) => {
  const parts = targetBind.split("_");
  const idx = parseInt(parts[1], 10);
  if (isNaN(idx) || !items?.[idx]) return;

  const entry = items[idx];
  if (!entry.bullets) entry.bullets = [];

  if (parts.length >= 4 && parts[2] === "bullet") {
    const bulletIdx = parseInt(parts[3], 10);
    if (!isNaN(bulletIdx) && action === "replace") {
      entry.bullets[bulletIdx] = enhanced;
      return;
    }
  }
  entry.bullets.push(enhanced);
};

const applySuggestionMutation = (resume, suggestion) => {
  const { targetBind, action, enhanced } = suggestion;

  if (targetBind === "summary") {
    resume.summary =
      action === "append" && resume.summary ? `${resume.summary}\n${enhanced}`.trim() : enhanced;
  } else if (targetBind === "headline") {
    resume.headline = enhanced;
  } else if (targetBind === "skills_technical" || targetBind === "technicalSkills") {
    if (!Array.isArray(resume.technicalSkills)) resume.technicalSkills = [];
    if (!resume.technicalSkills.includes(enhanced)) {
      resume.technicalSkills.push(enhanced);
    }
  } else if (targetBind.startsWith("experience_")) {
    applyBulletMutation(resume.experiences, targetBind, action, enhanced);
  } else if (targetBind.startsWith("project_")) {
    applyBulletMutation(resume.projects, targetBind, action, enhanced);
  }

  resume.isOptimized = true;
  return resume;
};

// Generate AI suggestions for resume
export const getOptimizationSuggestions = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { jobDescription = "" } = req.body || {};

    const resume = await findResumeById(resumeId);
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

    const resume = await findResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    if (!isDbConnected()) {
      const mutated = applySuggestionMutation(structuredClone(resume), suggestion);
      const saved = fallbackStore.updateResume(resumeId, mutated);
      return res.status(200).json({
        success: true,
        message: "Suggestion applied successfully",
        resume: saved,
      });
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
