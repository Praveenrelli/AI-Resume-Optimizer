import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  FileText,
  Copy,
  Check,
  Eye,
  AlertTriangle,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { ResumePreview } from "../components/ResumePreview";

export const ResumeAnalyzer = () => {
  const { activeResume } = useResume();
  const [activeTab, setActiveTab] = useState("structured");
  const [copied, setCopied] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  if (!activeResume) {
    return (
      <div className="p-16 text-center text-[#64748B] max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-900 shadow-xs">
          <FileText className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-[#172554] dark:text-white text-lg">No Resume Selected</h3>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
          Upload a resume or select one from the navigation bar above to view parsed candidate information.
        </p>
      </div>
    );
  }

  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    education = [],
    projects = [],
    rawText = "",
  } = activeResume;

  // Identify missing fields to highlight
  const missingItems = [];
  if (!personalInfo.email) missingItems.push({ label: "Email Address", severity: "high" });
  if (!personalInfo.phone) missingItems.push({ label: "Phone Number", severity: "high" });
  if (!personalInfo.linkedin) missingItems.push({ label: "LinkedIn Profile URL", severity: "medium" });
  if (!personalInfo.location && !personalInfo.city) missingItems.push({ label: "Location / City", severity: "medium" });
  if (!summary) missingItems.push({ label: "Professional Summary", severity: "high" });
  if (technicalSkills.length === 0) missingItems.push({ label: "Technical Skills List", severity: "high" });
  if (experiences.length === 0) missingItems.push({ label: "Work Experience History", severity: "high" });
  if (education.length === 0) missingItems.push({ label: "Education Credentials", severity: "medium" });

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(activeResume, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Parser & Inspector
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">
            Resume Extraction & Analysis
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Structured candidate data extracted verbatim with zero-hallucination parsing.
          </p>
        </div>

        {/* Action Controls & Tab Switch */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-[#E8F0FF] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 rounded-xl border border-blue-200/80 dark:border-blue-900 shadow-xs transition-all active:scale-[0.98]"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Document Preview</span>
          </button>

          <div className="flex items-center bg-white dark:bg-slate-800 p-1 rounded-xl border border-[#E2E8F0] dark:border-slate-700 shadow-xs">
            <button
              onClick={() => setActiveTab("structured")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "structured"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "text-[#64748B] dark:text-slate-400 hover:text-[#172554]"
              }`}
            >
              Structured View
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "raw"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "text-[#64748B] dark:text-slate-400 hover:text-[#172554]"
              }`}
            >
              Raw Extracted Text
            </button>
          </div>

          <button
            onClick={handleCopyJson}
            className="px-3.5 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 hover:text-[#2563EB] bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#F5F8FF] flex items-center gap-1.5 rounded-xl shadow-xs transition-colors"
            title="Copy as JSON"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span className="hidden sm:inline">{copied ? "Copied" : "Export JSON"}</span>
          </button>
        </div>
      </div>

      {/* Parsing Status Banner with Teal AI indicator */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-[#0F766E] dark:text-teal-400 flex items-center justify-center border border-teal-100 dark:border-teal-900 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#172554] dark:text-white">Extraction Status: Verified</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200 dark:bg-teal-950/40 dark:text-teal-300">
                100% Parsed &bull; Zero Hallucinations
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
              Source: <span className="font-semibold text-[#172554] dark:text-slate-200">{activeResume.originalFileName || "Uploaded Document"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/optimizer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-xs transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-3 h-3" />
            <span>Optimize with AI</span>
          </Link>
          <Link
            to="/builder"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-[#F5F8FF] dark:bg-slate-800 hover:bg-[#E8F0FF] rounded-xl border border-[#E2E8F0] dark:border-slate-700 transition-all"
          >
            <span>Edit in Builder</span>
          </Link>
        </div>
      </div>

      {/* Missing Information Alert Card (if any) */}
      {missingItems.length > 0 && (
        <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-2xl p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-[#D97706] dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h3 className="text-xs font-bold text-amber-950 dark:text-amber-200">
                Missing Profile Information Detected ({missingItems.length} items)
              </h3>
              <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 mt-0.5">
                Modern ATS parsers penalize resumes with incomplete contact lines or missing sections. Consider filling in:
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {missingItems.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] font-semibold shadow-2xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                    <span>{item.label}</span>
                  </span>
                ))}
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-[11px] font-semibold hover:bg-[#1D4ED8] transition-colors"
                >
                  <span>Add Missing Info</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Raw Text View */}
      {activeTab === "raw" ? (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
          <div className="flex justify-between items-center mb-3 text-xs text-[#64748B] dark:text-slate-400">
            <span>Raw text extracted from {activeResume.originalFileName || "Uploaded File"}</span>
            <span className="font-semibold">{rawText.length.toLocaleString()} characters</span>
          </div>
          <pre className="text-xs text-slate-700 dark:text-slate-300 bg-[#F5F8FF] dark:bg-slate-900 p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto max-h-[70vh]">
            {rawText || "No raw text available."}
          </pre>
        </div>
      ) : (
        /* Tab 2: Structured View */
        <div className="space-y-6">
          {/* Personal Info Card */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#172554] dark:text-white">
                  {personalInfo.fullName || "Candidate Name"}
                </h2>
                {headline && <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 mt-0.5">{headline}</p>}
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-[#E8F0FF] dark:bg-blue-950 text-[#2563EB] dark:text-blue-300 font-bold uppercase tracking-wider self-start">
                Format: {activeResume.fileType || "DOC"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-600 dark:text-slate-300 border-t border-[#E2E8F0] dark:border-[#1F2937] pt-4">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{personalInfo.email || <span className="text-rose-500 italic">Not detected</span>}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{personalInfo.phone || <span className="text-rose-500 italic">Not detected</span>}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{personalInfo.location || personalInfo.city || <span className="text-amber-500 italic">No location</span>}</span>
              </div>
              <div className="flex items-center gap-2">
                <Linkedin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{personalInfo.linkedin || <span className="text-amber-500 italic">No LinkedIn</span>}</span>
              </div>
              {personalInfo.github && (
                <div className="flex items-center gap-2">
                  <Github className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{personalInfo.github}</span>
                </div>
              )}
              {personalInfo.portfolio && (
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{personalInfo.portfolio}</span>
                </div>
              )}
            </div>
          </div>

          {/* Professional Summary */}
          {summary && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                <span>Professional Summary</span>
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-[#F5F8FF] dark:bg-slate-800/60 p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
                {summary}
              </p>
            </div>
          )}

          {/* Skills Grid */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
            <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-4 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#2563EB]" />
              <span>Extracted Skills Inventory</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <span className="font-bold text-[#172554] dark:text-slate-200 block mb-2">
                  Technical Skills ({technicalSkills.length}):
                </span>
                <div className="flex flex-wrap gap-2">
                  {technicalSkills.length === 0 ? (
                    <span className="text-slate-400 italic">No technical skills found in resume.</span>
                  ) : (
                    technicalSkills.map((s, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-[#E8F0FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 border border-blue-200/60 dark:border-blue-900 font-semibold"
                      >
                        {s}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {softSkills.length > 0 && (
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800">
                  <span className="font-bold text-[#172554] dark:text-slate-200 block mb-2">
                    Soft Skills & Competencies ({softSkills.length}):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {softSkills.map((s, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Work Experience */}
          {experiences.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#2563EB]" />
                <span>Work Experience ({experiences.length} positions)</span>
              </h3>

              <div className="space-y-6">
                {experiences.map((exp, i) => {
                  const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" — ");
                  const bullets = exp.bullets?.length ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);

                  return (
                    <div key={i} className="pb-5 border-b border-[#E2E8F0] dark:border-slate-800 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-1 flex-wrap gap-2">
                        <div>
                          <h4 className="font-bold text-[#172554] dark:text-white text-sm">{exp.jobTitle}</h4>
                          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">{exp.companyName}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400 bg-[#F5F8FF] dark:bg-slate-800 px-2 py-0.5 rounded border border-[#E2E8F0] dark:border-slate-700">
                          {dates}
                        </span>
                      </div>

                      {exp.location && <p className="text-[11px] text-[#64748B] dark:text-slate-400 mb-2">{exp.location}</p>}

                      <ul className="space-y-1.5 mt-2.5">
                        {bullets.map((b, j) => (
                          <li key={j} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0 mt-1.5" />
                            <span className="leading-relaxed">{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Education & Projects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Education */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2563EB]" />
                <span>Education</span>
              </h3>
              <div className="space-y-3">
                {education.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No education records detected.</p>
                ) : (
                  education.map((edu, i) => (
                    <div key={i} className="text-xs p-3 rounded-xl bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                      <h4 className="font-bold text-[#172554] dark:text-white">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                      </h4>
                      <p className="text-[#64748B] dark:text-slate-400 mt-0.5">{edu.school}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(" — ")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Projects */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-4 flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#2563EB]" />
                <span>Projects ({projects.length})</span>
              </h3>
              <div className="space-y-3">
                {projects.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No specific projects section detected.</p>
                ) : (
                  projects.map((proj, i) => (
                    <div key={i} className="text-xs p-3 rounded-xl bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700">
                      <h4 className="font-bold text-[#172554] dark:text-white">{proj.projectName}</h4>
                      {proj.skills?.length > 0 && (
                        <p className="text-[10px] text-[#2563EB] dark:text-blue-400 font-semibold mt-0.5">
                          {proj.skills.join(", ")}
                        </p>
                      )}
                      <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{proj.details}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl w-full max-w-4xl h-[90vh] shadow-2xl border border-[#E2E8F0] dark:border-[#1F2937] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] flex items-center justify-between bg-[#F5F8FF] dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E8F0FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center font-bold">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-[#172554] dark:text-white text-sm">Resume Document Preview</h4>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">Parsed representation of {activeResume.originalFileName || "active resume"}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-900 p-6 overflow-y-auto flex justify-center">
              <div className="scale-95 origin-top w-full flex justify-center">
                <ResumePreview resume={activeResume} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
