import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Download, RotateCw, ChevronDown, Check, Loader2, Eye } from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { getExportDocxUrl } from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";
import { ResumePreviewModal } from "./ResumePreviewModal";

export const Navbar = ({ onOpenUpload }) => {
  const { resumes, activeResume, selectResume, recalculateScore, loading } = useResume();
  const navigate = useNavigate();
  const [exportOpen, setExportOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const dropdownRef = useRef(null);

  const handlePdfDownload = async () => {
    setExportOpen(false);
    setIsDownloadingPdf(true);
    await downloadResumePdf(activeResume);
    setIsDownloadingPdf(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setExportOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white dark:bg-[#111827] border-b border-[#E2E8F0] dark:border-[#1F2937] px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors">
      {/* Resume Selector */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] dark:text-slate-400 uppercase tracking-wider hidden sm:flex">
          <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Active File:</span>
        </div>
        <div className="relative">
          <select
            value={activeResume?._id || ""}
            onChange={(e) => {
              if (e.target.value) selectResume(e.target.value);
            }}
            className="text-xs font-semibold bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[#172554] dark:text-white rounded-xl px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent max-w-[240px] cursor-pointer hover:bg-[#E8F0FF]/50 transition-colors"
          >
            {resumes.length === 0 ? (
              <option value="">No resumes uploaded</option>
            ) : (
              resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.personalInfo?.fullName || r.title}
                </option>
              ))
            )}
          </select>
        </div>

        {activeResume && (
          <button
            onClick={() => recalculateScore()}
            disabled={loading}
            title="Recalculate ATS Score"
            className="p-2 text-[#64748B] hover:text-[#2563EB] hover:bg-[#E8F0FF] dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-[#E2E8F0] disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#2563EB]" : ""}`} />
          </button>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {activeResume && (
          <>
            <button
              onClick={() => setPreviewOpen(true)}
              title="Preview Formatted Resume Document"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] dark:hover:bg-slate-700 rounded-xl transition-all border border-[#E2E8F0] dark:border-slate-700 shadow-xs active:scale-[0.98] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setExportOpen(!exportOpen)}
              disabled={isDownloadingPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] dark:hover:bg-slate-700 rounded-xl transition-all border border-[#E2E8F0] dark:border-slate-700 shadow-xs active:scale-[0.98] disabled:opacity-60"
            >
              {isDownloadingPdf ? (
                <Loader2 className="w-3.5 h-3.5 text-[#2563EB] animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              )}
              <span>{isDownloadingPdf ? "Exporting..." : "Export"}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${exportOpen ? "rotate-180" : ""}`} />
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E293B] rounded-2xl shadow-xl border border-[#E2E8F0] dark:border-slate-700 py-1.5 z-30 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 border-b border-[#E2E8F0] dark:border-slate-700">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">Download Formats</p>
                </div>

                <button
                  onClick={handlePdfDownload}
                  disabled={isDownloadingPdf}
                  className="w-full text-left flex items-start gap-2.5 px-3 py-2 text-xs text-[#172554] dark:text-slate-200 hover:bg-[#F5F8FF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Download className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#172554] dark:text-white flex items-center gap-1.5">
                      <span>Download PDF</span>
                      <span className="text-[9px] bg-blue-100 text-[#2563EB] dark:bg-blue-900/60 dark:text-blue-300 font-bold px-1.5 py-0.2 rounded-full">ATS Best</span>
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight mt-0.5">Application-ready formatted PDF</p>
                  </div>
                </button>

                <a
                  href={getExportDocxUrl(activeResume._id)}
                  download
                  onClick={() => setExportOpen(false)}
                  className="flex items-start gap-2.5 px-3 py-2 text-xs text-[#172554] dark:text-slate-200 hover:bg-[#F5F8FF] dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  </div>
                  <div>
                    <div className="font-semibold text-[#172554] dark:text-white">Download Word (.docx)</div>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight mt-0.5">Editable in Microsoft Word</p>
                  </div>
                </a>
              </div>
            )}
          </div>
          </>
        )}

        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm shadow-blue-600/25 transition-all active:scale-[0.98]"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Resume</span>
        </button>
      </div>

      {/* Global High-Fidelity Resume Preview Modal */}
      <ResumePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        resume={activeResume}
      />
    </header>
  );
};
