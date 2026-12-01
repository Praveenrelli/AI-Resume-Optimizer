import crypto from "crypto";

// In-memory fallback store used when MongoDB is disconnected
const resumes = new Map();
const atsScores = new Map(); // resumeId -> array of score records
const jobMatches = new Map(); // resumeId -> array of match records

const makeId = () => crypto.randomBytes(12).toString("hex");

export const fallbackStore = {
  createResume(data) {
    const now = new Date().toISOString();
    const doc = {
      _id: makeId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    resumes.set(doc._id, doc);
    return doc;
  },

  getResumes() {
    return Array.from(resumes.values())
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 25);
  },

  getResumeById(id) {
    return resumes.get(String(id)) || null;
  },

  updateResume(id, updates) {
    const existing = resumes.get(String(id));
    if (!existing) return null;
    const updated = {
      ...existing,
      ...updates,
      _id: existing._id,
      updatedAt: new Date().toISOString(),
    };
    resumes.set(existing._id, updated);
    return updated;
  },

  deleteResume(id) {
    const existed = resumes.delete(String(id));
    atsScores.delete(String(id));
    jobMatches.delete(String(id));
    return existed;
  },

  createAtsScore(data) {
    const now = new Date().toISOString();
    const doc = {
      _id: makeId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    const key = String(data.resumeId);
    const list = atsScores.get(key) || [];
    list.push(doc);
    atsScores.set(key, list);
    return doc;
  },

  getLatestAtsScore(resumeId) {
    const list = atsScores.get(String(resumeId)) || [];
    return list.length > 0 ? list[list.length - 1] : null;
  },

  createJobMatch(data) {
    const now = new Date().toISOString();
    const doc = {
      _id: makeId(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    const key = String(data.resumeId);
    const list = jobMatches.get(key) || [];
    list.push(doc);
    jobMatches.set(key, list);
    return doc;
  },
};
