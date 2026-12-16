import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Info,
  XCircle,
  Target,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { ScoreGauge } from "../components/ScoreGauge";
import { CategoryBreakdown } from "../components/CategoryBreakdown";

export const AtsScoreChecker = () => {
  const { activeResume, activeAtsScore, recalculateScore, loading, scoreComparison } = useResume();
  const [jobDescription, setJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);

  if (!activeResume) {
    return (
      <div className="p-16 text-center text-[#64748B] max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-900 shadow-xs">
          <Award className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-[#172554] dark:text-white text-lg">No Resume Selected</h3>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
          Select or upload a resume to view its comprehensive ATS compatibility audit.
        </p>
      </div>
    );
  }

  const score = activeAtsScore?.overallScore ?? activeResume.latestAtsScore ?? 70;
  const categories = activeAtsScore?.categories || {};
  const strengths = activeAtsScore?.strengths || [];
  const weaknesses = activeAtsScore?.weaknesses || [];
  const missingInfo = activeAtsScore?.missingInformation || [];
  const matchingSkills = activeAtsScore?.matchingSkills || [];
  const missingSkills = activeAtsScore?.missingSkills || [];
  const matchingKeywords = activeAtsScore?.matchingKeywords || [];
  const missingKeywords = activeAtsScore?.missingKeywords || [];
  const recommendations = activeAtsScore?.recommendations || [];
  const categoryCount = Object.keys(categories).length;

  const handleRecalculate = () => {
    recalculateScore(jobDescription);
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Audit Engine
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">
            ATS Score Checker & Compatibility Audit
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Comprehensive 10-category evaluation benchmarking your resume against modern Applicant Tracking Systems.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowJdInput(!showJdInput)}
            className="px-4 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#F5F8FF] rounded-xl transition-all shadow-xs"
          >
            {showJdInput ? "Hide JD Target" : "Score Against Specific JD"}
          </button>
          <button
            onClick={handleRecalculate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-sm shadow-blue-600/25 transition-all disabled:opacity-50 active:scale-[0.98]"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Auditing..." : "Recalculate Score"}</span>
          </button>
        </div>
      </div>

      {/* Optional Job Description Input */}
      {showJdInput && (
        <div className="bg-[#E8F0FF]/40 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-[#172554] dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-[#2563EB]" />
              <span>Benchmark Against Specific Job Vacancy</span>
            </span>
            <span className="text-[11px] text-[#64748B] dark:text-slate-400">
              Calculates Category 10 (Job Relevance) and uncovers missing required skills
            </span>
          </div>
          <textarea
            rows={3}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target job description here..."
            className="w-full text-xs text-[#172554] dark:text-white bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400"
          />
          <button
            onClick={handleRecalculate}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs transition-all disabled:opacity-50"
          >
            Run JD-Tailored Audit
          </button>
        </div>
      )}

      {/* Score Diff Banner (if recalculated) */}
      {scoreComparison && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between shadow-xs ${
            scoreComparison.scoreDiff >= 0
              ? "bg-[#16A34A]/10 border-[#16A34A]/30 text-[#16A34A] dark:bg-emerald-950/30"
              : "bg-[#D97706]/10 border-[#D97706]/30 text-[#D97706] dark:bg-amber-950/30"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center font-extrabold text-base shadow-xs text-[#172554] dark:text-white">
              {scoreComparison.scoreDiff >= 0 ? `+${scoreComparison.scoreDiff}` : scoreComparison.scoreDiff}
            </div>
            <div>
              <p className="text-sm font-bold text-[#172554] dark:text-white">
                {scoreComparison.scoreDiff >= 0 ? "Score Improvement Detected!" : "Score Recalculated"}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Previous Score: <span className="font-semibold">{scoreComparison.previousScore}%</span> &rarr; New Score: <span className="font-semibold text-[#172554] dark:text-white">{scoreComparison.newScore}%</span>
              </p>
            </div>
          </div>
          <Link
            to="/optimizer"
            className="text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 shadow-xs text-[#172554] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 border border-[#E2E8F0] dark:border-slate-700 transition-colors"
          >
            Continue Optimizing
          </Link>
        </div>
      )}

      {/* Main Grid: Gauge Card + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left Column: Overall Gauge & Highlights */}
        <div className="lg:col-span-4 space-y-6">
          {/* Main Score Gauge Card */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs text-center">
            <ScoreGauge score={score} size="lg" label="Overall Compatibility" />

            <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#1F2937] flex items-start gap-2.5 text-left bg-[#F5F8FF] dark:bg-slate-800/60 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                {activeAtsScore?.disclaimer ||
                  "This ATS score is an estimated compatibility assessment based on modern applicant tracking algorithms, evaluating parsing robustness, formatting, and relevance."}
              </p>
            </div>

            <div className="mt-6">
              <Link
                to="/optimizer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-sm shadow-teal-700/20 transition-all active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch AI Optimizer</span>
              </Link>
            </div>
          </div>

          {/* Weak Areas Card (Highlighted Weaknesses) */}
          {weaknesses.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-rose-200 dark:border-rose-900/60 p-5 shadow-xs bg-rose-50/20 dark:bg-rose-950/20">
              <div className="flex items-center gap-2 text-[#DC2626] dark:text-rose-400 font-bold text-xs uppercase tracking-wider mb-3">
                <XCircle className="w-4 h-4" />
                <span>Critical Weaknesses ({weaknesses.length})</span>
              </div>
              <ul className="space-y-2">
                {weaknesses.map((weak, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Missing Information Card */}
          {missingInfo.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-amber-200 dark:border-amber-900/60 p-5 shadow-xs bg-amber-50/20 dark:bg-amber-950/20">
              <div className="flex items-center gap-2 text-[#D97706] dark:text-amber-400 font-bold text-xs uppercase tracking-wider mb-3">
                <AlertTriangle className="w-4 h-4" />
                <span>Missing Key Information ({missingInfo.length})</span>
              </div>
              <ul className="space-y-1.5">
                {missingInfo.map((item, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Strengths Card */}
          {strengths.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-5 shadow-xs">
              <div className="flex items-center gap-2 text-[#16A34A] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider mb-3">
                <CheckCircle2 className="w-4 h-4" />
                <span>Key Strengths Detected</span>
              </div>
              <ul className="space-y-2">
                {strengths.map((str, i) => (
                  <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Category Breakdown, Keywords & Recommendations */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-[#172554] dark:text-white text-base">
                Category-Wise ATS Breakdown ({categoryCount || 12} Pillars)
              </h2>
              <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                {categoryCount || 12} Pillars Evaluated
              </span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mb-5">
              Click any section below to see specific recommendations and detected flaws.
            </p>
            <CategoryBreakdown categories={categories} />
          </div>

          {/* Matching & Missing Keywords / Skills */}
          {(matchingSkills.length > 0 || missingSkills.length > 0 || matchingKeywords.length > 0 || missingKeywords.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-5 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-[#16A34A] dark:text-emerald-400">
                  Matching Skills &amp; Keywords ({matchingSkills.length + matchingKeywords.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([...matchingSkills, ...matchingKeywords])].map((kw, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-5 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-[#D97706] dark:text-amber-400">
                  Missing Requirements &amp; Keywords ({missingSkills.length + missingKeywords.length})
                </h3>
                {missingSkills.length === 0 && missingKeywords.length === 0 ? (
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Paste a target Job Description above to detect missing role-specific requirements.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {[...new Set([...missingSkills, ...missingKeywords])].map((kw, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-[#D97706] dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recommendations List */}
          {recommendations.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#172554] dark:text-white text-base">
                  Prioritized Action Items for Higher Callback Rate
                </h2>
                <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
                  {recommendations.length} Recommendations
                </span>
              </div>
              <div className="space-y-3">
                {recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F5F8FF]/80 dark:bg-slate-900/60 flex items-start justify-between gap-3 hover:bg-[#E8F0FF]/40 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="font-bold text-xs text-[#172554] dark:text-white">{rec.section}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            rec.priority === "high"
                              ? "bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 dark:bg-rose-950/40"
                              : "bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 dark:bg-amber-950/40"
                          }`}
                        >
                          {rec.priority} priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rec.tip}</p>
                    </div>

                    <Link
                      to="/optimizer"
                      className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:text-[#1D4ED8] shrink-0 self-center flex items-center gap-1 group"
                    >
                      <span>Fix Now</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
