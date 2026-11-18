import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Sparkles,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  Plus,
  ArrowRight,
  Printer,
  ChevronDown,
  Briefcase,
  Target,
  Edit3,
  X,
  Check,
  CheckCheck,
  FileCheck,
  ShieldCheck,
  Info,
  Loader2,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import {
  uploadResumeApi,
  getOptimizationSuggestionsApi,
  applySuggestionApi,
  matchJobDescriptionApi,
  getExportDocxUrl,
} from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";
import { ScoreGauge } from "../components/ScoreGauge";

// High-contrast Word-level diff highlighter for ATS improvements
const renderEnhancedWithDiff = (original = "", enhanced = "") => {
  if (!original) {
    return <span className="text-[#0F766E] font-semibold">{enhanced}</span>;
  }
  const origTokens = new Set(
    original
      .toLowerCase()
      .replace(/[^\w\s%+-]/g, "")
      .split(/\s+/)
      .filter(Boolean)
  );

  const parts = enhanced.split(/(\s+)/);

  return parts.map((part, index) => {
    if (/^\s+$/.test(part)) return part;
    const cleanWord = part.toLowerCase().replace(/[^\w\s%+-]/g, "");
    const isNew = cleanWord.length > 1 && !origTokens.has(cleanWord);

    if (isNew) {
      return (
        <span
          key={index}
          className="bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300 font-bold px-1 py-0.5 rounded mx-0.5 border border-emerald-200 dark:border-emerald-800"
          title="AI Added Keyword / Metric"
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

export const UnifiedOptimizerStudio = () => {
  const {
    resumes,
    activeResume,
    activeAtsScore,
    selectResume,
    uploadResume,
    recalculateScore,
    updateActiveResume,
    fetchResumes,
  } = useResume();

  // Mode: "general" or "job"
  const [mode, setMode] = useState("general");
  const [jobDescription, setJobDescription] = useState("");
  const [isMatchingJob, setIsMatchingJob] = useState(false);
  const [jobMatchResult, setJobMatchResult] = useState(null);

  // Suggestions state
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [filterCategory, setFilterCategory] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [recentlyUpdated, setRecentlyUpdated] = useState(false);

  // Upload state
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const fileInputRef = useRef(null);

  // Load optimizations when active resume changes
  const fetchOptimizations = async (jd = "") => {
    if (!activeResume) return;
    setLoadingSuggestions(true);
    try {
      const res = await getOptimizationSuggestionsApi(activeResume._id, jd);
      if (res.data.success) {
        setSuggestions(res.data.optimizations.suggestions || []);
        setMissingSkills(res.data.optimizations.missingSkills || []);
      }
    } catch (err) {
      console.error("Optimization suggestions error:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    if (activeResume) {
      fetchOptimizations(jobDescription);
    }
  }, [activeResume?._id]);

  // Handle File Upload
  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      await uploadResume(file, jobDescription);
    } catch (err) {
      setUploadError(err.message || "Failed to upload and parse resume.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  // Quick Demo Resume for testing in 1-click
  const handleLoadDemoResume = async () => {
    setUploading(true);
    setUploadError(null);
    try {
      const demoText = `Johnathan Doe
Full Stack Software Engineer
Austin, TX | (512) 555-0199 | john.doe@email.com | linkedin.com/in/johndoe | github.com/johndoe

PROFESSIONAL SUMMARY
Results-driven Software Engineer with 5 years of experience developing responsive web applications and backend APIs using React, Node.js, and TypeScript. Passionate about cloud infrastructure, system performance, and clean code.

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, SQL, HTML5, CSS3
Frameworks & Libraries: React, Node.js, Express, Next.js, Redux, Tailwind CSS
Databases & Cloud: MongoDB, PostgreSQL, AWS (S3, EC2), Docker, Git, REST APIs

WORK EXPERIENCE
Senior Software Engineer | CloudScale Inc. | Austin, TX
March 2021 – Present
- Developed scalable microservices using Node.js and Express to handle daily transaction processing.
- Built responsive client-facing dashboard components in React and TypeScript, improving user engagement.
- Collaborated with DevOps engineers to containerize services using Docker and deploy to AWS.
- Mentored 3 junior software engineers and conducted regular code reviews.

Software Engineer | NextGen Technologies | Dallas, TX
July 2019 – February 2021
- Maintained legacy REST APIs and integrated third-party payment gateways.
- Reduced database query times by optimizing PostgreSQL indexes and queries.
- Participated in agile sprint planning, daily standups, and retrospective meetings.

EDUCATION
Bachelor of Science in Computer Science
University of Texas at Austin | Graduated May 2019`;

      const blob = new Blob([demoText], { type: "text/plain" });
      const file = new File([blob], "John_Doe_Software_Engineer_Resume.txt", { type: "text/plain" });
      await uploadResume(file, jobDescription);
    } catch (err) {
      setUploadError("Could not load demo resume: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Job Matcher trigger
  const handleMatchJob = async () => {
    if (!activeResume || !jobDescription.trim()) return;
    setIsMatchingJob(true);
    try {
      const res = await matchJobDescriptionApi(activeResume._id, jobDescription);
      if (res.data.success) {
        setJobMatchResult(res.data.matchResult);
        await recalculateScore(jobDescription);
        await fetchOptimizations(jobDescription);
      }
    } catch (err) {
      console.error("Job match error:", err);
    } finally {
      setIsMatchingJob(false);
    }
  };

  // Apply Suggestion
  const handleAcceptSuggestion = async (sug, customText = null) => {
    try {
      const payload = {
        ...sug,
        enhanced: customText || sug.enhanced,
      };

      await applySuggestionApi(activeResume._id, payload);

      setSuggestions((prev) =>
        prev.map((s) => (s.id === sug.id ? { ...s, applied: true, rejected: false } : s))
      );
      setEditingId(null);

      // Trigger score recalculation & visual pulse
      await recalculateScore(jobDescription);
      setRecentlyUpdated(true);
      setTimeout(() => setRecentlyUpdated(false), 2000);
    } catch (err) {
      console.error("Failed to apply suggestion:", err);
    }
  };

  // Reject Suggestion
  const handleRejectSuggestion = (sugId) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === sugId ? { ...s, rejected: true, applied: false } : s))
    );
  };

  // Add Missing Skill chip directly to resume
  const handleAddSkillToResume = async (skill) => {
    try {
      const sug = {
        targetBind: "technicalSkills",
        action: "append",
        enhanced: skill,
      };
      await applySuggestionApi(activeResume._id, sug);

      // Update local state
      updateActiveResume({
        ...activeResume,
        technicalSkills: [...(activeResume.technicalSkills || []), skill],
      });

      setMissingSkills((prev) => prev.filter((s) => s.toLowerCase() !== skill.toLowerCase()));
      if (jobMatchResult?.missingSkills) {
        setJobMatchResult((prev) => ({
          ...prev,
          missingSkills: prev.missingSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase()),
          matchingSkills: [...prev.matchingSkills, skill],
        }));
      }

      await recalculateScore(jobDescription);
      setRecentlyUpdated(true);
      setTimeout(() => setRecentlyUpdated(false), 2000);
    } catch (err) {
      console.error("Failed to add skill:", err);
    }
  };

  // Download ATS PDF
  const handleDownloadPdf = async () => {
    if (!activeResume) return;
    setDownloadingPdf(true);
    try {
      await downloadResumePdf(activeResume);
    } catch (err) {
      console.error("PDF download error:", err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Filtered suggestions
  const filteredSuggestions = suggestions.filter((s) => {
    if (filterCategory === "all") return true;
    if (filterCategory === "experience") return s.section?.toLowerCase().includes("experience");
    if (filterCategory === "summary") return s.section?.toLowerCase().includes("summary");
    if (filterCategory === "skills") return s.section?.toLowerCase().includes("skill");
    return true;
  });

  const appliedSuggestionsCount = suggestions.filter((s) => s.applied).length;
  const currentScore = activeAtsScore?.overallScore || activeResume?.latestAtsScore || 0;
  const startingScore = activeResume?.initialAtsScore || currentScore;
  const scoreDelta = currentScore - startingScore;

  // Render Empty State if no resume loaded
  if (!activeResume) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 lg:p-12 flex flex-col justify-center items-center">
        <div className="max-w-3xl w-full mx-auto space-y-8">
          {/* Hero Branding */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-blue-400 text-xs font-bold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4" />
              100% ATS Guaranteed Optimization
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#172554] dark:text-white tracking-tight">
              AI Resume Optimizer & ATS Score Checker
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Upload your resume to get an instant 10-category ATS compatibility score, see side-by-side AI diff improvements, watch your score increase in real time, and download 100% ATS-compliant PDF & Word resumes.
            </p>
          </div>

          {/* Upload Drop Zone Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all duration-200 bg-white dark:bg-slate-900 shadow-md ${
              isDragging
                ? "border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/20 scale-[1.01]"
                : "border-slate-300 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length > 0) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
            />

            <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mx-auto mb-5 shadow-xs border border-blue-100 dark:border-blue-900">
              {uploading ? (
                <Loader2 className="w-10 h-10 animate-spin" />
              ) : (
                <Upload className="w-10 h-10" />
              )}
            </div>

            <h3 className="text-xl font-bold text-[#172554] dark:text-white">
              {uploading ? "Analyzing & Scoring Resume..." : "Upload Your Resume to Begin"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
              Drag and drop your file here, or click to browse. Supports PDF, DOCX, DOC, and TXT (Max 10MB).
            </p>

            {uploadError && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-semibold max-w-md mx-auto">
                {uploadError}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                Browse Resume File
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={handleLoadDemoResume}
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
              >
                ⚡ Try Demo Resume (1-Click)
              </button>
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#172554] dark:text-white">Instant ATS Score</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  10-category breakdown showing exactly what lowers your callback rate.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#172554] dark:text-white">Side-by-Side Diff Fixes</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Original vs. AI-Enhanced bullets with measurable metrics and action verbs.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-[#0F766E] flex items-center justify-center shrink-0">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#172554] dark:text-white">100% ATS-Compliant</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Export PDF & Word DOCX formatted specifically for Workday, Taleo & Greenhouse.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Resume Studio Layout
  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    education = [],
  } = activeResume;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Studio Control Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20 px-4 sm:px-6 py-3 shadow-xs">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Active Resume & Selector */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] flex items-center justify-center font-extrabold text-sm border border-blue-100 dark:border-blue-900 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-[#172554] dark:text-white">
                  {personalInfo.fullName || activeResume.title || "Untitled Resume"}
                </span>
                <span className="text-[10px] uppercase font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">
                  {activeResume.fileType || "RESUME"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {headline || "Candidate Profile"} • {experiences.length} Experiences • {technicalSkills.length} Skills
              </p>
            </div>

            {/* Switch resume dropdown if multiple */}
            {resumes.length > 1 && (
              <select
                value={activeResume._id}
                onChange={(e) => selectResume(e.target.value)}
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 outline-none ml-2 cursor-pointer"
              >
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.personalInfo?.fullName || r.title} (ATS: {r.latestAtsScore || 0})
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => fileInputRef.current?.click()}
              className="ml-2 text-xs text-[#2563EB] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload New</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length > 0) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
            />
          </div>

          {/* Center: Mode Switcher (Option 2) */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start md:self-center">
            <button
              onClick={() => setMode("general")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                mode === "general"
                  ? "bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>General ATS Audit</span>
            </button>

            <button
              onClick={() => setMode("job")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                mode === "job"
                  ? "bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Match to Specific Job (Optional)</span>
            </button>
          </div>

          {/* Right: Live Score Status & 1-Click Exports */}
          <div className="flex items-center gap-3">
            {/* Score Delta Pill */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">ATS Score:</span>
              <span
                className={`text-sm font-extrabold ${
                  currentScore >= 80
                    ? "text-[#16A34A]"
                    : currentScore >= 65
                    ? "text-[#D97706]"
                    : "text-[#DC2626]"
                }`}
              >
                {currentScore}/100
              </span>
              {scoreDelta > 0 && (
                <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 animate-pulse">
                  <TrendingUp className="w-3 h-3" />+{scoreDelta} pts
                </span>
              )}
            </div>

            {/* Direct Export Buttons */}
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
              title="Download 100% ATS-Compliant PDF Resume"
            >
              {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>Download ATS PDF</span>
            </button>

            <a
              href={getExportDocxUrl(activeResume._id)}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 border border-slate-300 dark:border-slate-700 rounded-xl shadow-xs transition-all"
              title="Download 100% ATS-Compliant Word (.docx) Resume"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Word DOCX</span>
            </a>
          </div>
        </div>

        {/* Collapsible Job Description Matcher Bar (Mode 2) */}
        {mode === "job" && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 max-w-[1800px] mx-auto bg-blue-50/50 dark:bg-blue-950/30 p-4 rounded-2xl border border-blue-100 dark:border-blue-900">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
              <div className="flex-1">
                <label className="text-[11px] font-bold text-[#172554] dark:text-white uppercase tracking-wider block mb-1">
                  Target Job Description
                </label>
                <textarea
                  rows={2}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job vacancy requirements (e.g., Senior Software Engineer requiring AWS, Docker, Kubernetes, TypeScript)..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex items-center gap-2 self-end lg:self-center">
                <button
                  onClick={handleMatchJob}
                  disabled={isMatchingJob || !jobDescription.trim()}
                  className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isMatchingJob ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Match & Optimize</span>
                </button>
              </div>
            </div>

            {/* Missing Skills Quick Add Bar */}
            {jobMatchResult?.missingSkills?.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-blue-200/50 dark:border-blue-900 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                  Missing Job Keywords:
                </span>
                {jobMatchResult.missingSkills.slice(0, 8).map((skill, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAddSkillToResume(skill)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full cursor-pointer transition-colors"
                    title="Click to add this skill to your resume"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{skill}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* 3-Panel Main Optimizer Workspace */}
      <div className="flex-1 max-w-[1900px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 items-start">
        {/* PANEL 1: ATS SCORE & DIAGNOSTICS (Left Column, col-span-3) */}
        <section className="lg:col-span-3 space-y-5">
          {/* Main Score Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Live ATS Compatibility Score
            </h2>

            <div className="flex flex-col items-center justify-center my-2">
              <ScoreGauge score={currentScore} size="lg" />
            </div>

            <div className="text-center space-y-1 mt-2">
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full inline-block ${
                  currentScore >= 80
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : currentScore >= 65
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {currentScore >= 80
                  ? "✓ Interview Ready (Passes ATS)"
                  : currentScore >= 65
                  ? "⚠ Needs Minor Keyword Tuning"
                  : "✗ High Risk of ATS Rejection"}
              </span>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {currentScore >= 80
                  ? "Your resume has strong formatting, action verbs, and keyword density."
                  : `Apply the suggested fixes below to reach the 85+ score threshold for top ATS ranking.`}
              </p>
            </div>

            {/* Score Tracker Delta */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Initial</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{startingScore}%</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Current</span>
                <span className="font-extrabold text-[#2563EB]">{currentScore}%</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Goal</span>
                <span className="font-bold text-[#16A34A]">92%+</span>
              </div>
            </div>
          </div>

          {/* 10-Category Breakdown Summary */}
          {activeAtsScore?.categories && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Category Performance
              </h3>

              <div className="space-y-2.5">
                {Object.entries(activeAtsScore.categories).slice(0, 6).map(([key, cat]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-slate-600 dark:text-slate-400">{cat.label}</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{cat.score}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          cat.score >= 80 ? "bg-[#16A34A]" : cat.score >= 60 ? "bg-[#D97706]" : "bg-[#DC2626]"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, cat.score))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing Skills Quick Injector */}
          {missingSkills.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
                <span>Recommended Skills</span>
                <span className="text-[10px] font-normal text-slate-400">Click to add</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {missingSkills.slice(0, 10).map((skill, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAddSkillToResume(skill)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{skill}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* PANEL 2: SIDE-BY-SIDE DIFF OPTIMIZER (Center Column, col-span-5) */}
        <section className="lg:col-span-5 space-y-4">
          {/* Header & Filter Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                <h2 className="font-extrabold text-sm text-[#172554] dark:text-white">
                  Score-Boosting Improvements
                </h2>
                <span className="text-[11px] font-bold bg-blue-100 dark:bg-blue-950 text-[#2563EB] px-2 py-0.5 rounded-full">
                  {suggestions.filter((s) => !s.applied && !s.rejected).length} Available
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Review side-by-side diffs. Click "Apply Fix" to boost your ATS score.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start">
              {["all", "experience", "summary"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                    filterCategory === cat
                      ? "bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Loading Suggestions State */}
          {loadingSuggestions && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 space-y-3">
              <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin mx-auto" />
              <p className="text-xs font-semibold">Generating tailored side-by-side ATS enhancements...</p>
            </div>
          )}

          {/* Suggestions List */}
          {!loadingSuggestions && filteredSuggestions.length === 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">All Suggestions Applied!</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Your resume is now fully optimized with high-impact action verbs and ATS keywords.
              </p>
            </div>
          )}

          {!loadingSuggestions &&
            filteredSuggestions.map((sug) => {
              const isApplied = sug.applied;
              const isRejected = sug.rejected;
              if (isRejected) return null;

              return (
                <div
                  key={sug.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-300 p-5 shadow-xs space-y-3 ${
                    isApplied
                      ? "border-emerald-300 bg-emerald-50/20 dark:bg-emerald-950/20"
                      : "border-slate-200 dark:border-slate-800 hover:border-blue-300"
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">
                        {sug.section || "Work Experience"}
                      </span>
                      <span className="text-[10px] font-bold text-[#16A34A] bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" />
                        +{sug.scoreImpact || 5} ATS Pts
                      </span>
                    </div>

                    {isApplied ? (
                      <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1">
                        <CheckCheck className="w-4 h-4" /> Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRejectSuggestion(sug.id)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded cursor-pointer"
                        title="Dismiss"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* SIDE-BY-SIDE DIFF VIEW */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {/* 🔴 Original */}
                    <div className="bg-red-50/50 dark:bg-red-950/20 border border-red-200/80 dark:border-red-900/60 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        Original (Weak ATS Impact)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-through decoration-red-300/80 leading-relaxed">
                        {sug.original}
                      </p>
                    </div>

                    {/* 🟢 AI Optimized */}
                    <div className="bg-emerald-50/40 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#15803D] dark:text-emerald-300 mb-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        AI-Optimized (High ATS Impact)
                      </div>

                      {editingId === sug.id ? (
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full text-xs p-2 rounded-lg border border-emerald-400 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-[11px] font-semibold text-slate-500 px-2 py-1 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleAcceptSuggestion(sug, editContent)}
                              className="text-[11px] font-bold bg-[#16A34A] text-white px-3 py-1 rounded-lg"
                            >
                              Save & Apply
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                          {renderEnhancedWithDiff(sug.original, sug.enhanced)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Why this helps ATS */}
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                    <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <span>{sug.reason || "Replaces passive language with measurable business impact to score higher in ATS keyword parsing."}</span>
                  </div>

                  {/* Card Actions */}
                  {!isApplied && editingId !== sug.id && (
                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={() => {
                          setEditingId(sug.id);
                          setEditContent(sug.enhanced);
                        }}
                        className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Manually</span>
                      </button>

                      <button
                        onClick={() => handleAcceptSuggestion(sug)}
                        className="px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Apply Fix & Boost Score (+{sug.scoreImpact || 5} pts)</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </section>

        {/* PANEL 3: LIVE 100% ATS-COMPLIANT RESUME DOCUMENT (Right Column, col-span-4) */}
        <section className="lg:col-span-4 space-y-3 sticky top-20">
          {/* Action Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#16A34A]" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                100% ATS Resume Output
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="px-2.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold rounded-lg shadow-xs flex items-center gap-1 cursor-pointer"
              >
                {downloadingPdf ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                <span>PDF</span>
              </button>

              <a
                href={getExportDocxUrl(activeResume._id)}
                download
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold rounded-lg flex items-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>Word</span>
              </a>

              <button
                onClick={() => window.print()}
                className="p-1.5 text-slate-500 hover:text-slate-700 rounded-lg"
                title="Print"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live A4 ATS Document Sheet */}
          <div
            className={`bg-white text-slate-900 p-8 rounded-2xl border shadow-sm font-sans text-xs leading-relaxed max-h-[85vh] overflow-y-auto transition-all duration-500 ${
              recentlyUpdated ? "border-emerald-400 ring-2 ring-emerald-200/60" : "border-slate-200"
            }`}
            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
          >
            {/* Candidate Header */}
            <header className="border-b-2 border-slate-900 pb-3 mb-4 text-center">
              <h1 className="text-xl font-bold uppercase tracking-tight text-slate-900">
                {personalInfo.fullName || "Your Full Name"}
              </h1>
              {headline && <p className="text-xs font-semibold text-blue-700 mt-0.5">{headline}</p>}
              <div className="mt-1.5 flex flex-wrap justify-center items-center gap-x-2 text-[10px] text-slate-600">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>• {personalInfo.phone}</span>}
                {personalInfo.location && <span>• {personalInfo.location}</span>}
                {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
              </div>
            </header>

            {/* Professional Summary */}
            {summary && (
              <section className="mb-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
                  Professional Summary
                </h2>
                <p className="text-[11px] text-slate-700 leading-relaxed">{summary}</p>
              </section>
            )}

            {/* Skills */}
            {(technicalSkills.length > 0 || softSkills.length > 0) && (
              <section className="mb-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
                  Skills & Competencies
                </h2>
                {technicalSkills.length > 0 && (
                  <div className="text-[11px] text-slate-800">
                    <strong className="text-slate-900">Technical Skills: </strong>
                    <span className="text-slate-700">{technicalSkills.join(" • ")}</span>
                  </div>
                )}
                {softSkills.length > 0 && (
                  <div className="text-[11px] text-slate-800 mt-1">
                    <strong className="text-slate-900">Soft Skills: </strong>
                    <span className="text-slate-700">{softSkills.join(" • ")}</span>
                  </div>
                )}
              </section>
            )}

            {/* Work Experience */}
            {experiences.length > 0 && (
              <section className="mb-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Work Experience
                </h2>
                <div className="space-y-3">
                  {experiences.map((exp, idx) => {
                    const bullets =
                      exp.bullets?.length > 0
                        ? exp.bullets
                        : exp.keyResponsibilities
                        ? [exp.keyResponsibilities]
                        : [];
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-baseline text-[11px]">
                          <strong className="text-slate-900 font-bold">{exp.jobTitle || "Role"}</strong>
                          <span className="text-[10px] text-slate-500 italic">
                            {[exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" – ")}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-blue-700">
                          {exp.companyName} {exp.location && `— ${exp.location}`}
                        </div>
                        {bullets.length > 0 && (
                          <ul className="list-disc list-outside pl-3.5 space-y-1 text-[10.5px] text-slate-700 mt-1">
                            {bullets.map((b, bIdx) => (
                              <li key={bIdx} className="leading-snug">
                                {b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Education */}
            {education.length > 0 && (
              <section className="mb-4">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Education
                </h2>
                <div className="space-y-2">
                  {education.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-baseline text-[11px]">
                      <div>
                        <strong className="text-slate-900">
                          {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                        </strong>
                        <div className="text-[10px] text-slate-600">{edu.institution}</div>
                      </div>
                      <span className="text-[10px] text-slate-500 italic">
                        {[edu.startDate, edu.graduationDate].filter(Boolean).join(" – ")}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
