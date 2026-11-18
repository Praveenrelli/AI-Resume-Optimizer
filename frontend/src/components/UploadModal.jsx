import React, { useState, useRef } from "react";
import { X, UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useResume } from "../context/ResumeContext";

export const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const { uploadResume } = useResume();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateAndSetFile = (selectedFile) => {
    setErrorMsg("");
    if (!selectedFile) return;

    const validExtensions = ["pdf", "docx", "doc", "txt"];
    const ext = selectedFile.name.split(".").pop().toLowerCase();

    if (!validExtensions.includes(ext)) {
      setErrorMsg(`Unsupported file type (.${ext}). Please upload a PDF, DOCX, DOC, or TXT file.`);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMsg("File size exceeds 10MB limit.");
      return;
    }

    setFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Please select a resume file to upload.");
      return;
    }

    setUploading(true);
    setErrorMsg("");

    try {
      const result = await uploadResume(file, jobDescription);
      setUploading(false);
      onClose();
      if (onUploadSuccess) onUploadSuccess(result.resume);
    } catch (err) {
      setUploading(false);
      setErrorMsg(err.message || "Failed to process resume.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-lg w-full shadow-2xl border border-[#E2E8F0] dark:border-[#1F2937] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#172554] dark:text-white text-lg">Upload Resume</h3>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Upload PDF, DOCX, or DOC to parse and analyze ATS compatibility
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[#DC2626] dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Drag & Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? "border-[#2563EB] bg-[#E8F0FF]/60 dark:bg-blue-950/30"
                : file
                ? "border-[#16A34A] bg-[#16A34A]/5"
                : "border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:bg-[#F5F8FF] dark:hover:bg-slate-800/40"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              accept=".pdf,.docx,.doc,.txt"
              className="hidden"
            />

            {file ? (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#16A34A] flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-[#172554] dark:text-white truncate max-w-xs">{file.name}</p>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready to analyze
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="mt-2 text-xs font-semibold text-[#DC2626] hover:underline"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-[#E8F0FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center mb-2">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-[#172554] dark:text-white">
                  Click to upload or drag & drop
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  Supported formats: PDF, DOCX, DOC, TXT (Max 10MB)
                </p>
              </div>
            )}
          </div>

          {/* Optional Job Description */}
          <div>
            <label className="block text-xs font-bold text-[#172554] dark:text-white mb-1.5">
              Target Job Description <span className="text-[#64748B] font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target job description to instantly score compatibility and identify missing skills..."
              className="w-full text-xs text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172554] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!file || uploading}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-sm shadow-blue-600/25 flex items-center gap-2 transition-all active:scale-[0.98]"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Parsing & Analyzing...</span>
                </>
              ) : (
                <span>Analyze Resume</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
