import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  FileText,
  Sparkles,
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
  Eye,
  Loader2,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import {
  uploadResumeApi,
  getOptimizationSuggestionsApi,
  applySuggestionApi,
  getExportDocxUrl,
} from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";
import { ResumePreviewModal } from "../components/ResumePreviewModal";

// Predefined role chips with realistic Job Descriptions (like KultWorks ResumeOptimizer)
const ROLE_CHIPS = [
  {
    role: "Full Stack Developer",
    jd: "Looking for a Senior Full Stack Developer proficient in React, Node.js, TypeScript, PostgreSQL, and AWS. Must have experience building RESTful microservices, containerization with Docker and Kubernetes, CI/CD pipelines, and writing automated unit tests.",
  },
  {
    role: "Java Backend Developer",
    jd: "Seeking an experienced Java Developer with strong expertise in Java 17+, Spring Boot, Microservices, Hibernate, Kafka, and PostgreSQL. Experience with AWS cloud deployment, Docker, Redis caching, and JUnit testing required.",
  },
  {
    role: "React / Frontend Developer",
    jd: "Frontend Engineer with deep knowledge of React.js, Next.js, TypeScript, Redux Toolkit, and Tailwind CSS. Must have experience with web performance optimization, responsive layouts, GraphQL / REST API integration, and Jest testing.",
  },
  {
    role: "DevOps & Cloud Engineer",
    jd: "DevOps Engineer with 4+ years experience in AWS, Terraform, Docker, Kubernetes, CI/CD with GitHub Actions or Jenkins, Linux administration, and monitoring tools like Prometheus and Grafana.",
  },
  {
    role: "Python / AI Engineer",
    jd: "Python Engineer with experience in FastAPI, Django, PostgreSQL, Redis, Celery, and Docker. Experience with OpenAI APIs, LangChain, vector databases, and machine learning pipelines is a strong plus.",
  },
];

