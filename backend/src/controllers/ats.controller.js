import { AtsScore } from "../models/AtsScore.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { findResumeById, updateResumeById } from "../utils/resumeStore.js";
import { calculateAtsScore } from "../services/atsScoring.service.js";

// Get latest ATS score for a resume
export const getAtsScore = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await findResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    let score = !isDbConnected()
      ? fallbackStore.getLatestAtsScore(resumeId)
      : await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });

    if (!score) {
      const computed = calculateAtsScore(resume);
      score = !isDbConnected()
        ? fallbackStore.createAtsScore({ resumeId, ...computed })
        : await AtsScore.create({ resumeId, ...computed });
    }

    return res.status(200).json({ success: true, score });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Recalculate ATS score after user optimizations / edits
export const recalculateAtsScore = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const { targetJobDescription = "", resumeData } = req.body || {};

    const resume = await findResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const previousScoreRecord = !isDbConnected()
      ? fallbackStore.getLatestAtsScore(resumeId)
      : await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });

    const effectiveResume = resumeData ? { ...resume, ...resumeData, rawText: resume.rawText || "" } : resume;
    const previousOverallScore = previousScoreRecord ? previousScoreRecord.overallScore : resume.latestAtsScore || 0;

    const newScoreData = calculateAtsScore(effectiveResume, targetJobDescription);
    const nextVersion = previousScoreRecord ? (previousScoreRecord.versionNumber || 1) + 1 : 2;
    const scorePayload = {
      resumeId,
      overallScore: newScoreData.overallScore,
      categories: newScoreData.categories,
      strengths: newScoreData.strengths,
      weaknesses: newScoreData.weaknesses,
      missingInformation: newScoreData.missingInformation,
      matchingSkills: newScoreData.matchingSkills || [],
      missingSkills: newScoreData.missingSkills || [],
      matchingKeywords: newScoreData.matchingKeywords || [],
      missingKeywords: newScoreData.missingKeywords || [],
      recommendations: newScoreData.recommendations,
      disclaimer: newScoreData.disclaimer || "",
      targetJobDescription,
      versionNumber: nextVersion,
    };

    const categoryDiffs = {};
    Object.entries(newScoreData.categories || {}).forEach(([k, cat]) => {
      const prev = previousScoreRecord?.categories?.[k]?.score ?? cat.score;
      categoryDiffs[k] = {
        label: cat.label,
        previous: prev,
        current: cat.score,
        diff: cat.score - prev,
      };
    });

    const newRecord = !isDbConnected()
      ? fallbackStore.createAtsScore(scorePayload)
      : await AtsScore.create(scorePayload);

    await updateResumeById(resumeId, { latestAtsScore: newScoreData.overallScore });

    const scoreDiff = newScoreData.overallScore - previousOverallScore;

    return res.status(200).json({
      success: true,
      message: "Score recalculated successfully",
      score: newRecord,
      comparison: {
        previousScore: previousOverallScore,
        newScore: newScoreData.overallScore,
        scoreDiff,
        isImproved: scoreDiff > 0,
        resolvedIssuesCount: Math.max(0, (previousScoreRecord?.weaknesses?.length || 0) - newScoreData.weaknesses.length),
        categoryDiffs,
      },
    });
  } catch (error) {
    console.error("Recalculate error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
