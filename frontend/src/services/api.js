import axios from "axios";

const API_BASE = "http://localhost:5001/api";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Resumes
export const uploadResumeApi = (formData) =>
  api.post("/resumes/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const createResumeApi = (data) => api.post("/resumes", data);
export const getResumesApi = () => api.get("/resumes");
export const getResumeByIdApi = (id) => api.get(`/resumes/${id}`);
export const updateResumeApi = (id, data) => api.put(`/resumes/${id}`, data);
export const saveResumeVersionApi = (id, payload) => api.post(`/resumes/${id}/versions`, payload);
export const deleteResumeApi = (id) => api.delete(`/resumes/${id}`);

// ATS Scores
export const getAtsScoreApi = (resumeId) => api.get(`/ats/${resumeId}`);
export const recalculateAtsScoreApi = (resumeId, targetJobDescription, resumeData) =>
  api.post(`/ats/recalculate/${resumeId}`, { targetJobDescription, ...(resumeData ? { resumeData } : {}) });

// Optimizations
export const getOptimizationSuggestionsApi = (resumeId, jobDescription) =>
  api.post(`/optimizer/suggestions/${resumeId}`, { jobDescription });

export const applySuggestionApi = (resumeId, suggestion) =>
  api.post(`/optimizer/apply/${resumeId}`, { suggestion });

// Job Matcher
export const matchJobDescriptionApi = (resumeId, jobDescription, jobTitle = "", company = "") =>
  api.post(`/jobs/match/${resumeId}`, { jobDescription, jobTitle, company });

// Export DOCX & PDF URLs
export const getExportDocxUrl = (resumeId) => `${API_BASE}/export/docx/${resumeId}`;
export const getExportPdfUrl = (resumeId) => `${API_BASE}/export/pdf/${resumeId}`;

// Export PDF (Direct HTML -> Puppeteer Buffer matching Commit 0a851a5 / 171ebdf24)
export const exportPdfApi = (fullHtml, filename) =>
  api.post(
    "/export/pdf",
    { html: fullHtml, filename },
    { responseType: "arraybuffer" }
  );
