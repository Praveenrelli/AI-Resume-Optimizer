import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { AtsScore } from "../models/AtsScore.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { calculateAtsScore } from "../services/atsScoring.service.js";

// Get latest ATS score for a resume
export const getAtsScore = async (req, res) => {
  try {
    const { resumeId } = req.params;

    if (!isDbConnected()) {
      const resume = fallbackStore.getResumeById(resumeId);
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      let score = fallbackStore.getLatestAtsScore(resumeId);
      if (!score) {
        const computed = calculateAtsScore(resume);
        score = fallbackStore.createAtsScore({ resumeId, ...computed });
      }
      return res.status(200).json({ success: true, score });
    }

    if (!mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const score = await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });
    if (!score) {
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
    const { targetJobDescription = "" } = req.body || {};

    if (!isDbConnected()) {
      const resume = fallbackStore.getResumeById(resumeId);
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      const previousScoreRecord = fallbackStore.getLatestAtsScore(resumeId);
      const previousOverallScore = previousScoreRecord ? previousScoreRecord.overallScore : resume.latestAtsScore || 0;
      const newScoreData = calculateAtsScore(resume, targetJobDescription);
      const nextVersion = previousScoreRecord ? (previousScoreRecord.versionNumber || 1) + 1 : 2;
      const newRecord = fallbackStore.createAtsScore({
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
      fallbackStore.updateResume(resumeId, { latestAtsScore: newScoreData.overallScore });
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
    }

    if (!mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const previousScoreRecord = await AtsScore.findOne({ resumeId }).sort({ createdAt: -1 });
    const previousOverallScore = previousScoreRecord ? previousScoreRecord.overallScore : resume.latestAtsScore || 0;

    const newScoreData = calculateAtsScore(resume, targetJobDescription);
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