export const KultResumeOptimizer = () => {
  const {
    activeResume,
    setActiveResume,
    activeAtsScore,
    setActiveAtsScore,
    recalculateScore,
    updateActiveResume,
  } = useResume();

  // Screen State: "input" or "results"
  const [screen, setScreen] = useState(activeResume ? "results" : "input");

  // Input Screen States
  const [selectedFile, setSelectedFile] = useState(null);
  const [pasteResumeMode, setPasteResumeMode] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  // Results Screen States (like KultWorks ResumeReports)
  const [currentScore, setCurrentScore] = useState(activeResume?.latestAtsScore || 58);
  const [initialScore, setInitialScore] = useState(activeResume?.latestAtsScore || 58);
  const [appliedSuggestions, setAppliedSuggestions] = useState(new Set());
  const [modifiedResume, setModifiedResume] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [summaryEnhancements, setSummaryEnhancements] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("default");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const fileInputRef = useRef(null);

  // Sync modifiedResume with activeResume
  useEffect(() => {
    if (activeResume) {
      setModifiedResume(JSON.parse(JSON.stringify(activeResume)));
      const score = activeResume.latestAtsScore || activeAtsScore?.overallScore || 58;
      setCurrentScore(score);
      setInitialScore(score);
      setScreen("results");
      fetchSuggestions(activeResume._id, jobDescription);
    }
  }, [activeResume?._id]);

  // Fetch suggestions from backend
  const fetchSuggestions = async (resumeId, jd) => {
    try {
      const res = await getOptimizationSuggestionsApi(resumeId, jd);
      if (res.data.success) {
        const opt = res.data.optimizations || {};
        setSuggestions(opt.suggestions || []);
        setMissingSkills(opt.missingSkills || []);
        setSummaryEnhancements(opt.generalTips || []);
      }
    } catch (err) {
      console.error("Failed to fetch suggestions:", err);
    }
  };

  // Handle File Selection
  const handleFileChange = (file) => {
    if (!file) return;
    const allowed = [".pdf", ".docx", ".doc", ".txt"];
    const ext = "." + file.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setErrorMessage(`Unsupported file format (${ext}). Please upload a PDF, DOCX, or DOC file.`);
      return;
    }
    setErrorMessage("");
    setSelectedFile(file);
    setPasteResumeMode(false);
  };

  // Role Chip Click Handler
  const handleRoleChipClick = (item) => {
    if (selectedRole === item.role) {
      setSelectedRole("");
      setJobDescription("");
    } else {
      setSelectedRole(item.role);
      setJobDescription(item.jd);
    }
  };

  // 1-Click Demo Resume Handler
  const handleLoadDemo = async () => {
    setLoading(true);
    setErrorMessage("");
    setLoadingStep(1);

    const demoResumeText = `Johnathan Miller
Full Stack Software Engineer
Austin, TX | (512) 555-0199 | john.miller@email.com | linkedin.com/in/johnmiller | github.com/johnmiller

PROFESSIONAL SUMMARY
Full Stack Software Engineer with 5+ years of experience designing web applications and microservices using React, Node.js, and TypeScript. Experienced in database design, agile delivery, and cloud infrastructure.

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, SQL, HTML5, CSS3
Frameworks & Libraries: React, Node.js, Express, Next.js, Redux, Tailwind CSS
Databases & Tools: MongoDB, PostgreSQL, Git, REST APIs

WORK EXPERIENCE
Software Engineer | CloudScale Inc. | Austin, TX
March 2021 – Present
- Responsible for developing backend APIs and microservices using Node.js and Express.
- Built responsive client dashboard components in React and TypeScript.
- Worked with team on containerizing services and deploying to cloud.
- Participated in weekly code reviews and agile sprint planning.

Junior Web Developer | NextGen Tech | Dallas, TX
July 2019 – February 2021
- Maintained REST APIs and integrated third-party payment gateways.
- Fixed bugs and helped with database query performance.
- Collaborated with QA team to resolve reported customer issues.

EDUCATION
Bachelor of Science in Computer Science
University of Texas at Austin | Graduated May 2019`;

    const demoJd = ROLE_CHIPS[0].jd;
    setJobDescription(demoJd);
    setSelectedRole(ROLE_CHIPS[0].role);

    try {
      const blob = new Blob([demoResumeText], { type: "text/plain" });
      const file = new File([blob], "John_Miller_Resume.txt", { type: "text/plain" });

      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", demoJd);

      setTimeout(() => setLoadingStep(2), 500);
      setTimeout(() => setLoadingStep(3), 1100);

      const res = await uploadResumeApi(formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        setModifiedResume(JSON.parse(JSON.stringify(res.data.resume)));
        setCurrentScore(res.data.atsScore?.overallScore || 58);
        setInitialScore(res.data.atsScore?.overallScore || 58);
        setScreen("results");
        await fetchSuggestions(res.data.resume._id, demoJd);
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to analyze demo resume.");
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  // Main Optimize Trigger
  const handleOptimizeSubmit = async () => {
    if (!selectedFile && !resumeText.trim()) {
      setErrorMessage("Please upload a resume file or paste resume text.");
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMessage("Please provide a target job description or choose a role above.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setLoadingStep(1);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("resume", selectedFile);
      } else {
        formData.append("resumeText", resumeText);
      }
      formData.append("jobDescription", jobDescription);

      setTimeout(() => setLoadingStep(2), 800);
      setTimeout(() => setLoadingStep(3), 1600);

      const res = await uploadResumeApi(formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        setModifiedResume(JSON.parse(JSON.stringify(res.data.resume)));
        setCurrentScore(res.data.atsScore?.overallScore || 58);
        setInitialScore(res.data.atsScore?.overallScore || 58);
        setScreen("results");
        await fetchSuggestions(res.data.resume._id, jobDescription);
      }
    } catch (err) {
      setErrorMessage(err.message || "Something went wrong while optimizing resume.");
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  // Toggle Missing Skill (like KultWorks ResumeReports chip click)
  const handleToggleSkill = (skill) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(skill);
    const newApplied = new Set(appliedSuggestions);
    let updatedSkills = [...(modifiedResume.technicalSkills || [])];

    if (!isApplied) {
      // Add skill to resume
      if (!updatedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
        updatedSkills.push(skill);
      }
      newApplied.add(skill);
      setCurrentScore((prev) => Math.min(96, prev + 2)); // +2 points for skill
    } else {
      // Remove skill
      updatedSkills = updatedSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase());
      newApplied.delete(skill);
      setCurrentScore((prev) => Math.max(initialScore, prev - 2));
    }

    const updated = {
      ...modifiedResume,
      technicalSkills: updatedSkills,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    updateActiveResume(updated);
  };

  // Toggle Experience Bullet Enhancement (like KultWorks ResumeReports toggleSuggestion)
  const handleToggleExperienceSuggestion = (sug) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(sug.id);
    const newApplied = new Set(appliedSuggestions);
    const newResume = JSON.parse(JSON.stringify(modifiedResume));

    const expIndex = 0; // Default to first experience or match targetBind
    if (newResume.experiences?.[expIndex]) {
      const bullets = newResume.experiences[expIndex].bullets || [];

      if (!isApplied) {
        // Replace or append enhanced bullet
        const originalIndex = bullets.findIndex((b) => b.trim() === sug.original?.trim());
        if (originalIndex !== -1) {
          bullets[originalIndex] = sug.enhanced;
        } else {
          bullets.push(sug.enhanced);
        }
        newApplied.add(sug.id);
        setCurrentScore((prev) => Math.min(96, prev + (sug.scoreImpact || 3))); // +3 points
      } else {
        // Revert to original
        const enhancedIndex = bullets.findIndex((b) => b.trim() === sug.enhanced?.trim());
        if (enhancedIndex !== -1 && sug.original) {
          bullets[enhancedIndex] = sug.original;
        }
        newApplied.delete(sug.id);
        setCurrentScore((prev) => Math.max(initialScore, prev - (sug.scoreImpact || 3)));
      }

      newResume.experiences[expIndex].bullets = bullets;
      setModifiedResume(newResume);
      setAppliedSuggestions(newApplied);
      updateActiveResume(newResume);
    }
  };

  // Apply Summary Enhancement
  const handleApplySummary = (enhancedText) => {
    if (!modifiedResume || !enhancedText) return;

    const newApplied = new Set(appliedSuggestions);
    const isApplied = newApplied.has("summary_opt");

    let newSummary = enhancedText;
    if (!isApplied) {
      newApplied.add("summary_opt");
      setCurrentScore((prev) => Math.min(96, prev + 3));
    } else {
      newSummary = activeResume?.summary || enhancedText;
      newApplied.delete("summary_opt");
      setCurrentScore((prev) => Math.max(initialScore, prev - 3));
    }

    const updated = {
      ...modifiedResume,
      summary: newSummary,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    updateActiveResume(updated);
  };

  // Download PDF
  const handleDownloadPdf = async () => {
    if (!modifiedResume) return;
    setDownloadingPdf(true);
    try {
      await downloadResumePdf(modifiedResume);
    } catch (err) {
      console.error("PDF download error:", err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // ==========================================
  // SCREEN 1: INPUT SCREEN (KultWorks style)
  // ==========================================
  if (screen === "input") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 flex flex-col justify-center items-center">
        {/* Loading Modal Overlay */}
        {loading && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] flex items-center justify-center mx-auto shadow-inner">
                <Loader2 className="w-9 h-9 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#172554] dark:text-white">
                  Optimizing with Kult AI...
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Parsing resume, calculating ATS score, and generating high-impact enhancements.
                </p>
              </div>

              {/* Progress Steps */}
              <div className="space-y-2 text-left bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
                <div className={`flex items-center gap-2 ${loadingStep >= 1 ? "text-[#2563EB] font-bold" : "text-slate-400"}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Extracting resume text & structure</span>
                </div>
                <div className={`flex items-center gap-2 ${loadingStep >= 2 ? "text-[#2563EB] font-bold" : "text-slate-400"}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Auditing 10-category ATS compatibility</span>
                </div>
                <div className={`flex items-center gap-2 ${loadingStep >= 3 ? "text-[#2563EB] font-bold" : "text-slate-400"}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Generating JD-tailored action verbs & metrics</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-5xl w-full mx-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-blue-400 text-xs font-bold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4" />
              Kult AI ATS Optimizer
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172554] dark:text-white tracking-tight">
              AI Resume Optimizer & ATS Score Checker
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Upload your resume and paste your target job description. Get an instant ATS compatibility score, see missing keywords, and upgrade your bullet points to score 90+.
            </p>
          </div>

          {/* Two Input Cards (Resume on Left, Job Description on Right) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* CARD 1: RESUME INPUT */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-extrabold text-[#172554] dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#2563EB]" />
                    Upload Resume
                  </h2>

                  <button
                    onClick={() => {
                      setPasteResumeMode(!pasteResumeMode);
                      setSelectedFile(null);
                      setResumeText("");
                    }}
                    className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer"
                  >
                    {pasteResumeMode ? "Upload File Instead" : "Or Paste Resume Text"}
                  </button>
                </div>

                {!pasteResumeMode ? (
                  // File Dropzone
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files?.[0]) handleFileChange(e.dataTransfer.files[0]);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                      isDragging
                        ? "border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/20"
                        : "border-slate-300 dark:border-slate-700 hover:border-blue-400 bg-slate-50/50 dark:bg-slate-800/40"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.doc,.txt"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                      }}
                    />

                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#2563EB] flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6" />
                    </div>

                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Drag & Drop your resume here
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Supports PDF, DOCX, DOC, TXT (Max 10MB)
                    </p>

                    {selectedFile && (
                      <div className="mt-4 inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2563EB]">
                        <FileCheck className="w-4 h-4" />
                        <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                          }}
                          className="hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  // Paste Resume Textarea
                  <div>
                    <textarea
                      rows={9}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste complete resume text here (Summary, Skills, Experience, Education)..."
                      className="w-full text-xs p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:border-[#2563EB]"
                    />
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                <span>ATS formats: PDF, DOCX</span>
                <span>Zero hallucination parsing</span>
              </div>
            </div>

            {/* CARD 2: JOB DESCRIPTION INPUT */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-[#172554] dark:text-white flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4 text-[#2563EB]" />
                  Target Job Description
                </h2>

                {/* Quick Role Selector Chips (like KultWorks) */}
                <div className="mb-3">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
                    Quick Select Role
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ROLE_CHIPS.map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => handleRoleChipClick(item)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          selectedRole === item.role
                            ? "bg-[#2563EB] text-white border-[#2563EB]"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                        }`}
                      >
                        {item.role}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Job Description Textarea */}
                <textarea
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => {
                    setJobDescription(e.target.value);
                    if (selectedRole) setSelectedRole("");
                  }}
                  placeholder="Paste the target job description or requirements here..."
                  className="w-full text-xs p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                <span>{jobDescription.length} characters</span>
                <span>Matches required keywords</span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-semibold text-center">
              {errorMessage}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleOptimizeSubmit}
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-extrabold rounded-2xl shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Optimize & Check ATS Score</span>
            </button>

            <button
              onClick={handleLoadDemo}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-2xl transition-all cursor-pointer"
            >
              ⚡ Try Demo Resume (1-Click)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: RESULTS SCREEN (KultWorks ResumeReports style)
  // ==========================================
  const candidate = modifiedResume || activeResume || {};
  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    education = [],
  } = candidate;

  const scoreGain = Math.max(0, currentScore - initialScore);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* TOP CONTROL BAR (like KultWorks ResumeReports top header) */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Back & Candidate Name */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setScreen("input")}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Back to Input"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-[#172554] dark:text-white">
                  {personalInfo.fullName || candidate.title || "Candidate Resume"}
                </span>
                <span className="text-[10px] uppercase font-bold bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded">
                  {candidate.fileType || "ATS"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {headline || "Candidate Profile"} • {experiences.length} Experience Records
              </p>
            </div>
          </div>

          {/* Center: Live ATS Score Counter */}
          <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-2xl self-start md:self-center">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              ATS Compatibility:
            </span>

            <div className="flex items-baseline gap-1">
              <span
                className={`text-xl font-extrabold ${
                  currentScore >= 80
                    ? "text-[#16A34A]"
                    : currentScore >= 65
                    ? "text-[#D97706]"
                    : "text-[#DC2626]"
                }`}
              >
                {currentScore}%
              </span>
              <span className="text-[10px] text-slate-400">/ 100%</span>
            </div>

            {scoreGain > 0 && (
              <span className="bg-emerald-100 dark:bg-emerald-950 text-[#16A34A] dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse">
                <TrendingUp className="w-3 h-3" />+{scoreGain}% gained
              </span>
            )}
          </div>

          {/* Right: Actions & Downloads */}
          <div className="flex items-center gap-2">
            {/* Template selector */}
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
            >
              <option value="default">Default ATS (Arial, 0.5" Margins)</option>
              <option value="modern">Modern Classic</option>
              <option value="minimal">Clean Minimal</option>
            </select>

            {/* Preview Modal Button */}
            <button
              onClick={() => setShowPreviewModal(true)}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Full A4 Preview"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            {/* Download WORD DOCX */}
            <a
              href={getExportDocxUrl(candidate._id)}
              download
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Download ATS Word (.docx)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Download WORD</span>
            </a>

            {/* Download PDF */}
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Download 100% ATS PDF"
            >
              {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2-COLUMN SPLIT WORKSPACE (like KultWorks ResumeReports layout) */}
      <div className="flex-1 max-w-[1800px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* ========================================================
            LEFT COLUMN: THE LIVE ATS RESUME DOCUMENT
            ======================================================== */}
        <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm font-sans text-xs leading-relaxed max-h-[calc(100vh-120px)] overflow-y-auto">
          {/* Header */}
          <div data-bind="personal_name" className="text-center border-b-2 border-slate-900 pb-3 mb-4">
            <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900">
              {personalInfo.fullName || "Candidate Name"}
            </h1>
            {headline && (
              <div className="text-xs font-semibold text-blue-700 mt-0.5">{headline}</div>
            )}
            <div data-bind="personal_contact" className="mt-1.5 flex flex-wrap justify-center items-center gap-x-2 text-[10.5px] text-slate-600">
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span>• {personalInfo.phone}</span>}
              {personalInfo.location && <span>• {personalInfo.location}</span>}
              {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
              {personalInfo.github && <span>• {personalInfo.github}</span>}
            </div>
          </div>

          {/* Professional Summary */}
          {summary && (
            <div data-bind="professional_summary" className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
                Professional Summary
              </h2>
              <p className={`text-[11px] leading-relaxed transition-all ${appliedSuggestions.has("summary_opt") ? "bg-[#dcfce7] p-2 rounded border border-green-200 font-medium" : "text-slate-700"}`}>
                {summary}
              </p>
            </div>
          )}

          {/* Technical Skills */}
          {technicalSkills.length > 0 && (
            <div data-bind="skills_technical" className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
                Technical Skills
              </h2>
              <div className="text-[11px] leading-relaxed">
                <span className="font-semibold text-slate-900">Core Technologies: </span>
                {technicalSkills.map((s, idx) => {
                  const wasAdded = appliedSuggestions.has(s);
                  return (
                    <span
                      key={idx}
                      className={
                        wasAdded
                          ? "bg-[#dcfce7] text-green-900 font-bold px-1.5 py-0.5 rounded mx-0.5 border border-green-300"
                          : "text-slate-700"
                      }
                    >
                      {s}
                      {idx < technicalSkills.length - 1 ? " • " : ""}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Soft Skills */}
          {softSkills.length > 0 && (
            <div data-bind="skills_soft" className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
                Key Competencies
              </h2>
              <div className="text-[11px] text-slate-700">
                {softSkills.join(" • ")}
              </div>
            </div>
          )}

          {/* Professional Experience */}
          {experiences.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                Work Experience
              </h2>

              <div className="space-y-4">
                {experiences.map((exp, idx) => {
                  const bullets = exp.bullets?.length
                    ? exp.bullets
                    : exp.keyResponsibilities
                    ? [exp.keyResponsibilities]
                    : [];

                  return (
                    <div key={idx} data-bind={`experience_${idx}`} className="space-y-1">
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
                        <ul className="list-disc list-outside pl-4 space-y-1.5 text-[10.5px] text-slate-700 mt-1">
                          {bullets.map((b, bIdx) => {
                            const isEnhanced = suggestions.some(
                              (s) => s.enhanced?.trim() === b.trim() && appliedSuggestions.has(s.id)
                            );

                            return (
                              <li
                                key={bIdx}
                                className={`leading-snug transition-all ${
                                  isEnhanced
                                    ? "bg-[#dcfce7] text-green-950 font-medium p-1.5 rounded border border-green-300 list-none flex items-start gap-1"
                                    : ""
                                }`}
                              >
                                {isEnhanced && (
                                  <span className="text-green-700 font-bold shrink-0">✓</span>
                                )}
                                <span>{b}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                Education
              </h2>
              <div className="space-y-2">
                {education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between items-baseline text-[11px]">
                    <div>
                      <strong className="text-slate-900">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                      </strong>
                      <div className="text-[10px] text-slate-600">{edu.institution || edu.school}</div>
                    </div>
                    <span className="text-[10px] text-slate-500 italic">
                      {[edu.startDate, edu.graduationDate || edu.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {candidate.projects?.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                Projects
              </h2>
              <div className="space-y-3">
                {candidate.projects.map((proj, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-baseline text-[11px]">
                      <strong className="text-slate-900 font-bold">{proj.projectName || proj.name}</strong>
                      <span className="text-[10px] text-slate-500 italic">
                        {[proj.startDate, proj.endDate].filter(Boolean).join(" – ")}
                      </span>
                    </div>
                    {proj.details && <p className="text-[10.5px] text-slate-700">{proj.details}</p>}
                    {proj.bullets?.length > 0 && (
                      <ul className="list-disc list-outside pl-4 space-y-1 text-[10.5px] text-slate-700 mt-1">
                        {proj.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {proj.skills?.length > 0 && (
                      <div className="text-[10px] text-blue-700 mt-0.5">
                        <strong className="text-slate-700">Technologies: </strong>
                        {proj.skills.join(" • ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {candidate.certifications?.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                Certifications
              </h2>
              <div className="space-y-1.5">
                {candidate.certifications.map((cert, idx) => (
                  <div key={idx} className="flex justify-between items-baseline text-[11px]">
                    <span className="font-semibold text-slate-900">
                      {cert.certificationName || cert.name}
                      {cert.issuingOrganization && ` — ${cert.issuingOrganization}`}
                    </span>
                    <span className="text-[10px] text-slate-500 italic">{cert.issueDate || cert.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================
            RIGHT COLUMN: ATS SUGGESTIONS CHECKLIST (KultWorks style)
            ======================================================== */}
        <div className="flex flex-col gap-5 max-h-[calc(100vh-120px)] overflow-y-auto pb-6">
          {/* 1. Missing Skills Suggestions Card */}
          {missingSkills.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#172554] dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  Skills Suggestions
                </h3>
                <span className="text-[11px] text-slate-400 font-medium">
                  Click chip to add to resume (+2% each)
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                These required technologies were identified in the Job Description but are currently missing from your resume:
              </p>

              {/* Chips (orange when missing, green when applied) */}
              <div className="flex flex-wrap gap-2 pt-1">
                {missingSkills.map((skill, idx) => {
                  const isApplied = appliedSuggestions.has(skill);
                  return (
                    <button
                      key={idx}
                      onClick={() => handleToggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                        isApplied
                          ? "bg-green-100 dark:bg-green-950/60 text-green-800 dark:text-green-300 border-green-300 dark:border-green-800"
                          : "bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/40 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800"
                      }`}
                    >
                      <span>{skill}</span>
                      {isApplied ? (
                        <span className="font-bold">✓</span>
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Professional Summary Suggestions Card */}
          {summaryEnhancements.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#172554] dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                Summary Suggestions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upgrade your introductory summary with stronger action verbs and JD-tailored keywords:
              </p>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                <p>
                  {summaryEnhancements[0] ||
                    `${summary} Proven track record of architecting scalable web applications, optimizing performance, and accelerating delivery cycles.`}
                </p>
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() =>
                      handleApplySummary(
                        summaryEnhancements[0] ||
                          `${summary} Proven track record of architecting scalable web applications, optimizing performance, and accelerating delivery cycles.`
                      )
                    }
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                      appliedSuggestions.has("summary_opt")
                        ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                        : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                    }`}
                  >
                    {appliedSuggestions.has("summary_opt") ? "Remove from Summary" : "+ Apply to Summary (+3%)"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Work Experience Suggestions Cards */}
          {suggestions.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#172554] dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#16A34A]" />
                  Experience Suggestions
                </h3>
                <span className="text-[11px] text-slate-400">
                  {suggestions.length} Improvements Available
                </span>
              </div>

              {suggestions.map((sug) => {
                const isApplied = appliedSuggestions.has(sug.id);

                return (
                  <div
                    key={sug.id}
                    className={`bg-white dark:bg-slate-900 p-5 rounded-2xl border transition-all duration-200 shadow-xs space-y-3 ${
                      isApplied
                        ? "border-green-300 bg-green-50/20 dark:bg-green-950/20"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">
                        {sug.section || "Work Experience"}
                      </span>
                      <span className="text-[10px] font-bold text-[#16A34A] bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" />+{sug.scoreImpact || 3}% ATS Score
                      </span>
                    </div>

                    {/* Original vs Enhanced Diff */}
                    <div className="space-y-2">
                      {sug.original && (
                        <div className="text-xs text-slate-500 line-through decoration-red-300 bg-red-50/40 dark:bg-red-950/20 p-2.5 rounded-xl border border-red-100 dark:border-red-900/40">
                          {sug.original}
                        </div>
                      )}
                      <div className="text-xs text-slate-900 dark:text-slate-100 font-medium bg-emerald-50/40 dark:bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                        {sug.enhanced}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sug.reason || "Replaces passive phrasing with measurable results and action verbs."}
                    </p>

                    {/* Action Button */}
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleToggleExperienceSuggestion(sug)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          isApplied
                            ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                            : "bg-[#16A34A] hover:bg-[#15803D] text-white shadow-xs"
                        }`}
                      >
                        {isApplied ? "Remove" : "+ Add to Experience (+3%)"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Full Preview Modal */}
      <ResumePreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        resume={modifiedResume || activeResume}
      />
    </div>
  );
};
