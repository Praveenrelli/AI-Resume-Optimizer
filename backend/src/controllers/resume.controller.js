import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { AtsScore } from "../models/AtsScore.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";
import { findResumeById, updateResumeById } from "../utils/resumeStore.js";
import { convertFileToText } from "../services/fileConversion.service.js";
import { parseResumeWithAI, parseResumeHeuristic, normalizeParsedResume } from "../services/aiParser.service.js";
import { calculateAtsScore } from "../services/atsScoring.service.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const extractSnapshot = (src = {}) => ({
  personalInfo: structuredClone(src.personalInfo || {}),
  headline: src.headline || "",
  summary: src.summary || "",
  technicalSkills: [...(src.technicalSkills || [])],
  softSkills: [...(src.softSkills || [])],
  experiences: structuredClone(src.experiences || []),
  education: structuredClone(src.education || []),
  projects: structuredClone(src.projects || []),
  certifications: structuredClone(src.certifications || []),
  languages: [...(src.languages || [])],
});

const buildAtsRecordPayload = (resumeId, scoreResult, targetJobDescription = "", versionNumber = 1) => ({
  resumeId,
  overallScore: scoreResult.overallScore,
  categories: scoreResult.categories,
  strengths: scoreResult.strengths,
  weaknesses: scoreResult.weaknesses,
  missingInformation: scoreResult.missingInformation,
  matchingSkills: scoreResult.matchingSkills || [],
  missingSkills: scoreResult.missingSkills || [],
  matchingKeywords: scoreResult.matchingKeywords || [],
  missingKeywords: scoreResult.missingKeywords || [],
  recommendations: scoreResult.recommendations,
  disclaimer: scoreResult.disclaimer || "",
  targetJobDescription,
  versionNumber,
});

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
      versions: [
        {
          versionType: "original",
          label: "Original Resume",
          atsScore: initialAtsScore.overallScore,
          data: extractSnapshot(parsedData),
          createdAt: new Date().toISOString(),
        },
      ],
    };

    // 4. Save to Database (or fallback store if DB is unreachable)
    let resume;
    let atsRecord;
    if (isDbConnected()) {
      resume = await Resume.create(resumePayload);
      atsRecord = await AtsScore.create(buildAtsRecordPayload(resume._id, initialAtsScore, jobDescription, 1));
    } else {
      resume = fallbackStore.createResume(resumePayload);
      atsRecord = fallbackStore.createAtsScore(buildAtsRecordPayload(resume._id, initialAtsScore, jobDescription, 1));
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
    const resume = await findResumeById(req.params.id);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    const latestAts = !isDbConnected()
      ? fallbackStore.getLatestAtsScore(resume._id)
      : await AtsScore.findOne({ resumeId: resume._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, resume, latestAts });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Create Resume from scratch (Resume Builder)
export const createResume = async (req, res) => {
  try {
    const normalized = normalizeParsedResume(req.body || {});
    const initialAtsScore = calculateAtsScore({ ...normalized, rawText: "" }, req.body?.jobDescription || "");

    const resumePayload = {
      userId: req.user?._id || null,
      title: req.body?.title || (normalized.personalInfo?.fullName ? `${normalized.personalInfo.fullName}'s Resume` : "Custom Resume"),
      originalFileName: "Builder_Resume",
      fileType: "builder",
      rawText: "",
      ...normalized,
      latestAtsScore: initialAtsScore.overallScore,
      versions: [
        {
          versionType: "original",
          label: "Original Resume",
          atsScore: initialAtsScore.overallScore,
          data: extractSnapshot(normalized),
          createdAt: new Date().toISOString(),
        },
      ],
    };

    let resume;
    let atsRecord;
    if (isDbConnected()) {
      resume = await Resume.create(resumePayload);
      atsRecord = await AtsScore.create(buildAtsRecordPayload(resume._id, initialAtsScore, req.body?.jobDescription || "", 1));
    } else {
      resume = fallbackStore.createResume(resumePayload);
      atsRecord = fallbackStore.createAtsScore(buildAtsRecordPayload(resume._id, initialAtsScore, req.body?.jobDescription || "", 1));
    }

    return res.status(201).json({
      success: true,
      message: "Resume created successfully.",
      resume,
      atsScore: atsRecord,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update resume (Resume Builder / Editor updates - preserves versions array)
export const updateResume = async (req, res) => {
  try {
    const { _id, __v, createdAt, updatedAt, versions, ...safeUpdates } = req.body || {};
    const updatedResume = await updateResumeById(req.params.id, safeUpdates);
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

// Save an optimized or final approved version without overwriting the Original version
export const saveResumeVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const { versionType = "optimized", label, data, jobDescription = "" } = req.body || {};
    const validType = ["original", "optimized", "final"].includes(versionType) ? versionType : "optimized";

    const resume = await findResumeById(id);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const existingVersions = Array.isArray(resume.versions) ? [...resume.versions] : [];
    // Ensure original snapshot is always preserved before saving optimized/final
    if (!existingVersions.some((v) => v.versionType === "original")) {
      existingVersions.unshift({
        versionType: "original",
        label: "Original Resume",
        atsScore: resume.latestAtsScore,
        data: extractSnapshot(resume),
        createdAt: resume.createdAt || new Date().toISOString(),
      });
    }

    const snapshotData = data ? normalizeParsedResume(data) : extractSnapshot(resume);
    const computedScore = calculateAtsScore({ ...snapshotData, rawText: resume.rawText || "" }, jobDescription);
    const versionLabel =
      label || (validType === "final" ? "Final Approved Resume" : validType === "optimized" ? "Optimized Resume" : "Original Resume");

    const newVersion = {
      versionType: validType,
      label: versionLabel,
      atsScore: computedScore.overallScore,
      data: extractSnapshot(snapshotData),
      createdAt: new Date().toISOString(),
    };

    const nextVersions =
      validType === "original"
        ? existingVersions
        : [...existingVersions.filter((v) => v.versionType !== validType), newVersion];

    const updates = {
      ...snapshotData,
      latestAtsScore: computedScore.overallScore,
      isOptimized: validType !== "original",
      versions: nextVersions,
    };

    const updatedResume = !isDbConnected()
      ? fallbackStore.updateResume(id, updates)
      : await Resume.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });

    return res.status(200).json({
      success: true,
      message: `${versionLabel} saved.`,
      resume: updatedResume,
      atsScore: computedScore,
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
