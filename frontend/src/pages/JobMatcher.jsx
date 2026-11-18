import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RotateCw,
  Building,
  Target,
  Key,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import { matchJobDescriptionApi } from "../services/api";
import { ScoreGauge } from "../components/ScoreGauge";

export const JobMatcher = () => {
  const { activeResume } = useResume();
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  if (!activeResume) {
    return (
      <div className="p-16 text-center text-[#64748B] max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#E8F0FF] dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-900 shadow-xs">
          <Briefcase className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-[#172554] dark:text-white text-lg">No Resume Selected</h3>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
          Select or upload a resume to benchmark its compatibility against a target job description.
        </p>
      </div>
    );
  }

  const handleMatch = async (e) => {
    e.preventDefault();
    if (!jobDescription || jobDescription.trim().length < 20) {
      setErrorMsg("Please paste a comprehensive Job Description (minimum 20 characters).");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const res = await matchJobDescriptionApi(
        activeResume._id,
        jobDescription,
        jobTitle,
        company
      );
      if (res.data.success) {
        setMatchResult(res.data.match);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              Job Compatibility Matcher
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">
            Job Description Matcher & Keyword Gap Analysis
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Benchmark candidate qualifications against job postings to calculate exact match percentages and discover critical missing skills.
          </p>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
        <form onSubmit={handleMatch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#172554] dark:text-white mb-1.5">
                Target Job Title <span className="text-[#64748B] font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Target className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="w-full text-xs text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172554] dark:text-white mb-1.5">
                Company Name <span className="text-[#64748B] font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Stripe, Google, Datadog"
                  className="w-full text-xs text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172554] dark:text-white mb-1.5">
              Target Job Description *
            </label>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description text here, including requirements, qualifications, and core responsibilities..."
              className="w-full text-xs text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400 font-sans leading-relaxed"
            />
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-[#DC2626] dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={loading || !jobDescription}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-sm shadow-blue-600/25 transition-all active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Evaluating Job Alignment...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run Compatibility Match</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Match Results */}
      {matchResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Top Score & Summary Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs flex flex-col items-center justify-center text-center">
              <ScoreGauge
                score={matchResult.matchScore}
                size="md"
                label={jobTitle ? `Alignment with ${jobTitle}` : "Job Match Compatibility"}
              />
            </div>

            <div className="lg:col-span-8 bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-[#172554] dark:text-white text-base">
                    Seniority & Experience Fit Evaluation
                  </h3>
                  <span className="text-[11px] font-bold text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
                    Seniority Match: {matchResult.experienceRelevance?.score || matchResult.matchScore}%
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-[#F5F8FF] dark:bg-slate-800/60 p-4 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
                  {matchResult.experienceRelevance?.analysis || "Candidate experience matches requirements effectively."}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
                <span className="text-[#64748B] dark:text-slate-400">Recommendation:</span>
                <Link
                  to="/optimizer"
                  className="font-bold text-[#2563EB] dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <span>Inject missing keywords in Optimizer &rarr;</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Side-by-Side: Matching Skills vs Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matching Skills */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-emerald-200 dark:border-emerald-900/60 p-6 shadow-xs bg-emerald-50/15 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#16A34A] dark:text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Matching Skills ({matchResult.matchingSkills?.length || 0})</span>
                </div>
                <span className="text-[10px] font-bold text-[#16A34A] uppercase tracking-wider bg-emerald-100/60 dark:bg-emerald-900/40 px-2 py-0.5 rounded">
                  Confirmed
                </span>
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-3">
                Skills identified in both your resume and target vacancy:
              </p>
              <div className="flex flex-wrap gap-2">
                {matchResult.matchingSkills?.length > 0 ? (
                  matchResult.matchingSkills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-[#16A34A] dark:text-emerald-300 border border-[#16A34A]/30 text-xs font-semibold shadow-2xs"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No direct matches identified.</span>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-rose-200 dark:border-rose-900/60 p-6 shadow-xs bg-rose-50/15 dark:bg-rose-950/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#DC2626] dark:text-rose-400 font-bold text-sm">
                  <XCircle className="w-4 h-4" />
                  <span>Missing Required Skills ({matchResult.missingSkills?.length || 0})</span>
                </div>
                <span className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wider bg-rose-100/60 dark:bg-rose-900/40 px-2 py-0.5 rounded">
                  Critical Gap
                </span>
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-3">
                Skills requested by the employer not detected in your resume:
              </p>
              <div className="flex flex-wrap gap-2">
                {matchResult.missingSkills?.length > 0 ? (
                  matchResult.missingSkills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-[#DC2626] dark:text-rose-300 border border-[#DC2626]/30 text-xs font-semibold shadow-2xs"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#16A34A] font-semibold">All core skills matched!</span>
                )}
              </div>
            </div>
          </div>

          {/* Keywords Match Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matching Keywords */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-5 shadow-xs">
              <span className="font-bold text-xs text-[#172554] dark:text-white block mb-2 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-slate-500" />
                <span>Industry Keywords Present:</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchResult.matchingKeywords?.length > 0 ? (
                  matchResult.matchingKeywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-[#F5F8FF] dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-[#E2E8F0] dark:border-slate-700">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">None detected</span>
                )}
              </div>
            </div>

            {/* Missing Keywords */}
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-amber-200 dark:border-amber-900/60 p-5 shadow-xs bg-amber-50/20 dark:bg-amber-950/20">
              <span className="font-bold text-xs text-amber-950 dark:text-amber-200 block mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Target Keywords to Incorporate:</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchResult.missingKeywords?.length > 0 ? (
                  matchResult.missingKeywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-200 text-xs font-semibold border border-amber-200 dark:border-amber-800 shadow-2xs">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#16A34A] font-semibold">No critical keyword gaps</span>
                )}
              </div>
            </div>
          </div>

          {/* Recommendations for this Job */}
          {matchResult.recommendations?.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs">
              <h3 className="font-bold text-[#172554] dark:text-white text-sm mb-3">
                Tailored Alignment Recommendations
              </h3>
              <ul className="space-y-2">
                {matchResult.recommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
