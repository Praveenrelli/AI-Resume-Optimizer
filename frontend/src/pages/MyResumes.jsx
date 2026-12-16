import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Search,
  Trash2,
  Award,
  Sparkles,
  PenTool,
  Download,
  Upload,
  Edit3,
  History,
  X,
  Check,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { deleteResumeApi, updateResumeApi, getExportDocxUrl } from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";

export const MyResumes = ({ onOpenUpload }) => {
  const { resumes, activeResume, selectResume, fetchResumes } = useResume();
  const [searchTerm, setSearchTerm] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [versionModalResume, setVersionModalResume] = useState(null);
  const navigate = useNavigate();

  const filteredResumes = resumes.filter((r) => {
    const name = r.personalInfo?.fullName || r.title || "";
    const headline = r.headline || "";
    const skills = r.technicalSkills?.join(" ") || "";
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      headline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skills.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this resume?")) {
      await deleteResumeApi(id);
      await fetchResumes();
    }
  };

  const handleRenameSubmit = async (e, id) => {
    e.stopPropagation();
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    await updateResumeApi(id, { title: renameValue.trim() });
    setRenamingId(null);
    await fetchResumes();
  };

  const handleRestoreVersion = async (resume, version) => {
    await selectResume(resume._id);
    if (version?.data) {
      await updateResumeApi(resume._id, version.data);
      await fetchResumes();
      await selectResume(resume._id);
    }
    setVersionModalResume(null);
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Resume Vault
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">My Resumes</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Manage your parsed resumes, audit scores, and optimized versions.
          </p>
        </div>
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm shadow-blue-600/25 transition-all self-start sm:self-auto active:scale-[0.98]"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Resume</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by candidate name, title, or skills..."
          className="w-full pl-10 pr-4 py-2.5 text-xs bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400 shadow-xs text-[#172554] dark:text-white"
        />
      </div>

      {/* Resumes Grid */}
      {filteredResumes.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-12 text-center text-[#64748B] dark:text-slate-400 shadow-xs">
          <FileText className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p className="text-sm font-bold text-[#172554] dark:text-white">No resumes found</p>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            {searchTerm ? "Try a different search query." : "Upload your first resume to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResumes.map((r) => {
            const isSelected = activeResume?._id === r._id;
            return (
              <div
                key={r._id}
                onClick={() => selectResume(r._id)}
                className={`bg-white dark:bg-[#111827] rounded-2xl border p-5 transition-all shadow-xs hover:shadow-card-hover cursor-pointer flex flex-col justify-between ${
                  isSelected ? "border-[#2563EB] ring-2 ring-[#2563EB]/15" : "border-[#E2E8F0] dark:border-[#1F2937] hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                        isSelected ? "bg-[#2563EB] text-white" : "bg-[#E8F0FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300"
                      }`}>
                        {r.fileType || "doc"}
                      </div>
                      <div>
                        {renamingId === r._id ? (
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="text-xs px-2 py-0.5 border border-[#2563EB] rounded bg-white dark:bg-slate-800 text-[#172554] dark:text-white w-36 focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={(e) => handleRenameSubmit(e, r._id)}
                              className="p-1 text-[#16A34A] hover:bg-emerald-50 rounded"
                              title="Save Name"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <h3 className="font-bold text-[#172554] dark:text-white text-sm truncate max-w-[155px]">
                              {r.title || r.personalInfo?.fullName}
                            </h3>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingId(r._id);
                                setRenameValue(r.title || r.personalInfo?.fullName || "");
                              }}
                              title="Rename Resume"
                              className="p-0.5 text-slate-400 hover:text-[#2563EB] rounded"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                          {new Date(r.updatedAt).toLocaleDateString()}
                          {r.versions?.length > 0 && ` • ${r.versions.length} version(s)`}
                        </p>
                      </div>
                    </div>

                    {r.latestAtsScore !== null && (
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                          r.latestAtsScore >= 80
                            ? "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 dark:bg-emerald-950/30"
                            : r.latestAtsScore >= 60
                            ? "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30 dark:bg-amber-950/30"
                            : "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30 dark:bg-rose-950/30"
                        }`}
                      >
                        {r.latestAtsScore}%
                      </span>
                    )}
                  </div>

                  {r.headline && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium line-clamp-1 mb-2">
                      {r.headline}
                    </p>
                  )}

                  {/* Skills pill preview */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {r.technicalSkills?.slice(0, 4).map((s, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-[#F5F8FF] dark:bg-slate-800 text-[#172554] dark:text-slate-300 font-medium border border-[#E2E8F0] dark:border-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                    {r.technicalSkills?.length > 4 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md text-slate-400">
                        +{r.technicalSkills.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        selectResume(r._id);
                        navigate("/ats-checker");
                      }}
                      title="ATS Score Audit"
                      className="p-1.5 text-slate-400 hover:text-[#16A34A] hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                    >
                      <Award className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        selectResume(r._id);
                        navigate("/optimizer");
                      }}
                      title="AI Resume Optimizer"
                      className="p-1.5 text-slate-400 hover:text-[#0F766E] hover:bg-teal-50 dark:hover:bg-teal-950/40 rounded-lg transition-colors"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        selectResume(r._id);
                        navigate("/builder");
                      }}
                      title="Open in Resume Builder"
                      className="p-1.5 text-slate-400 hover:text-[#2563EB] hover:bg-[#E8F0FF] dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <PenTool className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await downloadResumePdf(r);
                      }}
                      title="Download PDF Document"
                      className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-[#E8F0FF] dark:hover:bg-blue-950/40 rounded-lg transition-colors flex items-center cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <a
                      href={getExportDocxUrl(r._id)}
                      onClick={(e) => e.stopPropagation()}
                      download
                      title="Download Word Document (.docx)"
                      className="p-1.5 text-slate-400 hover:text-[#2563EB] hover:bg-[#E8F0FF] dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                    {r.versions?.length > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setVersionModalResume(r);
                        }}
                        title="Compare & Manage Saved Versions"
                        className="p-1.5 text-slate-400 hover:text-[#2563EB] hover:bg-[#E8F0FF] dark:hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, r._id)}
                    title="Delete Resume"
                    className="p-1.5 text-slate-400 hover:text-[#DC2626] hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Version History & Comparison Modal */}
      {versionModalResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-3xl w-full shadow-2xl border border-[#E2E8F0] dark:border-[#1F2937] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#172554] dark:text-white text-base">
                  Saved Resume Versions — {versionModalResume.title}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Original, Optimized, and Final Approved snapshots preserved separately.
                </p>
              </div>
              <button
                onClick={() => setVersionModalResume(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
              {(versionModalResume.versions || []).map((ver, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F5F8FF]/50 dark:bg-slate-900/60 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                        {ver.label || ver.versionType}
                      </span>
                      {ver.atsScore !== null && ver.atsScore !== undefined && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          ATS: {ver.atsScore}%
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                      Saved: {new Date(ver.createdAt).toLocaleString()}
                    </p>
                    <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pt-1">
                      <div>
                        <strong>Skills:</strong> {ver.data?.technicalSkills?.length || 0}
                      </div>
                      <div>
                        <strong>Experience / Internships:</strong> {ver.data?.experiences?.length || 0}
                      </div>
                      <div>
                        <strong>Projects:</strong> {ver.data?.projects?.length || 0}
                      </div>
                      {ver.data?.summary && (
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-3 pt-1">
                          {ver.data.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#E2E8F0] dark:border-slate-800">
                    <button
                      onClick={() => downloadResumePdf({ ...versionModalResume, ...(ver.data || {}) })}
                      className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      onClick={() => handleRestoreVersion(versionModalResume, ver)}
                      className="px-3 py-1 text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg"
                    >
                      Load Version
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
