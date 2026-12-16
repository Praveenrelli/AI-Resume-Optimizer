import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.resolve(__dirname, "../../uploads/temp/fallback-store.json");

// In-memory fallback store backed by disk so nodemon restarts don't wipe resumes
const resumes = new Map();
const atsScores = new Map(); // resumeId -> array of score records
const jobMatches = new Map(); // resumeId -> array of match records

const loadFromDisk = () => {
  try {
    if (!fs.existsSync(STORE_PATH)) return;
    const raw = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
    (raw.resumes || []).forEach((doc) => resumes.set(String(doc._id), doc));
    Object.entries(raw.atsScores || {}).forEach(([k, v]) => atsScores.set(k, v));
    Object.entries(raw.jobMatches || {}).forEach(([k, v]) => jobMatches.set(k, v));
  } catch (err) {
    console.warn("[FallbackStore] Failed to load persisted state:", err.message);
  }
};

const persistToDisk = () => {
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    const payload = {
      resumes: Array.from(resumes.values()),
      atsScores: Object.fromEntries(atsScores.entries()),
      jobMatches: Object.fromEntries(jobMatches.entries()),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(payload), "utf8");
  } catch (err) {
    console.warn("[FallbackStore] Failed to persist state:", err.message);
  }
};

loadFromDisk();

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
    persistToDisk();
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
    persistToDisk();
    return updated;
  },

  deleteResume(id) {
    const existed = resumes.delete(String(id));
    atsScores.delete(String(id));
    jobMatches.delete(String(id));
    persistToDisk();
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
    persistToDisk();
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
    persistToDisk();
    return doc;
  },
};
