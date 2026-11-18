import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  FileText,
  Sparkles,
  Download,
  Eye,
  ArrowLeft,
  Plus,
  Check,
  X,
  Loader2,
  Trash2,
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
import { ResumeAnalysisLoadingModal } from "../components/ResumeAnalysisLoadingModal";

// Predefined role chips (like KultWorks ResumeOptimizer)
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

export const KultResumeOptimizer = () => {
  const {
    activeResume,
    setActiveResume,
    activeAtsScore,
    setActiveAtsScore,
    updateActiveResume,
  } = useResume();

  // Screen state: "input" or "results"
  const [screen, setScreen] = useState(activeResume ? "results" : "input");
  const [activeTab, setActiveTab] = useState("report"); // "report" or "jd"

  // Input states (Screenshot 2)
  const [selectedFile, setSelectedFile] = useState(null);
  const [pasteResume, setPasteResume] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Results states (Screenshot 5)
  const [currentScore, setCurrentScore] = useState(activeResume?.latestAtsScore || 78);
  const [downloadFormat, setDownloadFormat] = useState("word"); // "word" or "pdf"
  const [selectedTemplate, setSelectedTemplate] = useState("default");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [appliedSuggestions, setAppliedSuggestions] = useState(new Set());
  const [modifiedResume, setModifiedResume] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [summaryEnhancements, setSummaryEnhancements] = useState([]);

  const fileInputRef = useRef(null);

  // Sync state when activeResume updates
  useEffect(() => {
    if (activeResume) {
      setModifiedResume(JSON.parse(JSON.stringify(activeResume)));
      const score = activeResume.latestAtsScore || activeAtsScore?.overallScore || 78;
      setCurrentScore(score);
      setScreen("results");
      fetchSuggestions(activeResume._id, jobDescription);
    }
  }, [activeResume?._id]);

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
      setErrorMessage(err.message || "Failed to analyze demo resume.");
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
      setErrorMessage(err.message || "Something went wrong while optimizing resume.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle Missing Skill
  const handleToggleSkill = (skill) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(skill);
    const newApplied = new Set(appliedSuggestions);
    let updatedSkills = [...(modifiedResume.technicalSkills || [])];

    if (!isApplied) {
      if (!updatedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
        updatedSkills.push(skill);
      }
      newApplied.add(skill);
      setCurrentScore((prev) => Math.min(98, prev + 2));
    } else {
      updatedSkills = updatedSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase());
      newApplied.delete(skill);
      setCurrentScore((prev) => Math.max(70, prev - 2));
    }

    const updated = {
      ...modifiedResume,
      technicalSkills: updatedSkills,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    updateActiveResume(updated);
  };

  // Toggle Experience Bullet
  const handleToggleExperienceSuggestion = (sug) => {
    if (!modifiedResume) return;

    const isApplied = appliedSuggestions.has(sug.id);
    const newApplied = new Set(appliedSuggestions);
    const newResume = JSON.parse(JSON.stringify(modifiedResume));

    const expIndex = 0;
    if (newResume.experiences?.[expIndex]) {
      const bullets = newResume.experiences[expIndex].bullets || [];

      if (!isApplied) {
        const originalIndex = bullets.findIndex((b) => b.trim() === sug.original?.trim());
        if (originalIndex !== -1) {
          bullets[originalIndex] = sug.enhanced;
        } else {
          bullets.push(sug.enhanced);
        }
        newApplied.add(sug.id);
        setCurrentScore((prev) => Math.min(98, prev + 3));
      } else {
        const enhancedIndex = bullets.findIndex((b) => b.trim() === sug.enhanced?.trim());
        if (enhancedIndex !== -1 && sug.original) {
          bullets[enhancedIndex] = sug.original;
        }
        newApplied.delete(sug.id);
        setCurrentScore((prev) => Math.max(70, prev - 3));
      }

      newResume.experiences[expIndex].bullets = bullets;
      setModifiedResume(newResume);
      setAppliedSuggestions(newApplied);
      updateActiveResume(newResume);
    }
  };

  // Apply Summary Suggestion
  const handleApplySummary = (enhancedText) => {
    if (!modifiedResume || !enhancedText) return;

    const newApplied = new Set(appliedSuggestions);
    const isApplied = newApplied.has("summary_opt");

    let newSummary = enhancedText;
    if (!isApplied) {
      newApplied.add("summary_opt");
      setCurrentScore((prev) => Math.min(98, prev + 3));
    } else {
      newSummary = activeResume?.summary || enhancedText;
      newApplied.delete("summary_opt");
      setCurrentScore((prev) => Math.max(70, prev - 3));
    }

    const updated = {
      ...modifiedResume,
      summary: newSummary,
    };
    setModifiedResume(updated);
    setAppliedSuggestions(newApplied);
    updateActiveResume(updated);
  };

  // Handle Download (Word or PDF matching KultWorks)
  const handleDownloadClick = async () => {
    if (!modifiedResume) return;
    if (downloadFormat === "word") {
      window.location.href = getExportDocxUrl(modifiedResume._id);
    } else {
      await downloadResumePdf(modifiedResume);
    }
  };

  // ========================================================
  // SCREEN 1: INPUT SCREEN (Exact Match of Screenshot 2)
  // ========================================================
  if (screen === "input") {
    return (
      <div className="h-full flex flex-col p-6 max-w-7xl mx-auto w-full">
        {/* Loading Modal matching Screenshots 3 & 4 */}
        <ResumeAnalysisLoadingModal open={loading} />

        {/* Top Tab matching Screenshot 2 */}
        <div className="mb-4">
          <span className="inline-block px-5 py-2 text-xs font-bold text-white bg-[#ea580c] rounded-t-lg shadow-xs">
            Resume Optimizer
          </span>
        </div>

        {/* Token Info Banner */}
        <div className="mb-4 flex items-center justify-between bg-blue-50/80 p-3.5 rounded-lg border border-blue-100 text-sm">
          <div className="text-blue-800 font-medium">
            Available AI Tokens: <span className="font-bold text-blue-900">Unlimited</span>
          </div>
          <div className="text-xs text-blue-600">
            1 token will be deducted per optimization
          </div>
        </div>

        {/* Subheader */}
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">AI Optimize</h1>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Smarter, simpler, faster resume tailoring
          </p>

          {/* Two Side-by-Side Cards (Screenshot 2) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* CARD 1: UPLOAD RESUME */}
            <div className="p-6 bg-white rounded-xl shadow-md border border-slate-100 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  1. Upload your Resume
                </h2>
                <p className="text-xs text-slate-500 mt-1 mb-4">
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
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer bg-white ${
                      isDragging
                        ? "border-[#ea580c] bg-orange-50/20"
                        : "border-blue-200 hover:border-orange-400"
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

                    <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-6 h-6 text-slate-400" />
                    </div>

                    <p className="text-xs text-slate-700">
                      Drop your file here, or{" "}
                      <span className="text-[#ea580c] font-semibold underline">browse</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Supported file types: .pdf,.docx,.doc
                    </p>

                    {selectedFile && (
                      <div className="mt-3 inline-flex items-center gap-2 bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#ea580c]">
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
                      className="w-full text-xs p-3.5 rounded-xl border border-slate-200 text-slate-800 outline-none focus:border-[#ea580c]"
                    />
                  </div>
                )}

                <div className="mt-4">
                  <button
                    onClick={() => {
                      setPasteResume(!pasteResume);
                      setSelectedFile(null);
                    }}
                    className="text-xs font-semibold text-[#ea580c] hover:underline cursor-pointer"
                  >
                    {pasteResume ? "Or Upload Resume File Instead" : "Or Paste Resume Text"}
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: ADD JOB DESCRIPTION */}
            <div className="p-6 bg-white rounded-xl shadow-md border border-slate-100 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  2. Add Job Description
                </h2>
                <p className="text-xs text-slate-500 mt-1 mb-3">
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
                          ? "bg-[#ea580c] text-white border-[#ea580c]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300"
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
                  className="w-full text-xs p-3.5 rounded-xl border border-slate-200 text-slate-800 outline-none focus:border-[#ea580c]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold text-center">
            {errorMessage}
          </div>
        )}

        {/* Bottom Action Bar matching Screenshot 2 */}
        <div className="mt-8 flex items-center justify-end gap-3 pb-6">
          <button
            onClick={handleLoadDemo}
            disabled={loading}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-all cursor-pointer"
          >
            ⚡ Try Demo Resume (1-Click)
          </button>

          <button
            onClick={handleOptimizeSubmit}
            disabled={loading || (!selectedFile && !resumeText.trim()) || !jobDescription.trim()}
            className="px-6 py-2.5 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Optimize Resume
          </button>
        </div>
      </div>
    );
  }

  // ========================================================
  // SCREEN 2: RESULTS SCREEN (Exact Match of Screenshot 5)
  // ========================================================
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

  return (
    <div className="h-full flex flex-col p-6 max-w-[1800px] mx-auto w-full">
      {/* Top Tabs matching Screenshot 5 */}
      <div className="flex items-center gap-2 border-b border-slate-200 mb-4">
        <button
          onClick={() => setActiveTab("report")}
          className={`px-5 py-2 text-xs font-bold rounded-t-lg transition-all cursor-pointer ${
            activeTab === "report"
              ? "bg-[#ea580c] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Resume Report
        </button>

        <button
          onClick={() => setActiveTab("jd")}
          className={`px-5 py-2 text-xs font-bold rounded-t-lg transition-all cursor-pointer ${
            activeTab === "jd"
              ? "bg-[#ea580c] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Job Description
        </button>
      </div>

      {/* Header Bar matching Screenshot 5 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            Resume Scan Results
          </h1>
        </div>

        {/* Right Controls matching Screenshot 5 */}
        <div className="flex items-center gap-3">
          {/* OVERALL MATCH SCORE */}
          <div className="text-xs font-extrabold text-[#16a34a] uppercase tracking-wider">
            OVERALL MATCH SCORE: <span className="text-base">{currentScore}%</span>
          </div>

          {/* Format Dropdown (Word / PDF) */}
          <select
            value={downloadFormat}
            onChange={(e) => setDownloadFormat(e.target.value)}
            className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 outline-none cursor-pointer"
          >
            <option value="word">Word ⌵</option>
            <option value="pdf">PDF ⌵</option>
          </select>

          {/* Orange Circular Download Button */}
          <button
            onClick={handleDownloadClick}
            className="w-8 h-8 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            title={`Download ${downloadFormat.toUpperCase()}`}
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Orange Circular Preview Button */}
          <button
            onClick={() => setShowPreviewModal(true)}
            className="w-8 h-8 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            title="Preview Full A4 Document"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Template Dropdown */}
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 outline-none cursor-pointer"
          >
            <option value="default">Default ⌵</option>
            <option value="modern">Modern Clean ⌵</option>
          </select>

          {/* Dark Back Button matching Screenshot 5 */}
          <button
            onClick={() => setScreen("input")}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          MAIN 2-COLUMN SPLIT VIEW (Screenshot 5)
          ======================================================== */}
      {activeTab === "report" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* LEFT COLUMN: THE RESUME DOCUMENT (Screenshot 5 buildTemplate1) */}
          <div className="bg-white p-8 sm:p-12 shadow-md rounded-xl border border-slate-200 font-sans text-xs leading-relaxed max-h-[calc(100vh-200px)] overflow-y-auto">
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

            {/* TECHNICAL SKILLS (2-Column Layout matching Screenshot 5!) */}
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
                <p className={`text-[11px] leading-relaxed transition-all ${appliedSuggestions.has("summary_opt") ? "bg-[#dcfce7] p-2 rounded border border-green-200 font-medium text-green-950" : "text-slate-700"}`}>
                  {summary}
                </p>
              </div>
            )}

            {/* KEY COMPETENCIES */}
            {softSkills.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-2">
                  Key Competencies
                </h2>
                <div className="text-[11px] text-slate-700">
                  {softSkills.join(" • ")}
                </div>
              </div>
            )}

            {/* WORK EXPERIENCE */}
            {experiences.length > 0 && (
              <div className="mb-5">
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
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-baseline text-[11px]">
                          <strong className="text-slate-900 font-bold">{exp.jobTitle || "Role"}</strong>
                          <span className="text-[10px] text-slate-500 italic">
                            {[exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" – ")}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-slate-600">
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
          </div>

          {/* RIGHT COLUMN: SUGGESTIONS CHECKLIST (Screenshot 5) */}
          <div className="flex flex-col gap-6 max-h-[calc(100vh-200px)] overflow-y-auto pb-6">
            {/* 1. Summary Suggestions Card (Screenshot 5) */}
            <div className="bg-white p-6 shadow-md rounded-xl border border-slate-100 space-y-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                Summary Suggestions
              </h3>
              <p className="text-xs text-slate-400">
                Suggestions related to your summary section.
              </p>

              <div className="flex flex-col gap-3 pt-1">
                {(summaryEnhancements.length > 0 ? summaryEnhancements : [
                  `${summary} Proven track record of architecting scalable web applications, optimizing performance, and accelerating delivery cycles.`
                ]).map((tip, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-100 bg-white shadow-xs text-xs text-slate-700 leading-relaxed flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <p className="flex-1">{tip}</p>
                    <button
                      onClick={() => handleApplySummary(tip)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-all cursor-pointer ${
                        appliedSuggestions.has("summary_opt")
                          ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                          : "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                      }`}
                    >
                      {appliedSuggestions.has("summary_opt") ? "Remove" : "+ Add"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Skills Suggestions Card (Screenshot 5) */}
            {missingSkills.length > 0 && (
              <div className="bg-white p-6 shadow-md rounded-xl border border-slate-100 space-y-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#ea580c]" />
                  Skills Suggestions
                </h3>
                <p className="text-xs text-slate-400">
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
                            ? "bg-green-100 text-green-800 border-green-300"
                            : "bg-orange-50 hover:bg-orange-100 text-orange-800 border-orange-200"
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

            {/* 3. Experience Suggestions Card (Screenshot 5) */}
            {suggestions.length > 0 && (
              <div className="bg-white p-6 shadow-md rounded-xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ea580c]" />
                    Experience Suggestions
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {suggestions.length} Improvements Available
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {suggestions.map((sug) => {
                    const isApplied = appliedSuggestions.has(sug.id);

                    return (
                      <div
                        key={sug.id}
                        className={`p-4 rounded-xl border transition-all shadow-xs space-y-2.5 ${
                          isApplied ? "border-green-300 bg-green-50/20" : "border-slate-100 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            {sug.section || "Work Experience"}
                          </span>
                          <span className="text-[10px] font-bold text-[#16a34a] bg-green-50 px-2 py-0.5 rounded-full">
                            +{sug.scoreImpact || 3}% Match
                          </span>
                        </div>

                        {sug.original && (
                          <div className="text-xs text-slate-400 line-through">
                            {sug.original}
                          </div>
                        )}

                        <div className="text-xs text-slate-800 font-medium">
                          {sug.enhanced}
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() => handleToggleExperienceSuggestion(sug)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                              isApplied
                                ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                                : "bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200"
                            }`}
                          >
                            {isApplied ? "Remove" : "+ Add to Experience"}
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
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
          <h2 className="text-base font-bold text-slate-800 mb-3">Target Job Description</h2>
          <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-700 whitespace-pre-line leading-relaxed">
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
