import { JobMatch } from "../models/JobMatch.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { findResumeById } from "../utils/resumeStore.js";
import { matchResumeWithJobDescription } from "../services/jobMatcher.service.js";

export const matchJobDescription = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { jobDescription, jobTitle = "", company = "" } = req.body || {};

    if (!jobDescription || jobDescription.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Job Description (minimum 20 characters).",
      });
    }

    const resume = await findResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    console.log(`[JobMatch] Matching resume ${resumeId} against JD...`);
    const matchAnalysis = await matchResumeWithJobDescription(resume, jobDescription, jobTitle);

    const payload = {
      resumeId,
      jobTitle,
      company,
      jobDescription,
      matchScore: matchAnalysis.matchScore,
      matchingSkills: matchAnalysis.matchingSkills,
      missingSkills: matchAnalysis.missingSkills,
      matchingKeywords: matchAnalysis.matchingKeywords,
      missingKeywords: matchAnalysis.missingKeywords,
      experienceRelevance: matchAnalysis.experienceRelevance,
      recommendations: matchAnalysis.recommendations,
    };

    const record = isDbConnected()
      ? await JobMatch.create(payload)
      : fallbackStore.createJobMatch(payload);

    return res.status(200).json({
      success: true,
      match: record,
    });
  } catch (error) {
    console.error("Job Match Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
