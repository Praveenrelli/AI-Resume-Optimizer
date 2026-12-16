import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Upload,
  FileText,
  Sparkles,
  Download,
  Eye,
  ArrowLeft,
  Plus,
  X,
  Check,
  Save,
  Award,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import {
  uploadResumeApi,
  getOptimizationSuggestionsApi,
  getExportDocxUrl,
} from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";
import { ResumePreviewModal } from "../components/ResumePreviewModal";
import { ResumeAnalysisLoadingModal } from "../components/ResumeAnalysisLoadingModal";

// Predefined role chips for quick job description selection
const ROLE_CHIPS = [
  {
    role: "Full Stack Developer",
    jd: "Looking for a Full Stack Developer proficient in React, Node.js, TypeScript, PostgreSQL, and AWS. Must have experience building RESTful microservices, containerization with Docker and Kubernetes, CI/CD pipelines, and writing automated unit tests.",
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
    role: "DevOps & Cloud",
    jd: "DevOps Engineer with experience in AWS, Terraform, Docker, Kubernetes, CI/CD with GitHub Actions or Jenkins, Linux administration, and monitoring tools like Prometheus and Grafana.",
  },
  {
    role: "Python / AI Engineer",
    jd: "Python Engineer with experience in FastAPI, Django, PostgreSQL, Redis, Celery, and Docker. Experience with OpenAI APIs, LangChain, vector databases, and machine learning pipelines is a strong plus.",
  },
];

