import mongoose from "mongoose";

const jobMatchSchema = new mongoose.Schema(
  {
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    jobTitle: {
      type: String,
      default: "",
    },
    company: {
      type: String,
      default: "",
    },
    jobDescription: {
      type: String,
      required: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchingSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    matchingKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    experienceRelevance: {
      score: { type: Number, default: 0 },
      analysis: { type: String, default: "" },
    },
    recommendations: [{ type: String }],
    suggestions: [
      {
        id: { type: String },
        category: { type: String },
        targetBind: { type: String },
        action: { type: String, enum: ["replace", "append", "prepend"] },
        original: { type: String },
        content: { type: String },
        reason: { type: String },
        scoreImpact: { type: Number, default: 0 },
        applied: { type: Boolean, default: false },
        rejected: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export const JobMatch = mongoose.model("JobMatch", jobMatchSchema);
