import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Check,
  X,
  Edit3,
  RotateCw,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Filter,
  Target,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";
import {
  getOptimizationSuggestionsApi,
  applySuggestionApi,
} from "../services/api";

// Word-level diff highlighter with Teal & Light Blue accents
const renderEnhancedWithDiff = (original = "", enhanced = "") => {
  if (!original) {
    return <span className="text-[#0F766E] dark:text-teal-400 font-bold">{enhanced}</span>;
  }
  const origTokens = new Set(
    original
      .toLowerCase()
      .replace(/[^\w\s%+-]/g, "")
      .split(/\s+/)
      .filter(Boolean)
  );

  const parts = enhanced.split(/(\s+)/);

  return parts.map((part, index) => {
    if (/^\s+$/.test(part)) return part;
    const cleanWord = part.toLowerCase().replace(/[^\w\s%+-]/g, "");
    const isNew = cleanWord.length > 1 && !origTokens.has(cleanWord);

    if (isNew) {
      return (
        <span
          key={index}
          className="bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-teal-300 font-bold px-1.5 py-0.5 rounded-md mx-0.5 border border-teal-200/80 dark:border-teal-800"
          title="AI Added Keyword / Metric"
        >
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

export const ResumeOptimizer = () => {
  const { activeResume, recalculateScore, updateActiveResume } = useResume();
  const [jobDescription, setJobDescription] = useState("");
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [generalTips, setGeneralTips] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [appliedCount, setAppliedCount] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState("all");

  const fetchOptimizations = async () => {
    if (!activeResume) return;
    setLoadingSuggestions(true);
    try {
      const res = await getOptimizationSuggestionsApi(activeResume._id, jobDescription);
      if (res.data.success) {
        setSuggestions(res.data.optimizations.suggestions || []);
        setMissingSkills(res.data.optimizations.missingSkills || []);
        setGeneralTips(res.data.optimizations.generalTips || []);
      }
    } catch (err) {
      console.error("Optimization error:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    if (activeResume) {
      fetchOptimizations();
    }
  }, [activeResume?._id]);

  if (!activeResume) {
    return (
      <div className="p-16 text-center text-[#64748B] max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-[#0F766E] flex items-center justify-center mx-auto mb-4 border border-teal-100 dark:border-teal-900 shadow-xs">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-[#172554] dark:text-white text-lg">No Resume Selected</h3>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
          Select or upload a resume to generate tailored AI bullet point enhancements.
        </p>
      </div>
    );
  }

  // Handle accepting a suggestion
  const handleAccept = async (sug, customText = null) => {
    try {
      const payload = {
        ...sug,
        enhanced: customText || sug.enhanced,
      };

      await applySuggestionApi(activeResume._id, payload);

      // Mark suggestion as applied
      setSuggestions((prev) =>
        prev.map((s) => (s.id === sug.id ? { ...s, applied: true, rejected: false } : s))
      );
      setAppliedCount((prev) => prev + 1);
      setEditingId(null);

      // Trigger score recalculation
      recalculateScore(jobDescription);
    } catch (err) {
      console.error("Failed to apply suggestion:", err);
    }
  };

  // Handle rejecting a suggestion
  const handleReject = (sugId) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === sugId ? { ...s, rejected: true, applied: false } : s))
    );
  };

  // Handle adding a missing skill directly
  const handleAddSkill = async (skill) => {
    try {
      const sug = {
        targetBind: "technicalSkills",
        action: "append",
        enhanced: skill,
      };
      await applySuggestionApi(activeResume._id, sug);

      // Update local state
      updateActiveResume({
        ...activeResume,
        technicalSkills: [...(activeResume.technicalSkills || []), skill],
      });
      setMissingSkills((prev) => prev.filter((s) => s !== skill));
      recalculateScore(jobDescription);
    } catch (err) {
      console.error("Failed to add skill:", err);
    }
  };

  // Unique categories for filtering
  const categoriesList = ["all", ...new Set(suggestions.map((s) => s.category).filter(Boolean))];

  const filteredSuggestions = suggestions.filter((s) => {
    if (s.rejected) return false;
    if (categoryFilter !== "all" && s.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 px-2.5 py-0.5 rounded-full border border-teal-200/60 dark:border-teal-900">
              AI Rewrite & Optimization Studio
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">
            AI-Powered Resume Optimizer
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Review side-by-side AI enhancements, accept high-impact bullet upgrades, and recalculate ATS scores in real-time.
          </p>
        </div>

        <button
          onClick={fetchOptimizations}
          disabled={loadingSuggestions}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-sm shadow-teal-700/20 transition-all self-start md:self-auto disabled:opacity-50 active:scale-[0.98]"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loadingSuggestions ? "animate-spin" : ""}`} />
          <span>{loadingSuggestions ? "Generating..." : "Refresh Suggestions"}</span>
        </button>
      </div>

      {/* Target JD benchmark bar */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-bold text-[#172554] dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-[#2563EB]" />
            <span>Target Job Description (for Tailored Keyword Injection)</span>
          </label>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400">
            Pasting a role vacancy tailor-fits bullet points with job-matching verbs
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <textarea
            rows={2}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target Job Description here to get role-specific keyword additions..."
            className="flex-1 text-xs text-[#172554] dark:text-white bg-[#F5F8FF] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB] placeholder:text-slate-400"
          />
          <button
            onClick={fetchOptimizations}
            disabled={loadingSuggestions}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-all self-end sm:self-auto shrink-0 shadow-xs active:scale-[0.98] disabled:opacity-50"
          >
            Align with JD
          </button>
        </div>
      </div>

      {/* Missing Skills Section */}
      {missingSkills.length > 0 && (
        <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div>
              <h2 className="font-bold text-amber-950 dark:text-amber-200 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#D97706]" />
                <span>Recommended Missing Skills ({missingSkills.length})</span>
              </h2>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                Click any skill below that you possess to instantly add it to your resume's technical skills inventory:
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {missingSkills.map((skill, i) => (
              <button
                key={i}
                onClick={() => handleAddSkill(skill)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-semibold text-xs hover:bg-amber-100 hover:border-amber-400 shadow-2xs transition-all active:scale-[0.98]"
              >
                <Plus className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{skill}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions List Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-[#172554] dark:text-white text-base">
              Actionable AI Enhancements ({filteredSuggestions.length})
            </h2>
            {appliedCount > 0 && (
              <span className="text-xs font-bold text-[#16A34A] bg-[#16A34A]/10 px-3 py-1 rounded-full border border-[#16A34A]/30">
                {appliedCount} change(s) applied
              </span>
            )}
          </div>

          {/* Category Filter Pills */}
          {categoriesList.length > 2 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </span>
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-all whitespace-nowrap ${
                    categoryFilter === cat
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "bg-white dark:bg-slate-800 text-[#64748B] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#F5F8FF]"
                  }`}
                >
                  {cat.replace("_", " ")}
                </button>
              ))}
            </div>
          )}
        </div>

        {loadingSuggestions ? (
          <div className="p-16 text-center text-[#64748B] bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs">
            <RotateCw className="w-8 h-8 mx-auto text-[#0F766E] animate-spin mb-3" />
            <p className="text-sm font-bold text-[#172554] dark:text-white">Analyzing resume phrasing with AI...</p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Extracting action verbs, quantifiable metrics, and ATS compatibility fixes.
            </p>
          </div>
        ) : filteredSuggestions.length === 0 ? (
          <div className="p-12 text-center text-[#64748B] bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] shadow-xs">
            <CheckCircle2 className="w-10 h-10 mx-auto text-[#16A34A] mb-2" />
            <p className="text-sm font-bold text-[#172554] dark:text-white">No active suggestions in this category</p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Your resume meets core ATS optimization guidelines or all pending items have been resolved.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSuggestions.map((sug) => {
              const isApplied = sug.applied;
              const isEditing = editingId === sug.id;

              return (
                <div
                  key={sug.id}
                  className={`bg-white dark:bg-[#111827] rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
                    isApplied
                      ? "border-[#16A34A]/40 bg-emerald-50/15 dark:bg-emerald-950/20"
                      : "border-[#E2E8F0] dark:border-[#1F2937] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-card-hover"
                  }`}
                >
                  {/* Top Bar: Category & Impact */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 bg-[#F5F8FF] dark:bg-slate-800 px-2.5 py-0.5 rounded-md border border-[#E2E8F0] dark:border-slate-700">
                        {sug.category?.replace("_", " ") || "General"}
                      </span>
                      {sug.scoreImpact && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F0FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 border border-blue-200/60 dark:border-blue-900 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>+{sug.scoreImpact} ATS pts</span>
                        </span>
                      )}
                    </div>

                    {isApplied ? (
                      <span className="text-xs font-bold text-[#16A34A] flex items-center gap-1 bg-[#16A34A]/10 px-3 py-1 rounded-full border border-[#16A34A]/30 self-start sm:self-auto">
                        <Check className="w-3.5 h-3.5" /> Applied to Resume
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => {
                            setEditingId(isEditing ? null : sug.id);
                            setEditContent(sug.enhanced);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-[#172554] dark:text-slate-200 hover:text-[#2563EB] bg-[#F5F8FF] dark:bg-slate-800 hover:bg-[#E8F0FF] rounded-xl transition-colors flex items-center gap-1 border border-[#E2E8F0] dark:border-slate-700"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditing ? "Cancel" : "Edit"}</span>
                        </button>
                        <button
                          onClick={() => handleReject(sug.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          onClick={() => handleAccept(sug)}
                          className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-xs flex items-center gap-1 transition-all active:scale-[0.98]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept & Apply</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Side-by-Side Original vs Enhanced Comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Original */}
                    <div className="p-4 rounded-xl bg-[#F5F8FF] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 block mb-1.5">
                        Original Content:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                        {sug.original || <span className="text-slate-400 italic">None (Section was missing)</span>}
                      </p>
                    </div>

                    {/* AI Enhanced with Teal & Light Blue */}
                    <div className="p-4 rounded-xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-900">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-teal-400">
                          AI-Enhanced (Modified Tokens Highlighted):
                        </span>
                        <span className="text-[10px] text-[#0F766E] dark:text-teal-300 font-semibold bg-teal-100/70 dark:bg-teal-950 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                          AI Optimized
                        </span>
                      </div>
                      {isEditing ? (
                        <div className="space-y-2 mt-2">
                          <textarea
                            rows={3}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full text-xs text-[#172554] dark:text-white bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F766E] font-mono leading-relaxed"
                          />
                          <button
                            onClick={() => handleAccept(sug, editContent)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors"
                          >
                            Save & Apply Edited Version
                          </button>
                        </div>
                      ) : (
                        <p className="text-[#172554] dark:text-white leading-relaxed font-mono font-medium">
                          {renderEnhancedWithDiff(sug.original, sug.enhanced)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Why this helps */}
                  {sug.reason && (
                    <div className="mt-3.5 text-xs text-[#64748B] dark:text-slate-400 flex items-start gap-1.5 bg-[#F5F8FF] dark:bg-slate-900 p-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                      <span className="font-bold text-[#172554] dark:text-white shrink-0">Rationale:</span>
                      <span className="leading-relaxed">{sug.reason}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
