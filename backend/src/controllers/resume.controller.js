import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { AtsScore } from "../models/AtsScore.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { convertFileToText } from "../services/fileConversion.service.js";
import { parseResumeWithAI, parseResumeHeuristic, normalizeParsedResume } from "../services/aiParser.service.js";
import { calculateAtsScore } from "../services/atsScoring.service.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Upload and Parse Resume
export const uploadAndParseResume = async (req, res) => {
  try {
    const file = req.file;
    const resumeText = req.body?.resumeText;

    if (!file && (!resumeText || !resumeText.trim())) {
      return res.status(400).json({ success: false, message: "Please upload a resume file or paste resume text." });
    }

    let rawText = "";
    let extension = "txt";
    let originalFileName = "Pasted_Resume.txt";

    if (file) {
      console.log(`[Upload] Processing ${file.originalname} (${file.size} bytes)...`);
      try {
        const converted = await convertFileToText(file);
        rawText = converted.rawText;
        extension = converted.extension;
        originalFileName = file.originalname;
      } catch (conversionErr) {
        return res.status(400).json({
          success: false,
          message: conversionErr.message || "Failed to extract text from uploaded resume.",
        });
      }
    } else {
      console.log(`[Upload] Processing pasted resume text (${resumeText.length} chars)...`);
      rawText = resumeText.trim();
    }

    // 2. Parse structured data using AI (with deterministic fallback)
    console.log("[AI] Parsing resume fields with zero-hallucination engine...");
    let parsedData;
    try {
      parsedData = await parseResumeWithAI(rawText);
    } catch (aiErr) {
      console.warn("[AI] AI parsing error, falling back to deterministic heuristic parsing:", aiErr.message);
      parsedData = parseResumeHeuristic(rawText);
    }
    parsedData = normalizeParsedResume(parsedData);

    // 3. Compute baseline ATS Score
    const jobDescription = req.body?.jobDescription || "";
    const initialAtsScore = calculateAtsScore(
      { ...parsedData, rawText },
      jobDescription
    );

    const resumePayload = {
      userId: req.user?._id || null,
      title: parsedData.personalInfo?.fullName
        ? `${parsedData.personalInfo.fullName}'s Resume`
        : originalFileName,
      originalFileName,
      fileType: extension,
      rawText,
      ...parsedData,
      latestAtsScore: initialAtsScore.overallScore,
    };

    // 4. Save to Database (or fallback store if DB is unreachable)
    let resume;
    let atsRecord;
    if (isDbConnected()) {
      resume = await Resume.create(resumePayload);
      atsRecord = await AtsScore.create({
        resumeId: resume._id,
        overallScore: initialAtsScore.overallScore,
        categories: initialAtsScore.categories,
        strengths: initialAtsScore.strengths,
        weaknesses: initialAtsScore.weaknesses,
        missingInformation: initialAtsScore.missingInformation,
        recommendations: initialAtsScore.recommendations,
        targetJobDescription: jobDescription,
      });
    } else {
      resume = fallbackStore.createResume(resumePayload);
      atsRecord = fallbackStore.createAtsScore({
        resumeId: resume._id,
        overallScore: initialAtsScore.overallScore,
        categories: initialAtsScore.categories,
        strengths: initialAtsScore.strengths,
        weaknesses: initialAtsScore.weaknesses,
        missingInformation: initialAtsScore.missingInformation,
        recommendations: initialAtsScore.recommendations,
        targetJobDescription: jobDescription,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Resume uploaded and parsed successfully.",
      resume,
      atsScore: atsRecord,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to process and parse resume.",
    });
  }
};

// Get all resumes for user / session
export const getResumes = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const resumes = fallbackStore.getResumes();
      return res.status(200).json({ success: true, count: resumes.length, resumes });
    }
    const filter = req.user ? { userId: req.user._id } : {};
    const resumes = await Resume.find(filter).sort({ updatedAt: -1 }).limit(25);
    return res.status(200).json({ success: true, count: resumes.length, resumes });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get single resume by ID
export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const resume = fallbackStore.getResumeById(id);
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      const latestAts = fallbackStore.getLatestAtsScore(resume._id);
      return res.status(200).json({ success: true, resume, latestAts });
    }

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    const latestAts = await AtsScore.findOne({ resumeId: resume._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, resume, latestAts });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update resume (Resume Builder / Editor updates)
export const updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { _id, __v, createdAt, updatedAt, ...safeUpdates } = req.body || {};

    if (!isDbConnected()) {
      const updatedResume = fallbackStore.updateResume(id, safeUpdates);
      if (!updatedResume) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      return res.status(200).json({
        success: true,
        message: "Resume updated successfully",
        resume: updatedResume,
      });
    }

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    const updatedResume = await Resume.findByIdAndUpdate(
      id,
      { $set: safeUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedResume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      resume: updatedResume,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete resume
export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const deleted = fallbackStore.deleteResume(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Resume not found" });
      }
      return res.status(200).json({ success: true, message: "Resume deleted successfully" });
    }

    if (!isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    const resume = await Resume.findByIdAndDelete(id);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    await AtsScore.deleteMany({ resumeId: id });
    return res.status(200).json({ success: true, message: "Resume deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
