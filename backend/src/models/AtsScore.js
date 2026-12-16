import mongoose from "mongoose";

const categoryScoreSchema = new mongoose.Schema({
  score: { type: Number, required: true }, // 0 to 100
  weight: { type: Number, default: 10 },
  label: { type: String, required: true },
  status: { type: String, enum: ["excellent", "good", "needs_improvement", "critical"], default: "good" },
  feedback: [{ type: String }],
  issues: [{ type: String }],
});

const atsScoreSchema = new mongoose.Schema(
  {
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    categories: {
      contactInfo: categoryScoreSchema,
      professionalSummary: categoryScoreSchema,
      technicalSkills: categoryScoreSchema,
      workExperience: categoryScoreSchema,
      education: categoryScoreSchema,
      projects: categoryScoreSchema,
      certifications: categoryScoreSchema,
      keywords: categoryScoreSchema,
      formatting: categoryScoreSchema,
      achievements: categoryScoreSchema,
      readability: categoryScoreSchema,
      jdRelevance: categoryScoreSchema,
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    missingInformation: [{ type: String }],
    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    matchingKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    disclaimer: { type: String, default: "" },
    recommendations: [
      {
        section: { type: String },
        priority: { type: String, enum: ["high", "medium", "low"] },
        tip: { type: String },
      },
    ],
    targetJobTitle: { type: String, default: "" },
    targetJobDescription: { type: String, default: "" },
    versionNumber: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const AtsScore = mongoose.model("AtsScore", atsScoreSchema);
