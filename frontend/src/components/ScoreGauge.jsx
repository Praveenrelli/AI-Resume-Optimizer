import React from "react";

export const ScoreGauge = ({ score = 0, size = "md", label = "Overall ATS Score" }) => {
  const normalizedScore = Math.max(0, Math.min(100, Math.round(score)));

  // Semantic colors matching final theme
  const getColor = (s) => {
    if (s >= 80) {
      return {
        text: "text-[#16A34A] dark:text-emerald-400",
        stroke: "#16A34A",
        bg: "bg-[#16A34A]/10 dark:bg-emerald-950/30",
        border: "border-[#16A34A]/30",
        badge: "Excellent",
      };
    }
    if (s >= 65) {
      return {
        text: "text-[#D97706] dark:text-amber-400",
        stroke: "#D97706",
        bg: "bg-[#D97706]/10 dark:bg-amber-950/30",
        border: "border-[#D97706]/30",
        badge: "Good",
      };
    }
    if (s >= 50) {
      return {
        text: "text-[#D97706] dark:text-amber-400",
        stroke: "#D97706",
        bg: "bg-[#D97706]/10 dark:bg-amber-950/30",
        border: "border-[#D97706]/30",
        badge: "Needs Improvement",
      };
    }
    return {
      text: "text-[#DC2626] dark:text-rose-400",
      stroke: "#DC2626",
      bg: "bg-[#DC2626]/10 dark:bg-rose-950/30",
      border: "border-[#DC2626]/30",
      badge: "Poor",
    };
  };

  const currentTheme = getColor(normalizedScore);

  // SVG parameters
  const dim = size === "lg" ? 180 : size === "sm" ? 100 : 140;
  const strokeWidth = size === "lg" ? 14 : size === "sm" ? 8 : 10;
  const radius = (dim - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4 text-center">
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="dark:stroke-slate-800"
          />
          {/* Progress circle */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke={currentTheme.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`font-extrabold tracking-tight ${size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-3xl"} ${currentTheme.text}`}>
            {normalizedScore}
          </span>
          <span className="text-[10px] uppercase font-bold text-[#64748B] dark:text-slate-400 tracking-wider -mt-0.5">
            out of 100
          </span>
        </div>
      </div>

      {label && <p className="mt-3 text-sm font-bold text-[#172554] dark:text-white">{label}</p>}
      <span className={`mt-1.5 text-[11px] font-semibold px-3 py-0.5 rounded-full border ${currentTheme.bg} ${currentTheme.text} ${currentTheme.border}`}>
        {currentTheme.badge}
      </span>
    </div>
  );
};
