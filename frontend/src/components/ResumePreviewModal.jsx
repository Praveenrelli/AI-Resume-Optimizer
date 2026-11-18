import React, { useState } from "react";
import { X, Download, Printer, FileText, Loader2, ZoomIn, ZoomOut } from "lucide-react";
import { ResumePreview } from "./ResumePreview";
import { getExportDocxUrl } from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";

export const ResumePreviewModal = ({ isOpen, onClose, resume }) => {
  const [downloading, setDownloading] = useState(false);
  const [zoom, setZoom] = useState(100);

  if (!isOpen || !resume) return null;

  const handlePdfDownload = async () => {
    setDownloading(true);
    await downloadResumePdf(resume);
    setDownloading(false);
  };

  const candidateName = resume.personalInfo?.fullName || resume.title || "Resume";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111827] w-full max-w-5xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#E2E8F0] dark:border-slate-700">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F5F8FF] dark:bg-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172554] dark:text-white leading-tight">
                {candidateName} – Document Preview
              </h3>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                A4 Standard ATS Layout & Real-time Document View
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl px-2 py-1 text-xs">
              <button
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                className="p-1 hover:text-[#2563EB] text-slate-500 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 w-9 text-center">
                {zoom}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(130, z + 10))}
                className="p-1 hover:text-[#2563EB] text-slate-500 transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Download PDF */}
            <button
              onClick={handlePdfDownload}
              disabled={downloading}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{downloading ? "Downloading..." : "Download PDF"}</span>
            </button>

            {/* Export Word */}
            <a
              href={getExportDocxUrl(resume._id)}
              download
              className="px-3 py-1.5 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F5F8FF] border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Export Word</span>
            </a>

            {/* Print */}
            <button
              onClick={() => window.print()}
              title="Print Document"
              className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Printer className="w-4 h-4" />
            </button>

            <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />

            {/* Close */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Viewer */}
        <div className="flex-1 bg-slate-100/80 dark:bg-slate-950 p-4 sm:p-8 overflow-y-auto flex justify-center items-start">
          <div
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center", transition: "transform 0.15s ease" }}
            className="w-full flex justify-center"
          >
            <div className="w-full max-w-[210mm] shadow-2xl rounded-sm">
              <ResumePreview resume={resume} isPrintView={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
