import { Resume } from "../models/Resume.js";
import { AtsScore } from "../models/AtsScore.js";
import { calculateAtsScore } from "../services/atsScoring.service.js";

// Get latest ATS score for a resume
export const getAtsScore = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const score = await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });

    if (!score) {
      // If no score exists yet, compute one
      const resume = await Resume.findById(resumeId);
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      const computed = calculateAtsScore(resume);
      const newRecord = await AtsScore.create({
        resumeId,
        ...computed,
      });
      return res.status(200).json({ success: true, score: newRecord });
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
    const { targetJobDescription = "" } = req.body;

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    // Get previous score for before & after diff
    const previousScoreRecord = await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });
    const previousOverallScore = previousScoreRecord ? previousScoreRecord.overallScore : resume.latestAtsScore || 0;

    // Recalculate score
    const newScoreData = calculateAtsScore(resume, targetJobDescription);

    // Save new audit record
    const nextVersion = previousScoreRecord ? (previousScoreRecord.versionNumber || 1) + 1 : 2;
    const newRecord = await AtsScore.create({
      resumeId,
      overallScore: newScoreData.overallScore,
      categories: newScoreData.categories,
      strengths: newScoreData.strengths,
      weaknesses: newScoreData.weaknesses,
      missingInformation: newScoreData.missingInformation,
      recommendations: newScoreData.recommendations,
      targetJobDescription,
      versionNumber: nextVersion,
    });

    // Update resume latest score
    resume.latestAtsScore = newScoreData.overallScore;
    await resume.save();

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
      },
    });
  } catch (error) {
    console.error("Recalculate error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
