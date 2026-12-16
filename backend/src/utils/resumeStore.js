import mongoose from "mongoose";
import { Resume } from "../models/Resume.js";
import { isDbConnected } from "../config/db.js";
import { fallbackStore } from "../config/fallbackStore.js";

/**
 * Fetches a resume by ID from MongoDB or the offline fallback store,
 * returning null cleanly for invalid ObjectIds.
 */
export const findResumeById = async (id) => {
  if (!isDbConnected()) {
    return fallbackStore.getResumeById(id);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return Resume.findById(id);
};

/**
 * Updates a resume by ID in MongoDB or the offline fallback store.
 */
export const updateResumeById = async (id, updates) => {
  if (!isDbConnected()) {
    return fallbackStore.updateResume(id, updates);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return Resume.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
};
