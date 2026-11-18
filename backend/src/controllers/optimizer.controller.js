import { Resume } from "../models/Resume.js";
import { generateResumeOptimizations } from "../services/aiOptimizer.service.js";

// Generate AI suggestions for resume
export const getOptimizationSuggestions = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { jobDescription = "" } = req.body;

    const resume = await Resume.findById(resumeId);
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
    const { suggestion } = req.body;

    if (!suggestion || !suggestion.targetBind) {
      return res.status(400).json({ success: false, message: "Invalid suggestion payload" });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const { targetBind, action, enhanced } = suggestion;

    // Apply change based on targetBind
    if (targetBind === "summary") {
      if (action === "append" && resume.summary) {
        resume.summary = `${resume.summary}\n${enhanced}`.trim();
      } else {
        resume.summary = enhanced;
      }
    } else if (targetBind === "headline") {
      resume.headline = enhanced;
    } else if (targetBind === "skills_technical" || targetBind === "technicalSkills") {
      if (!resume.technicalSkills.includes(enhanced)) {
        resume.technicalSkills.push(enhanced);
      }
    } else if (targetBind.startsWith("experience_")) {
      // E.g. experience_0_bullet_1 or experience_0
      const parts = targetBind.split("_");
      const expIndex = parseInt(parts[1], 10);

      if (!isNaN(expIndex) && resume.experiences[expIndex]) {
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
          // append to experience
          exp.bullets.push(enhanced);
        }
      }
    }

    resume.isOptimized = true;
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