export const AiResumeOptimizer = () => {
  const {
    activeResume,
    setActiveResume,
    activeAtsScore,
    setActiveAtsScore,
    updateActiveResume,
    saveResumeVersion,
    recalculateScore,
  } = useResume();

  // Screen state: "input" or "results"
  const [screen, setScreen] = useState(activeResume ? "results" : "input");
  const [activeTab, setActiveTab] = useState("report"); // "report" or "jd"

  // Input states
  const [selectedFile, setSelectedFile] = useState(null);
  const [pasteResume, setPasteResume] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Results states
  const [currentScore, setCurrentScore] = useState(activeResume?.latestAtsScore || 78);
  const [baselineScore, setBaselineScore] = useState(activeResume?.latestAtsScore || 78);
  const [downloadFormat, setDownloadFormat] = useState("word"); // "word" or "pdf"
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [appliedSuggestions, setAppliedSuggestions] = useState(new Set());
  const [rejectedSuggestions, setRejectedSuggestions] = useState(new Set());
  const [savingVersion, setSavingVersion] = useState("");
  const [modifiedResume, setModifiedResume] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [summaryEnhancements, setSummaryEnhancements] = useState([]);

  const fileInputRef = useRef(null);
  const baseSummaryRef = useRef("");

  // Sync state when activeResume updates
  useEffect(() => {
    if (activeResume) {
      baseSummaryRef.current = (activeResume.summary || "").trim();
      setModifiedResume(JSON.parse(JSON.stringify(activeResume)));
      const origVer = activeResume.versions?.find((v) => v.versionType === "original");
      const score = activeResume.latestAtsScore || activeAtsScore?.overallScore || 78;
      setBaselineScore(origVer?.atsScore ?? score);
      setCurrentScore(score);
      setAppliedSuggestions(new Set());
      setRejectedSuggestions(new Set());
      setScreen("results");
      fetchSuggestions(activeResume._id, jobDescription);
    }
  }, [activeResume?._id]);

  const fetchSuggestions = async (resumeId, jd) => {
    try {
      const res = await getOptimizationSuggestionsApi(resumeId, jd);
      if (res.data.success) {
        const opt = res.data.optimizations || {};
        const actionable = (opt.suggestions || []).filter(
          (s) => s.targetBind !== "summary" && s.category !== "professional_summary"
        );
        const summaryList = opt.summarySuggestions?.length
          ? opt.summarySuggestions
          : opt.optimizedSummary
          ? [opt.optimizedSummary]
          : opt.generalTips || [];

        setSuggestions(actionable);
        setMissingSkills(opt.missingSkills || []);
        setSummaryEnhancements(summaryList);
      }
    } catch (err) {
      console.error("Failed to fetch suggestions:", err);
    }
  };

  // Handle file select
  const handleFilesChange = (file) => {
    if (!file) return;
    const allowed = [".pdf", ".docx", ".doc", ".txt"];
    const ext = "." + file.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setErrorMessage(`Unsupported file format (${ext}). Only PDF, DOCX, or DOC allowed.`);
      return;
    }
    setErrorMessage("");
    setSelectedFile(file);
    setPasteResume(false);
  };

  const handleRoleChipClick = (item) => {
    if (selectedRole === item.role) {
      setSelectedRole("");
      setJobDescription("");
    } else {
      setSelectedRole(item.role);
      setJobDescription(item.jd);
    }
  };

  // 1-Click Demo Resume
  const handleLoadDemo = async () => {
    setLoading(true);
    setErrorMessage("");

    const demoResumeText = `Johnathan Doe
Senior Full Stack Engineer
Austin, TX | (512) 555-0199 | john.doe@email.com | linkedin.com/in/johndoe | github.com/johndoe

PROFESSIONAL SUMMARY
Senior Full Stack Engineer with 7+ years of experience designing and scaling cloud-native web applications and microservices using React, Node.js, and TypeScript. Passionate about system performance, clean architecture, and distributed databases.

TECHNICAL SKILLS
JavaScript, TypeScript, React, Node.js, Express, Next.js, Redux, PostgreSQL, MongoDB, AWS, Docker, Kubernetes, GraphQL, REST APIs, Git, Jest, CI/CD, Redis, Terraform, HTML5, CSS3, Tailwind CSS

KEY COMPETENCIES
Agile/Scrum, System Architecture, Cross-functional Leadership, Performance Tuning

WORK EXPERIENCE
Lead Full Stack Engineer | CloudScale Inc. | Austin, TX
March 2021 – Present
- Architected and deployed microservices handling 15M+ daily requests with 99.99% uptime using Node.js, Docker, and AWS.
- Spearheaded migration from monolithic architecture to AWS ECS, reducing infrastructure costs by 32%.
- Led a team of 6 engineers, conducting code reviews and mentoring junior developers.
- Built responsive client-facing web dashboards with React and TypeScript, accelerating user engagement by 40%.

Software Engineer | NextGen Technologies | Dallas, TX
July 2018 – February 2021
- Developed REST APIs and integrated third-party payment gateways processing $4M+ monthly transactions.
- Designed and optimized PostgreSQL database queries, reducing p99 response times by 45%.
- Implemented automated CI/CD pipeline using GitHub Actions, cutting release deployment time from 45 to 12 minutes.

EDUCATION
Bachelor of Science in Computer Science
University of Texas at Austin | Graduated May 2018 | GPA: 3.8 / 4.0`;

    const demoJd = ROLE_CHIPS[0].jd;
    setJobDescription(demoJd);
    setSelectedRole(ROLE_CHIPS[0].role);

    try {
      const blob = new Blob([demoResumeText], { type: "text/plain" });
      const file = new File([blob], "John_Doe_Resume.txt", { type: "text/plain" });

      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", demoJd);

      const res = await uploadResumeApi(formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        setModifiedResume(JSON.parse(JSON.stringify(res.data.resume)));
        setCurrentScore(res.data.atsScore?.overallScore || 78);
        setScreen("results");
        await fetchSuggestions(res.data.resume._id, demoJd);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || "Failed to analyze demo resume.");
    } finally {
      setLoading(false);
    }
  };

  // Submit Optimize
  const handleOptimizeSubmit = async () => {
    if (!selectedFile && !resumeText.trim()) {
      setErrorMessage("Please upload a resume file or paste resume text.");
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMessage("Please provide a target job description or pick a sample role above.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("resume", selectedFile);
      } else {
        formData.append("resumeText", resumeText);
      }
      formData.append("jobDescription", jobDescription);

      const res = await uploadResumeApi(formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setActiveAtsScore(res.data.atsScore);
        setModifiedResume(JSON.parse(JSON.stringify(res.data.resume)));
        setCurrentScore(res.data.atsScore?.overallScore || 78);
        setScreen("results");
        await fetchSuggestions(res.data.resume._id, jobDescription);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || "Something went wrong while optimizing resume.");
    } finally {
      setLoading(false);
    }
  };

  const persistAndRecalculate = async (updatedResume) => {
    await updateActiveResume(updatedResume);
    const recalc = await recalculateScore(jobDescription, updatedResume);
    if (recalc?.score?.overallScore !== undefined) {
      setCurrentScore(recalc.score.overallScore);
    }
  };

  // Toggle Missing Skill
  const handleToggleSkill = async (skill) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(skill);
    const newApplied = new Set(appliedSuggestions);
    let updatedSkills = [...(modifiedResume.technicalSkills || [])];

    if (!isApplied) {
      if (!updatedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
        updatedSkills.push(skill);
      }
      newApplied.add(skill);
    } else {
      updatedSkills = updatedSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase());
      newApplied.delete(skill);
    }

    const updated = {
      ...modifiedResume,
      technicalSkills: updatedSkills,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    await persistAndRecalculate(updated);
  };

  // Toggle Experience or Project Suggestion dynamically
  const handleToggleExperienceSuggestion = async (sug) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(sug.id);
    const newApplied = new Set(appliedSuggestions);
    const newRejected = new Set(rejectedSuggestions);
    const newResume = JSON.parse(JSON.stringify(modifiedResume));
    const bind = sug.targetBind || "";
    const isProject = bind.startsWith("project_") || sug.category === "projects";
    const targetList = isProject ? newResume.projects : newResume.experiences;
    const matchIdx = bind.match(/^(?:experience|project)_(\d+)/);
    const itemIndex = matchIdx ? parseInt(matchIdx[1], 10) : 0;

    if (targetList?.[itemIndex]) {
      const bullets = targetList[itemIndex].bullets || [];

      if (!isApplied) {
        const originalIndex = sug.original
          ? bullets.findIndex((b) => b.trim() === sug.original.trim())
          : -1;
        if (originalIndex !== -1) {
          bullets[originalIndex] = sug.enhanced;
        } else if (!bullets.some((b) => b.trim() === sug.enhanced?.trim())) {
          bullets.push(sug.enhanced);
        }
        newApplied.add(sug.id);
        newRejected.delete(sug.id);
      } else {
        const enhancedIndex = bullets.findIndex((b) => b.trim() === sug.enhanced?.trim());
        if (enhancedIndex !== -1) {
          if (sug.original) {
            bullets[enhancedIndex] = sug.original;
          } else {
            bullets.splice(enhancedIndex, 1);
          }
        }
        newApplied.delete(sug.id);
      }

      targetList[itemIndex].bullets = bullets;
      setModifiedResume(newResume);
      setAppliedSuggestions(newApplied);
      setRejectedSuggestions(newRejected);
      await persistAndRecalculate(newResume);
    }
  };

  const handleRejectSuggestion = (sugId) => {
    const next = new Set(rejectedSuggestions);
    next.add(sugId);
    setRejectedSuggestions(next);
  };

  const displayedSummarySuggestions =
    summaryEnhancements.length > 0
      ? summaryEnhancements
      : [
          "Proven track record of building scalable, user-friendly applications, improving code quality, and collaborating effectively across engineering teams.",
        ];

  // Toggle individual Summary Suggestion dynamically
  const handleApplySummary = async (enhancedText, idx) => {
    if (!modifiedResume || !enhancedText) return;

    const key = `summary_sug_${idx}`;
    const newApplied = new Set(appliedSuggestions);
    const isApplied = newApplied.has(key);

    if (!isApplied) {
      newApplied.add(key);
    } else {
      newApplied.delete(key);
    }

    const baseSummary = baseSummaryRef.current;
    const appliedTips = displayedSummarySuggestions.filter((_, i) => newApplied.has(`summary_sug_${i}`));
    const newSummary = [baseSummary, ...appliedTips].filter(Boolean).join(" ").trim();

    const updated = {
      ...modifiedResume,
      summary: newSummary,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    await persistAndRecalculate(updated);
  };

  const handleSaveVersion = async (versionType) => {
    if (!modifiedResume) return;
    setSavingVersion(versionType);
    await saveResumeVersion(versionType, modifiedResume, "", jobDescription);
    setTimeout(() => setSavingVersion(""), 1800);
  };

  // Handle Download (Word or PDF)
  const handleDownloadClick = async () => {
    if (!modifiedResume) return;
    if (downloadFormat === "word") {
      window.location.href = getExportDocxUrl(modifiedResume._id);
    } else {
      await downloadResumePdf(modifiedResume);
    }
  };

  // ========================================================
  // SCREEN 1: INPUT SCREEN
  // ========================================================
  if (screen === "input") {
    return (
      <div className="h-full flex flex-col p-6 max-w-7xl mx-auto w-full">
        <ResumeAnalysisLoadingModal open={loading} />

        {/* Top Tab */}
        <div className="mb-4">
          <span className="inline-block px-5 py-2 text-xs font-bold text-white bg-[#2563EB] rounded-t-lg shadow-xs">
            Resume Optimizer
          </span>
        </div>

        {/* Status Info Banner */}
        <div className="mb-4 flex items-center justify-between bg-[#E8F0FF]/80 dark:bg-blue-950/40 p-3.5 rounded-xl border border-blue-200/70 dark:border-blue-900 text-sm">
          <div className="text-[#172554] dark:text-blue-200 font-medium">
            Available AI Tokens: <span className="font-bold text-[#2563EB] dark:text-blue-400">Unlimited</span>
          </div>
          <div className="text-xs text-[#2563EB] dark:text-blue-300 font-medium">
            AI-powered ATS keyword &amp; bullet optimization
          </div>
        </div>

        {/* Subheader */}
        <div>
          <h1 className="text-xl font-bold text-[#172554] dark:text-white tracking-tight">AI Optimize</h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 mb-5">
            Smarter, simpler, faster resume tailoring
          </p>

          {/* Two Side-by-Side Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* CARD 1: UPLOAD RESUME */}
            <div className="p-6 bg-white dark:bg-[#111827] rounded-2xl shadow-card border border-[#E2E8F0] dark:border-[#1F2937] flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#172554] dark:text-white">
                  1. Upload your Resume
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 mb-4">
                  For the best ATS score, upload your resume in PDF or DOCX format. We’ll parse it instantly.
                </p>

                {!pasteResume ? (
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
                      if (e.dataTransfer.files?.[0]) handleFilesChange(e.dataTransfer.files[0]);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer bg-white dark:bg-slate-900/50 ${
                      isDragging
                        ? "border-[#2563EB] bg-[#E8F0FF]/50 dark:bg-blue-950/30"
                        : "border-blue-200 dark:border-slate-700 hover:border-[#2563EB]"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.doc,.txt"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleFilesChange(e.target.files[0]);
                      }}
                    />

                    <div className="w-12 h-12 rounded-xl bg-[#E8F0FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6" />
                    </div>

                    <p className="text-xs text-[#172554] dark:text-slate-200">
                      Drop your file here, or{" "}
                      <span className="text-[#2563EB] dark:text-blue-400 font-semibold underline">browse</span>
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1">
                      Supported file types: .pdf, .docx, .doc
                    </p>

                    {selectedFile && (
                      <div className="mt-3 inline-flex items-center gap-2 bg-[#E8F0FF] dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#2563EB] dark:text-blue-300">
                        <span className="truncate max-w-[220px]">{selectedFile.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                          }}
                          className="hover:text-red-600"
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
                      rows={8}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume here..."
                      className="w-full text-xs p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#172554] dark:text-slate-100 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                )}

                <div className="mt-4">
                  <button
                    onClick={() => {
                      setPasteResume(!pasteResume);
                      setSelectedFile(null);
                    }}
                    className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {pasteResume ? "Or Upload Resume File Instead" : "Or Paste Resume Text"}
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: ADD JOB DESCRIPTION */}
            <div className="p-6 bg-white dark:bg-[#111827] rounded-2xl shadow-card border border-[#E2E8F0] dark:border-[#1F2937] flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#172554] dark:text-white">
                  2. Add Job Description
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 mb-3">
                  Paste a full JD or pick a sample role to get started.
                </p>

                {/* Quick Role Selector Chips */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {ROLE_CHIPS.map((item) => (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => handleRoleChipClick(item)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        selectedRole === item.role
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-[#F5F8FF] dark:bg-slate-800 text-[#172554] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB]/60"
                      }`}
                    >
                      {item.role}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => {
                    setJobDescription(e.target.value);
                    if (selectedRole) setSelectedRole("");
                  }}
                  placeholder="Paste a Job Description below"
                  className="w-full text-xs p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#172554] dark:text-slate-100 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-300 text-xs font-semibold text-center">
            {errorMessage}
          </div>
        )}

        {/* Bottom Action Bar */}
        <div className="mt-8 flex items-center justify-end gap-3 pb-6">
          <button
            onClick={handleLoadDemo}
            disabled={loading}
            className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-[#E8F0FF] dark:hover:bg-slate-700 text-[#172554] dark:text-slate-200 border border-[#E2E8F0] dark:border-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
          >
            ⚡ Try Demo Resume (1-Click)
          </button>

          <button
            onClick={handleOptimizeSubmit}
            disabled={loading || (!selectedFile && !resumeText.trim()) || !jobDescription.trim()}
            className="px-6 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-sm shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Optimize Resume
          </button>
        </div>
      </div>
    );
  }

  // ========================================================
  // SCREEN 2: RESULTS SCREEN
  // ========================================================
  const candidate = modifiedResume || activeResume || {};
  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    projects = [],
    education = [],
    certifications = [],
    languages = [],
  } = candidate;
  const hasSummaryApplied = Array.from(appliedSuggestions).some((k) => k.startsWith("summary_sug_"));

  return (
    <div className="h-full flex flex-col p-6 max-w-[1800px] mx-auto w-full">
      {/* Top Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] dark:border-[#1F2937] mb-4">
        <button
          onClick={() => setActiveTab("report")}
          className={`px-5 py-2 text-xs font-bold rounded-t-lg transition-all cursor-pointer ${
            activeTab === "report"
              ? "bg-[#2563EB] text-white shadow-xs"
              : "text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-white"
          }`}
        >
          Resume Report
        </button>

        <button
          onClick={() => setActiveTab("jd")}
          className={`px-5 py-2 text-xs font-bold rounded-t-lg transition-all cursor-pointer ${
            activeTab === "jd"
              ? "bg-[#2563EB] text-white shadow-xs"
              : "text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-white"
          }`}
        >
          Job Description
        </button>
      </div>

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#172554] dark:text-white tracking-tight">
            Resume Scan Results
          </h1>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* OVERALL MATCH SCORE + DIFF */}
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#16A34A] dark:text-emerald-400 uppercase tracking-wider">
            <span>ATS SCORE:</span>
            <span className="text-base">{currentScore}%</span>
            {currentScore !== baselineScore && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                {baselineScore}% &rarr; {currentScore}% ({currentScore > baselineScore ? `+${currentScore - baselineScore}` : currentScore - baselineScore} pts)
              </span>
            )}
          </div>

          <Link
            to="/ats-checker"
            className="px-3 py-1.5 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] border border-[#E2E8F0] dark:border-slate-700 rounded-lg flex items-center gap-1.5 transition-colors"
            title="View Full 12-Category ATS Audit"
          >
            <Award className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>ATS Audit</span>
          </Link>

          <button
            onClick={() => handleSaveVersion("optimized")}
            disabled={Boolean(savingVersion)}
            className="px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-300 bg-[#E8F0FF] dark:bg-blue-950/60 hover:bg-blue-100 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Save as Optimized Version (keeps Original intact)"
          >
            {savingVersion === "optimized" ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savingVersion === "optimized" ? "Saved!" : "Save Optimized"}</span>
          </button>

          <button
            onClick={() => handleSaveVersion("final")}
            disabled={Boolean(savingVersion)}
            className="px-3 py-1.5 text-xs font-semibold text-[#0F766E] dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 border border-teal-200 dark:border-teal-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Save as Final Approved Version"
          >
            {savingVersion === "final" ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savingVersion === "final" ? "Final Saved!" : "Save Final"}</span>
          </button>

          {/* Format Dropdown (Word / PDF) */}
          <select
            value={downloadFormat}
            onChange={(e) => setDownloadFormat(e.target.value)}
            className="text-xs font-semibold border border-[#E2E8F0] dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-800 text-[#172554] dark:text-slate-200 outline-none cursor-pointer"
          >
            <option value="word">Word ⌵</option>
            <option value="pdf">PDF ⌵</option>
          </select>

          {/* Circular Download Button */}
          <button
            onClick={handleDownloadClick}
            className="w-8 h-8 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            title={`Download ${downloadFormat.toUpperCase()}`}
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Circular Preview Button */}
          <button
            onClick={() => setShowPreviewModal(true)}
            className="w-8 h-8 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            title="Preview Full A4 Document"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Back Button */}
          <button
            onClick={() => setScreen("input")}
            className="px-4 py-1.5 bg-[#111827] hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          MAIN 2-COLUMN SPLIT VIEW
          ======================================================== */}
      {activeTab === "report" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* LEFT COLUMN: THE RESUME DOCUMENT */}
          <div className="bg-white p-8 sm:p-12 shadow-md rounded-2xl border border-[#E2E8F0] font-sans text-xs leading-relaxed max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Header */}
            <div className="text-center border-b-2 border-slate-900 pb-3 mb-5">
              <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900">
                {personalInfo.fullName || candidate.title || "Candidate Name"}
              </h1>
              {headline && (
                <div className="text-xs font-semibold text-slate-600 mt-0.5">{headline}</div>
              )}
              {(() => {
                const cleanLocation = personalInfo.location
                  ? (personalInfo.location.match(/\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?,\s*[A-Z]{2}(?:\s+\d{5})?)\b/)?.[0] || personalInfo.location)
                  : "";
                return (
                  <div className="mt-2 flex flex-wrap justify-center items-center gap-x-2 text-[10.5px] text-slate-600">
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.phone && <span>• {personalInfo.phone}</span>}
                    {cleanLocation && <span>• {cleanLocation}</span>}
                    {personalInfo.linkedin && <span>• LinkedIn</span>}
                    {personalInfo.github && <span>• GitHub</span>}
                  </div>
                );
              })()}
            </div>

            {/* TECHNICAL SKILLS */}
            {technicalSkills.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Technical Skills
                </h2>
                <ul className="list-disc pl-5 text-[11px] text-slate-700 leading-normal" style={{ columnCount: 2, columnGap: "40px" }}>
                  {technicalSkills.map((skill, idx) => {
                    const wasAdded = appliedSuggestions.has(skill);
                    return (
                      <li key={idx} className="mb-1">
                        <span className={wasAdded ? "bg-[#dcfce7] text-green-950 font-bold px-1 py-0.5 rounded" : ""}>
                          {skill}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* PROFESSIONAL SUMMARY */}
            {summary && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Professional Summary
                </h2>
                <p className={`text-[11px] leading-relaxed transition-all ${hasSummaryApplied ? "bg-[#dcfce7] p-2 rounded border border-green-200 font-medium text-green-950" : "text-slate-700"}`}>
                  {summary}
                </p>
              </div>
            )}

            {/* KEY COMPETENCIES */}
            {softSkills.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Key Competencies &amp; Strengths
                </h2>
                <div className="text-[11px] text-slate-700">
                  {softSkills.join(" • ")}
                </div>
              </div>
            )}

            {/* WORK EXPERIENCE & INTERNSHIPS */}
            {experiences.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Work Experience &amp; Internships
                </h2>

                <div className="space-y-4">
                  {experiences.map((exp, idx) => {
                    const bullets = exp.bullets?.length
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
                        {(exp.companyName || exp.location) && (
                          <div className="text-[10px] font-semibold text-slate-600">
                            {exp.companyName} {exp.location && `— ${exp.location}`}
                          </div>
                        )}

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
                                      ? "bg-[#dcfce7] text-green-950 font-medium p-1 rounded border border-green-200"
                                      : ""
                                  }`}
                                >
                                  {b}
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

            {/* PROJECTS */}
            {projects.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Projects
                </h2>

                <div className="space-y-3.5">
                  {projects.map((proj, idx) => {
                    const bullets = proj.bullets?.length
                      ? proj.bullets
                      : proj.details
                      ? [proj.details]
                      : [];

                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-baseline text-[11px]">
                          <strong className="text-slate-900 font-bold">{proj.projectName || "Project"}</strong>
                          {(proj.startDate || proj.endDate) && (
                            <span className="text-[10px] text-slate-500 italic">
                              {[proj.startDate, proj.endDate].filter(Boolean).join(" – ")}
                            </span>
                          )}
                        </div>
                        {bullets.length > 0 && (
                          <ul className="list-disc list-outside pl-4 space-y-1 text-[10.5px] text-slate-700 mt-1">
                            {bullets.map((b, bIdx) => {
                              const isEnhanced = suggestions.some(
                                (s) => s.enhanced?.trim() === b.trim() && appliedSuggestions.has(s.id)
                              );
                              return (
                                <li
                                  key={bIdx}
                                  className={`leading-snug transition-all ${
                                    isEnhanced
                                      ? "bg-[#dcfce7] text-green-950 font-medium p-1 rounded border border-green-200"
                                      : ""
                                  }`}
                                >
                                  {b}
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

            {/* EDUCATION */}
            {education.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Education
                </h2>
                <div className="space-y-2">
                  {education.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-baseline text-[11px] gap-2">
                      <div>
                        <strong className="text-slate-900">
                          {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ") || edu.school || edu.institution}
                        </strong>
                        {(edu.school || edu.institution) && (edu.degree || edu.fieldOfStudy) && (
                          <div className="text-[10px] text-slate-600">{edu.school || edu.institution}</div>
                        )}
                        {edu.grade && (
                          <div className="text-[10px] text-slate-500">{edu.grade}</div>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 italic shrink-0">
                        {[edu.startDate, edu.graduationDate || edu.endDate].filter(Boolean).join(" – ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CERTIFICATIONS */}
            {certifications.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Certifications
                </h2>
                <ul className="list-disc list-outside pl-4 space-y-1 text-[10.5px] text-slate-700">
                  {certifications.map((cert, idx) => (
                    <li key={idx}>
                      <span className="font-semibold text-slate-800">{cert.certificationName}</span>
                      {cert.issuingOrganization && ` — ${cert.issuingOrganization}`}
                      {cert.issueDate && ` (${cert.issueDate})`}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* LANGUAGES */}
            {languages.length > 0 && (
              <div className="mb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Languages
                </h2>
                <div className="text-[11px] text-slate-700">
                  {languages.join(" • ")}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: SUGGESTIONS CHECKLIST */}
          <div className="flex flex-col gap-6 max-h-[calc(100vh-200px)] overflow-y-auto pb-6">
            {/* 1. Summary Suggestions Card */}
            <div className="bg-white dark:bg-[#111827] p-6 shadow-card rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] space-y-3">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                Summary Suggestions
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Suggestions related to your summary section. Click + Add on any item to include it dynamically.
              </p>

              <div className="flex flex-col gap-3 pt-1">
                {displayedSummarySuggestions.map((tip, idx) => {
                  const key = `summary_sug_${idx}`;
                  const isTipApplied = appliedSuggestions.has(key);
                  return (
                    <div
                      key={key}
                      className={`p-4 rounded-xl border shadow-xs text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                        isTipApplied
                          ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20"
                          : "border-[#E2E8F0] dark:border-slate-700 bg-[#F5F8FF]/50 dark:bg-slate-900/60"
                      }`}
                    >
                      <p className="flex-1">{tip}</p>
                      <button
                        onClick={() => handleApplySummary(tip, idx)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-all cursor-pointer ${
                          isTipApplied
                            ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-900 hover:bg-red-100"
                            : "bg-[#E8F0FF] dark:bg-blue-950/60 hover:bg-blue-100 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                        }`}
                      >
                        {isTipApplied ? "Remove" : "+ Add"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Skills Suggestions Card */}
            {missingSkills.length > 0 && (
              <div className="bg-white dark:bg-[#111827] p-6 shadow-card rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] space-y-3">
                <h3 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#0F766E] dark:text-teal-400" />
                  Skills Suggestions
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Suggestions related to your skills section. Click to add to your resume.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {missingSkills.map((skill, idx) => {
                    const isApplied = appliedSuggestions.has(skill);
                    return (
                      <button
                        key={idx}
                        onClick={() => handleToggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                          isApplied
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                            : "bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 text-[#0F766E] dark:text-teal-300 border-teal-200 dark:border-teal-800"
                        }`}
                      >
                        <span>{skill}</span>
                        {isApplied ? <span className="font-bold">✓</span> : <Plus className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Experience Suggestions Card */}
            {suggestions.length > 0 && (
              <div className="bg-white dark:bg-[#111827] p-6 shadow-card rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                    Experience &amp; Project Suggestions
                  </h3>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    {suggestions.length} Improvements Available
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {suggestions.filter((sug) => !rejectedSuggestions.has(sug.id)).map((sug) => {
                    const isApplied = appliedSuggestions.has(sug.id);

                    return (
                      <div
                        key={sug.id}
                        className={`p-4 rounded-xl border transition-all shadow-xs space-y-2.5 ${
                          isApplied
                            ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20"
                            : "border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-[#64748B] dark:text-slate-400">
                            {sug.section || "Work Experience"}
                          </span>
                          <span className="text-[10px] font-bold text-[#16A34A] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                            +{sug.scoreImpact || 3}% Match
                          </span>
                        </div>

                        {sug.reason && (
                          <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                            <span className="font-semibold text-[#172554] dark:text-slate-300">Why it matters:</span> {sug.reason}
                          </div>
                        )}

                        {sug.original && (
                          <div className="text-xs text-slate-400 line-through">
                            {sug.original}
                          </div>
                        )}

                        <div className="text-xs text-[#172554] dark:text-slate-200 font-medium">
                          {sug.enhanced}
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          {!isApplied && (
                            <button
                              onClick={() => handleRejectSuggestion(sug.id)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleExperienceSuggestion(sug)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                              isApplied
                                ? "bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-900"
                                : "bg-[#E8F0FF] dark:bg-blue-950/60 hover:bg-blue-100 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                            }`}
                          >
                            {isApplied ? "Remove" : sug.category === "projects" ? "+ Add to Project" : "+ Add to Experience"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* JOB DESCRIPTION TAB */
        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow-card border border-[#E2E8F0] dark:border-[#1F2937]">
          <h2 className="text-base font-bold text-[#172554] dark:text-white mb-3">Target Job Description</h2>
          <div className="p-4 bg-[#F5F8FF] dark:bg-slate-900 rounded-xl text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed border border-[#E2E8F0] dark:border-slate-800">
            {jobDescription || "No Job Description was provided during optimization."}
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      <ResumePreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        resume={modifiedResume || activeResume}
      />
    </div>
  );
};
