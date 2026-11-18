import React from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Award,
  Sparkles,
  ArrowUpRight,
  Upload,
  Briefcase,
  TrendingUp,
  ScanSearch,
  PenTool,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { ScoreGauge } from "../components/ScoreGauge";

export const Dashboard = ({ onOpenUpload }) => {
  const { resumes, activeResume, selectResume } = useResume();

  const totalResumes = resumes.length;
  const scoredResumes = resumes.filter((r) => r.latestAtsScore !== null);
  const avgScore =
    scoredResumes.length > 0
      ? Math.round(
          scoredResumes.reduce((acc, curr) => acc + (curr.latestAtsScore || 0), 0) /
            scoredResumes.length
        )
      : 0;
  const optimizedCount = resumes.filter((r) => r.isOptimized).length;

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Overview
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">
            Resume Intelligence & ATS Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Analyze, optimize, and align resumes with target Job Descriptions for maximum interview callbacks.
          </p>
        </div>
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm shadow-blue-600/25 transition-all self-start md:self-auto active:scale-[0.98]"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Resume</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs hover:shadow-card-hover transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
              Total Resumes
            </span>
            <p className="text-2xl font-extrabold text-[#172554] dark:text-white mt-1">{totalResumes}</p>
            <span className="text-[11px] text-[#64748B] dark:text-slate-500 mt-0.5 block">Stored in local vault</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center border border-blue-100 dark:border-blue-900 shadow-xs">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs hover:shadow-card-hover transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
              Average ATS Score
            </span>
            <p className="text-2xl font-extrabold text-[#172554] dark:text-white mt-1">
              {avgScore > 0 ? `${avgScore}%` : "N/A"}
            </p>
            <span className="text-[11px] text-[#16A34A] font-semibold mt-0.5 block">
              {avgScore >= 75 ? "Target Pass Rate Met" : "Room for Improvement"}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] flex items-center justify-center border border-emerald-100 dark:border-emerald-900 shadow-xs">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs hover:shadow-card-hover transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
              Optimized Resumes
            </span>
            <p className="text-2xl font-extrabold text-[#172554] dark:text-white mt-1">{optimizedCount}</p>
            <span className="text-[11px] text-[#0F766E] dark:text-teal-400 font-semibold mt-0.5 block">
              {totalResumes > 0 ? `${Math.round((optimizedCount / totalResumes) * 100)}% of library` : "0%"}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-[#0F766E] dark:text-teal-400 flex items-center justify-center border border-teal-100 dark:border-teal-900 shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs hover:shadow-card-hover transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
              Score Improvement
            </span>
            <p className="text-2xl font-extrabold text-[#2563EB] dark:text-blue-400 mt-1">+18 pts</p>
            <span className="text-[11px] text-[#16A34A] font-semibold mt-0.5 block">
              Avg. lift after AI polish
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center border border-blue-100 dark:border-blue-900 shadow-xs">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Active Resume Snapshot + Recent Resumes & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left Column: Active Resume Quick ATS Snapshot */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-[#172554] dark:text-white text-base">Active Resume Snapshot</h2>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">Real-time ATS parsing audit</p>
              </div>
              <Link
                to="/ats-checker"
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:text-[#1D4ED8] flex items-center gap-1 group"
              >
                <span>Full Audit</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>

            {activeResume ? (
              <div className="text-center">
                <ScoreGauge
                  score={activeResume.latestAtsScore || 70}
                  size="md"
                  label={activeResume.personalInfo?.fullName || activeResume.title}
                />
                <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#1F2937] text-left text-xs space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B] dark:text-slate-400">Technical Skills:</span>
                    <span className="font-bold text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
                      {activeResume.technicalSkills?.length || 0} skills detected
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B] dark:text-slate-400">Work Experience:</span>
                    <span className="font-bold text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
                      {activeResume.experiences?.length || 0} positions
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B] dark:text-slate-400">Optimization Status:</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        activeResume.isOptimized
                          ? "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 dark:bg-emerald-950/30"
                          : "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30 dark:bg-amber-950/30"
                      }`}
                    >
                      {activeResume.isOptimized ? "AI Optimized" : "Pending Optimization"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-[#64748B] text-xs">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="font-semibold text-slate-700 dark:text-slate-300">No resume selected</p>
                <p className="text-slate-400 mt-1">Upload or choose a resume to view live scores.</p>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#E2E8F0] dark:border-[#1F2937] flex gap-2.5">
            <Link
              to="/optimizer"
              className="flex-1 py-2.5 text-center text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-all shadow-xs active:scale-[0.98]"
            >
              Optimize Resume
            </Link>
            <Link
              to="/builder"
              className="flex-1 py-2.5 text-center text-xs font-semibold text-[#172554] dark:text-slate-200 bg-[#F5F8FF] dark:bg-slate-800 hover:bg-[#E8F0FF] rounded-xl transition-all border border-[#E2E8F0] dark:border-slate-700"
            >
              Edit in Builder
            </Link>
          </div>
        </div>

        {/* Right Column: Recent Resumes & Quick Actions */}
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Action Cards Grid (4 modules) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/optimizer"
              className="p-5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] rounded-2xl hover:border-[#2563EB]/40 hover:shadow-card-hover transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-[#0F766E] dark:text-teal-400 border border-teal-100 dark:border-teal-900 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#172554] dark:text-white text-sm group-hover:text-[#2563EB] transition-colors">
                  Resume Optimizer
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                  Enhance bullet points with action verbs, inject quantifiable metrics, and accept AI edits.
                </p>
              </div>
              <div className="mt-3 flex items-center text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                <span>Launch Optimizer</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>

            <Link
              to="/job-matcher"
              className="p-5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] rounded-2xl hover:border-emerald-500/40 hover:shadow-card-hover transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] border border-emerald-100 dark:border-emerald-900 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#172554] dark:text-white text-sm group-hover:text-[#16A34A] transition-colors">
                  Job Description Matcher
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                  Benchmark candidate skills against any job description and pinpoint critical missing keywords.
                </p>
              </div>
              <div className="mt-3 flex items-center text-xs font-semibold text-[#16A34A]">
                <span>Match Job Vacancy</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>

            <Link
              to="/analyzer"
              className="p-5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] rounded-2xl hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-card-hover transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] border border-blue-100 dark:border-blue-900 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <ScanSearch className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#172554] dark:text-white text-sm group-hover:text-[#2563EB] transition-colors">
                  Resume Analyzer
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                  Inspect structured candidate entities, skills inventory, and missing profile attributes.
                </p>
              </div>
              <div className="mt-3 flex items-center text-xs font-semibold text-[#64748B] dark:text-slate-400">
                <span>Inspect Extracted Data</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>

            <Link
              to="/builder"
              className="p-5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] rounded-2xl hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-card-hover transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <PenTool className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#172554] dark:text-white text-sm group-hover:text-[#2563EB] transition-colors">
                  Resume Builder & Editor
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                  Interactive split-screen editor with live A4 typography preview and instant PDF/Word export.
                </p>
              </div>
              <div className="mt-3 flex items-center text-xs font-semibold text-[#64748B] dark:text-slate-400">
                <span>Open Document Studio</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>
          </div>

          {/* Recent Resumes Table */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1F2937] flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#172554] dark:text-white text-base">Recently Analyzed Resumes</h2>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">Quick switch or review score breakdown</p>
              </div>
              <Link to="/resumes" className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:text-[#1D4ED8]">
                View All ({resumes.length})
              </Link>
            </div>

            {resumes.length === 0 ? (
              <div className="p-10 text-center text-[#64748B] dark:text-slate-400 text-xs">
                <FileText className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                <p className="font-medium">No resumes uploaded yet.</p>
                <button
                  onClick={onOpenUpload}
                  className="mt-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
                >
                  Upload your first resume to begin
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
                {resumes.slice(0, 5).map((r) => {
                  const isSelected = activeResume?._id === r._id;
                  return (
                    <div
                      key={r._id}
                      onClick={() => selectResume(r._id)}
                      className={`px-6 py-3.5 flex items-center justify-between hover:bg-[#F5F8FF]/80 dark:hover:bg-slate-800/60 cursor-pointer transition-colors ${
                        isSelected ? "bg-[#E8F0FF]/50 dark:bg-blue-950/40" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                          isSelected ? "bg-[#2563EB] text-white" : "bg-[#E8F0FF] dark:bg-slate-800 text-[#2563EB] dark:text-blue-400"
                        }`}>
                          {r.fileType || "doc"}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-[#172554] dark:text-white truncate">
                            {r.personalInfo?.fullName || r.title}
                          </h4>
                          <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                            {r.headline || "Candidate Profile"} &bull; Updated{" "}
                            {new Date(r.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 ml-3">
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
                            {r.latestAtsScore} / 100
                          </span>
                        )}
                        <ArrowUpRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
