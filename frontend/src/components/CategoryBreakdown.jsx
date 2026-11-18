import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

export const CategoryBreakdown = ({ categories = {} }) => {
  const [expandedKey, setExpandedKey] = useState(null);

  if (!categories || Object.keys(categories).length === 0) {
    return <div className="text-sm text-[#64748B] py-4">No category breakdown data available.</div>;
  }

  const toggleExpand = (key) => {
    setExpandedKey(expandedKey === key ? null : key);
  };

  const getStatusBadge = (score) => {
    if (score >= 80) {
      return {
        label: "Excellent",
        bg: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 dark:bg-emerald-950/30 dark:text-emerald-300",
        bar: "bg-[#16A34A]",
        icon: CheckCircle2,
      };
    }
    if (score >= 60) {
      return {
        label: "Good",
        bg: "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30 dark:bg-amber-950/30 dark:text-amber-300",
        bar: "bg-[#D97706]",
        icon: AlertTriangle,
      };
    }
    return {
      label: "Needs Work",
      bg: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30 dark:bg-rose-950/30 dark:text-rose-300",
      bar: "bg-[#DC2626]",
      icon: XCircle,
    };
  };

  return (
    <div className="space-y-3">
      {Object.entries(categories).map(([key, cat]) => {
        if (!cat) return null;
        const status = getStatusBadge(cat.score);
        const Icon = status.icon;
        const isExpanded = expandedKey === key;

        return (
          <div
            key={key}
            className="border border-[#E2E8F0] dark:border-[#1F2937] rounded-2xl bg-white dark:bg-[#111827] overflow-hidden shadow-xs transition-all hover:border-slate-300 dark:hover:border-slate-700"
          >
            {/* Header row */}
            <div
              onClick={() => toggleExpand(key)}
              className="px-5 py-4 flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex-1 mr-4">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-bold text-[#172554] dark:text-white text-sm">{cat.label}</span>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium">({cat.weight}% weight)</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${status.bg}`}>
                    {status.label}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-[#E8F0FF] dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${status.bar}`}
                    style={{ width: `${Math.min(100, Math.max(0, cat.score))}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-[#172554] dark:text-white w-12 text-right">
                  {cat.score}%
                </span>
                <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expanded Details */}
            {isExpanded && (
              <div className="px-5 pb-4 pt-2 bg-[#F5F8FF]/60 dark:bg-slate-900/60 border-t border-[#E2E8F0] dark:border-[#1F2937] text-xs space-y-3">
                {/* Feedback List */}
                {cat.feedback && cat.feedback.length > 0 && (
                  <div>
                    <span className="font-bold text-[#172554] dark:text-white block mb-1">Strengths:</span>
                    <ul className="space-y-1">
                      {cat.feedback.map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Issues List */}
                {cat.issues && cat.issues.length > 0 && (
                  <div>
                    <span className="font-bold text-[#172554] dark:text-white block mb-1">Recommendations to Improve:</span>
                    <ul className="space-y-1">
                      {cat.issues.map((iss, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                          <span>{iss}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
