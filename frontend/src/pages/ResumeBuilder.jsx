import React, { useState } from "react";
import {
  Save,
  RotateCw,
  Download,
  Plus,
  Trash2,
  FileText,
  Briefcase,
  GraduationCap,
  Code2,
  User,
  Printer,
  Check,
  Eye,
  X,
  Loader2,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { ResumePreview } from "../components/ResumePreview";
import { getExportDocxUrl, getExportPdfUrl, updateResumeApi, exportPdfApi } from "../services/api";
import { buildResumePdfHtml } from "../utils/resumePdfHtmlBuilder";

// Helper to convert structured resume object into clean semantic HTML
export const generateResumeHtml = (resume) => {
  if (!resume) return "";
  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    education = [],
    projects = [],
    certifications = [],
    languages = [],
  } = resume;

  const contactLine = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location || personalInfo.city,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
  ].filter(Boolean).join(" | ");

  return `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #333333; line-height: 1.4;">
      <div style="text-align: center; border-bottom: 2px solid #000000; padding-bottom: 12px; margin-bottom: 16px;">
        <h1 style="margin: 0; font-size: 24pt; font-weight: bold; color: #000000; letter-spacing: 0.5px;">
          ${(personalInfo.fullName || "Candidate Name").toUpperCase()}
        </h1>
        ${headline ? `<div style="font-size: 11pt; color: #555555; margin-top: 4px; font-weight: 500;">${headline}</div>` : ""}
        ${contactLine ? `<div style="font-size: 9.5pt; color: #444444; margin-top: 6px;">${contactLine}</div>` : ""}
      </div>

      ${summary ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 6px; text-transform: uppercase;">
            Professional Summary
          </h2>
          <p style="font-size: 10pt; line-height: 1.4; margin: 0; color: #333333;">${summary}</p>
        </div>
      ` : ""}

      ${(technicalSkills.length > 0 || softSkills.length > 0) ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 6px; text-transform: uppercase;">
            Skills & Competencies
          </h2>
          ${technicalSkills.length > 0 ? `
            <div style="font-size: 10pt; margin-bottom: 4px;">
              <strong>Technical:</strong> ${technicalSkills.join(" • ")}
            </div>
          ` : ""}
          ${softSkills.length > 0 ? `
            <div style="font-size: 10pt;">
              <strong>Soft Skills:</strong> ${softSkills.join(" • ")}
            </div>
          ` : ""}
        </div>
      ` : ""}

      ${experiences.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 8px; text-transform: uppercase;">
            Work Experience
          </h2>
          ${experiences.map((exp) => {
            const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" - ");
            const bullets = exp.bullets?.length ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);
            return `
              <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <strong style="font-size: 10.5pt; color: #000000;">${exp.jobTitle || "Role"}</strong>
                  <span style="font-size: 9.5pt; color: #555555; font-style: italic;">${dates}</span>
                </div>
                <div style="font-size: 10pt; font-weight: 600; color: #4f46e5; margin-bottom: 4px;">
                  ${exp.companyName || "Company"} ${exp.location ? `<span style="font-weight: normal; color: #666666;">— ${exp.location}</span>` : ""}
                </div>
                <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt; line-height: 1.4;">
                  ${bullets.map((b) => `<li style="margin-bottom: 3px;">${b}</li>`).join("")}
                </ul>
              </div>
            `;
          }).join("")}
        </div>
      ` : ""}

      ${projects.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 8px; text-transform: uppercase;">
            Projects
          </h2>
          ${projects.map((proj) => {
            const bullets = proj.bullets?.length ? proj.bullets : (proj.details ? [proj.details] : []);
            return `
              <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <strong style="font-size: 10.5pt; color: #000000;">${proj.projectName || "Project"}</strong>
                  ${proj.startDate ? `<span style="font-size: 9.5pt; color: #555555; font-style: italic;">${[proj.startDate, proj.endDate].filter(Boolean).join(" - ")}</span>` : ""}
                </div>
                ${proj.skills?.length ? `<div style="font-size: 9.5pt; color: #555555; font-style: italic; margin-bottom: 3px;">Technologies: ${proj.skills.join(", ")}</div>` : ""}
                <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt; line-height: 1.4;">
                  ${bullets.map((b) => `<li style="margin-bottom: 3px;">${b}</li>`).join("")}
                </ul>
              </div>
            `;
          }).join("")}
        </div>
      ` : ""}

      ${education.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 8px; text-transform: uppercase;">
            Education
          </h2>
          ${education.map((edu) => `
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; font-size: 10pt;">
              <div>
                <strong>${[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}</strong> — ${edu.school || "University"}
              </div>
              <span style="font-size: 9.5pt; color: #555555;">${[edu.startDate, edu.endDate].filter(Boolean).join(" - ")}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${certifications.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 6px; text-transform: uppercase;">
            Certifications
          </h2>
          <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt;">
            ${certifications.map((cert) => {
              const name = cert.certificationName || cert.name || "Certification";
              const issuer = cert.issuingOrganization || cert.issuer;
              return `<li style="margin-bottom: 3px;"><strong>${name}</strong>${issuer ? ` — ${issuer}` : ""}</li>`;
            }).join("")}
          </ul>
        </div>
      ` : ""}
    </div>
  `;
};

export const ResumeBuilder = () => {
  const { activeResume, setActiveResume, recalculateScore } = useResume();
  const [formData, setFormData] = useState(activeResume || null);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  React.useEffect(() => {
    if (activeResume) {
      setFormData(JSON.parse(JSON.stringify(activeResume)));
    }
  }, [activeResume?._id]);

  if (!formData) {
    return (
      <div className="p-12 text-center text-slate-400">
        <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
        <h3 className="font-semibold text-slate-700 text-base">No Resume Selected</h3>
        <p className="text-xs text-slate-400 mt-1">Select or upload a resume to edit in the builder.</p>
      </div>
    );
  }

  // Handle nested personalInfo updates
  const handlePersonalChange = (field, val) => {
    setFormData((prev) => ({
      ...prev,
      personalInfo: {
        ...(prev.personalInfo || {}),
        [field]: val,
      },
    }));
  };

  // Add skill
  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (!formData.technicalSkills?.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        technicalSkills: [...(prev.technicalSkills || []), newSkill.trim()],
      }));
    }
    setNewSkill("");
  };

  // Remove skill
  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s) => s !== skillToRemove),
    }));
  };

  // Update experience field
  const handleExpChange = (index, field, val) => {
    setFormData((prev) => {
      const exps = [...(prev.experiences || [])];
      exps[index] = { ...exps[index], [field]: val };
      return { ...prev, experiences: exps };
    });
  };

  // Add bullet to experience
  const handleAddExpBullet = (expIndex) => {
    setFormData((prev) => {
      const exps = [...(prev.experiences || [])];
      const bullets = [...(exps[expIndex].bullets || [])];
      bullets.push("Spearheaded implementation of scalable feature...");
      exps[expIndex] = { ...exps[expIndex], bullets };
      return { ...prev, experiences: exps };
    });
  };

  // Remove bullet from experience
  const handleRemoveExpBullet = (expIndex, bulletIndex) => {
    setFormData((prev) => {
      const exps = [...(prev.experiences || [])];
      const bullets = exps[expIndex].bullets.filter((_, i) => i !== bulletIndex);
      exps[expIndex] = { ...exps[expIndex], bullets };
      return { ...prev, experiences: exps };
    });
  };

  // Save changes to backend
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateResumeApi(formData._id, formData);
      if (res.data.success) {
        setActiveResume(res.data.resume);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2500);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  // Direct Server-Side High-Fidelity PDF Download (Matching Commit 0a851a5 / 171ebdf24)
  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      const cleanHtml = generateResumeHtml(formData);
      const fullHtml = buildResumePdfHtml(cleanHtml);
      const fileName = `${(formData.personalInfo?.fullName || "Resume").replace(/\s+/g, "_")}_Optimized.pdf`;
      const response = await exportPdfApi(fullHtml, fileName);

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err) {
      console.error("PDF download error:", err);
      // Fallback: If direct endpoint is available, trigger it, else use browser print
      if (formData?._id) {
        window.open(getExportPdfUrl(formData._id), "_blank");
      } else {
        window.print();
      }
    } finally {
      setDownloadingPdf(false);
    }
  };

  const previewFullHtml = buildResumePdfHtml(generateResumeHtml(formData));

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Document Studio
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">Resume Builder & Live Editor</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
            Modify text, add accomplishments, reorder details, and preview changes in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="px-3.5 py-2 text-xs font-semibold text-[#2563EB] dark:text-blue-300 bg-[#E8F0FF] hover:bg-blue-100 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 active:scale-[0.98]"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>High-Res Modal</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="px-3.5 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {downloadingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Printer className="w-3.5 h-3.5" />
            )}
            <span>{downloadingPdf ? "Generating..." : "Download PDF"}</span>
          </button>

          <a
            href={getExportDocxUrl(formData._id)}
            download
            className="px-3.5 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Word</span>
          </a>

          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm shadow-blue-600/25 transition-all flex items-center gap-1.5 active:scale-[0.98]"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Builder Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Form Column */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs flex flex-col h-[calc(100vh-190px)] overflow-hidden">
          {/* Section Navigation Tabs */}
          <div className="flex overflow-x-auto border-b border-[#E2E8F0] dark:border-[#1F2937] p-2 gap-1 bg-[#F5F8FF] dark:bg-slate-900 shrink-0">
            {[
              { id: "personal", label: "Personal", icon: User },
              { id: "summary", label: "Summary", icon: FileText },
              { id: "skills", label: "Skills", icon: Code2 },
              { id: "experience", label: "Experience", icon: Briefcase },
              { id: "education", label: "Education", icon: GraduationCap },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "bg-[#2563EB] text-white shadow-xs font-bold"
                      : "text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            {/* PERSONAL INFO */}
            {activeTab === "personal" && (
              <div className="space-y-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.personalInfo?.fullName || ""}
                    onChange={(e) => handlePersonalChange("fullName", e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Headline / Target Title</label>
                  <input
                    type="text"
                    value={formData.headline || ""}
                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                    className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.personalInfo?.email || ""}
                      onChange={(e) => handlePersonalChange("email", e.target.value)}
                      className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={formData.personalInfo?.phone || ""}
                      onChange={(e) => handlePersonalChange("phone", e.target.value)}
                      className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Location / City</label>
                  <input
                    type="text"
                    value={formData.personalInfo?.location || ""}
                    onChange={(e) => handlePersonalChange("location", e.target.value)}
                    className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">LinkedIn Profile</label>
                  <input
                    type="text"
                    value={formData.personalInfo?.linkedin || ""}
                    onChange={(e) => handlePersonalChange("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/username"
                    className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GitHub Profile</label>
                  <input
                    type="text"
                    value={formData.personalInfo?.github || ""}
                    onChange={(e) => handlePersonalChange("github", e.target.value)}
                    placeholder="github.com/username"
                    className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            )}

            {/* PROFESSIONAL SUMMARY */}
            {activeTab === "summary" && (
              <div className="space-y-3">
                <label className="block font-semibold text-slate-700">Executive Summary</label>
                <textarea
                  rows={8}
                  value={formData.summary || ""}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Summarize your professional experience, core domain skills, and key accomplishments..."
                  className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB] leading-relaxed font-sans"
                />
              </div>
            )}

            {/* TECHNICAL SKILLS */}
            {activeTab === "skills" && (
              <div className="space-y-4">
                <form onSubmit={handleAddSkill} className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a new skill (e.g. Docker, GraphQL)..."
                    className="flex-1 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shrink-0"
                  >
                    Add Skill
                  </button>
                </form>

                <div>
                  <span className="font-semibold text-slate-700 block mb-2">
                    Current Skills ({formData.technicalSkills?.length || 0}):
                  </span>
                  <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto p-1">
                    {formData.technicalSkills?.map((s, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium text-xs"
                      >
                        <span>{s}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s)}
                          className="hover:text-rose-600 text-indigo-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* WORK EXPERIENCE */}
            {activeTab === "experience" && (
              <div className="space-y-6">
                {formData.experiences?.map((exp, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Job Title
                        </label>
                        <input
                          type="text"
                          value={exp.jobTitle || ""}
                          onChange={(e) => handleExpChange(i, "jobTitle", e.target.value)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={exp.companyName || ""}
                          onChange={(e) => handleExpChange(i, "companyName", e.target.value)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          Start Date
                        </label>
                        <input
                          type="text"
                          value={exp.startDate || ""}
                          onChange={(e) => handleExpChange(i, "startDate", e.target.value)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                          End Date
                        </label>
                        <input
                          type="text"
                          value={exp.endDate || ""}
                          onChange={(e) => handleExpChange(i, "endDate", e.target.value)}
                          className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                        />
                      </div>
                    </div>

                    {/* Bullet Points */}
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[11px] font-bold text-slate-700">Responsibility Bullets</span>
                        <button
                          type="button"
                          onClick={() => handleAddExpBullet(i)}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {exp.bullets?.map((b, j) => (
                          <div key={j} className="flex items-start gap-1.5">
                            <textarea
                              rows={2}
                              value={b}
                              onChange={(e) => {
                                const newBullets = [...(exp.bullets || [])];
                                newBullets[j] = e.target.value;
                                handleExpChange(i, "bullets", newBullets);
                              }}
                              className="flex-1 text-xs bg-white border border-slate-200 rounded-md p-1.5 font-sans"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveExpBullet(i, j)}
                              className="p-1 text-slate-400 hover:text-rose-600 mt-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* EDUCATION */}
            {activeTab === "education" && (
              <div className="space-y-4">
                {formData.education?.map((edu, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Degree / Program
                      </label>
                      <input
                        type="text"
                        value={edu.degree || ""}
                        onChange={(e) => {
                          const edus = [...(formData.education || [])];
                          edus[i].degree = e.target.value;
                          setFormData({ ...formData, education: edus });
                        }}
                        className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        University / School
                      </label>
                      <input
                        type="text"
                        value={edu.school || ""}
                        onChange={(e) => {
                          const edus = [...(formData.education || [])];
                          edus[i].school = e.target.value;
                          setFormData({ ...formData, education: edus });
                        }}
                        className="w-full text-xs bg-white border border-slate-200 rounded-md p-1.5"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-7 bg-[#E8F0FF]/30 dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 overflow-y-auto h-[calc(100vh-190px)] flex justify-center shadow-inner">
          <div className="scale-95 origin-top transition-all">
            <ResumePreview resume={formData} />
          </div>
        </div>
      </div>

      {/* High-Fidelity Preview Modal (Matching Commit 171ebdf24 / ResumeReports.jsx) */}
      {showPreviewModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex justify-center items-center p-4">
          <div className="bg-white dark:bg-[#111827] w-full max-w-[950px] h-[92vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1F2937] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] bg-[#F5F8FF] dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E8F0FF] dark:bg-blue-950 text-[#2563EB] flex items-center justify-center font-bold">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[#172554] dark:text-white font-bold text-sm">High-Fidelity Document Preview</h4>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium">
                    A4 Print & Download Layout (Matches DOCX & PDF output)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                  <span>{downloadingPdf ? "Generating..." : "Download PDF"}</span>
                </button>

                <a
                  href={getExportDocxUrl(formData._id)}
                  download
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Word</span>
                </a>

                <div className="h-5 w-px bg-slate-300 mx-1" />

                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body with IFrame rendering the exact PDF CSS */}
            <div className="flex-1 bg-slate-200/70 p-4 sm:p-6 overflow-auto flex justify-center">
              <div className="w-full max-w-[850px] bg-white shadow-xl rounded-md overflow-hidden flex flex-col">
                <iframe
                  title="Resume High-Fidelity Preview"
                  srcDoc={previewFullHtml}
                  className="w-full flex-1 border-0 min-h-[700px] h-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
