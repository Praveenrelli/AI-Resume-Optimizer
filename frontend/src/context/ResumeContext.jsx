import React, { createContext, useContext, useState, useEffect } from "react";
import {
  createResumeApi,
  getResumesApi,
  getResumeByIdApi,
  uploadResumeApi,
  recalculateAtsScoreApi,
  updateResumeApi,
  saveResumeVersionApi,
} from "../services/api";

const ResumeContext = createContext();

export const ResumeProvider = ({ children }) => {
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [activeAtsScore, setActiveAtsScore] = useState(null);
  const [activeJobMatch, setActiveJobMatch] = useState(null);
  const [scoreComparison, setScoreComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const res = await getResumesApi();
      if (res.data.success) {
        setResumes(res.data.resumes || []);
        // Auto-select latest if none selected
        if (!activeResume && res.data.resumes?.length > 0) {
          selectResume(res.data.resumes[0]._id);
        }
      }
    } catch (err) {
      console.error("Fetch resumes error:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectResume = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getResumeByIdApi(id);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.latestAts);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const uploadResume = async (file, jobDescription = "") => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      if (jobDescription) formData.append("jobDescription", jobDescription);

      const res = await uploadResumeApi(formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        await fetchResumes();
        return res.data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const createNewResume = async (resumeData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await createResumeApi(resumeData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        await fetchResumes();
        return res.data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateActiveResume = async (updatedData) => {
    if (!activeResume) return null;
    try {
      const res = await updateResumeApi(activeResume._id, updatedData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        return res.data.resume;
      }
    } catch (err) {
      console.error("Update resume error:", err);
    }
    return null;
  };

  const saveResumeVersion = async (versionType = "optimized", data = null, label = "", targetJd = "") => {
    if (!activeResume) return null;
    setLoading(true);
    try {
      const res = await saveResumeVersionApi(activeResume._id, {
        versionType,
        data: data || activeResume,
        label,
        jobDescription: targetJd,
      });
      if (res.data.success) {
        setActiveResume(res.data.resume);
        await fetchResumes();
        return res.data;
      }
    } catch (err) {
      console.error("Save version error:", err);
    } finally {
      setLoading(false);
    }
    return null;
  };

  const recalculateScore = async (targetJd = "", resumeData = null) => {
    if (!activeResume) return null;
    setLoading(true);
    try {
      const res = await recalculateAtsScoreApi(activeResume._id, targetJd, resumeData);
      if (res.data.success) {
        setActiveAtsScore(res.data.score);
        setScoreComparison(res.data.comparison);
        setActiveResume((prev) => ({
          ...prev,
          latestAtsScore: res.data.score.overallScore,
        }));
        return res.data;
      }
    } catch (err) {
      console.error("Recalculate error:", err);
    } finally {
      setLoading(false);
    }
    return null;
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  return (
    <ResumeContext.Provider
      value={{
        resumes,
        activeResume,
        activeAtsScore,
        activeJobMatch,
        scoreComparison,
        loading,
        error,
        setActiveResume,
        setActiveAtsScore,
        setActiveJobMatch,
        fetchResumes,
        selectResume,
        uploadResume,
        createNewResume,
        updateActiveResume,
        saveResumeVersion,
        recalculateScore,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = () => {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error("useResume must be used within a ResumeProvider");
  }
  return context;
};
