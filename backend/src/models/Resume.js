import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema({
  jobTitle: { type: String, default: "" },
  companyName: { type: String, default: "" },
  location: { type: String, default: "" },
  startDate: { type: String, default: null },
  endDate: { type: String, default: null },
  current: { type: Boolean, default: false },
  keyResponsibilities: { type: String, default: "" },
  bullets: [{ type: String }],
  achievements: [{ type: String }],
});

const educationSchema = new mongoose.Schema({
  school: { type: String, default: "" },
  degree: { type: String, default: "" },
  fieldOfStudy: { type: String, default: "" },
  startDate: { type: String, default: null },
  endDate: { type: String, default: null },
  grade: { type: String, default: null },
  summary: { type: String, default: null },
});

const projectSchema = new mongoose.Schema({
  projectName: { type: String, default: "" },
  startDate: { type: String, default: null },
  endDate: { type: String, default: null },
  details: { type: String, default: "" },
  bullets: [{ type: String }],
  skills: [{ type: String }],
});

const certificationSchema = new mongoose.Schema({
  certificationName: { type: String, default: "" },
  issuingOrganization: { type: String, default: "" },
  issueDate: { type: String, default: null },
  credentialId: { type: String, default: null },
  credentialUrl: { type: String, default: null },
});

const resumeVersionSchema = new mongoose.Schema({
  versionType: {
    type: String,
    enum: ["original", "optimized", "final"],
    required: true,
  },
  label: { type: String, default: "" },
  atsScore: { type: Number, default: null },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  createdAt: { type: Date, default: Date.now },
});

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // Allows anonymous / guest sessions
    },
    title: {
      type: String,
      default: "Untitled Resume",
    },
    originalFileName: {
      type: String,
      default: "",
    },
    fileType: {
      type: String,
      default: "",
    },
    rawText: {
      type: String,
      default: "",
    },
    personalInfo: {
      fullName: { type: String, default: "" },
      firstName: { type: String, default: "" },
      middleName: { type: String, default: "" },
      lastName: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      zip: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      portfolio: { type: String, default: "" },
    },
    headline: {
      type: String,
      default: "",
    },
    summary: {
      type: String,
      default: "",
    },
    technicalSkills: [{ type: String }],
    softSkills: [{ type: String }],
    experiences: [experienceSchema],
    education: [educationSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    languages: [{ type: String }],
    sectionOrder: {
      type: [String],
      default: ["summary", "skills", "experience", "projects", "education", "certifications", "languages"],
    },
    latestAtsScore: {
      type: Number,
      default: null,
    },
    isOptimized: {
      type: Boolean,
      default: false,
    },
    versions: [resumeVersionSchema],
  },
  { timestamps: true }
);

export const Resume = mongoose.model("Resume", resumeSchema);
