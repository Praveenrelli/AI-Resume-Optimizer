import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  ScanSearch,
  Award,
  Sparkles,
  Briefcase,
  PenTool,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";

const navItems = [
  { name: "Optimizer Studio", path: "/", icon: Sparkles, badge: "Main" },
  { name: "ATS Score Checker", path: "/ats-checker", icon: Award },
  { name: "Resume Builder", path: "/builder", icon: PenTool },
  { name: "My Resumes", path: "/resumes", icon: FileText },
  { name: "Job Matcher", path: "/job-matcher", icon: Briefcase },
  { name: "Analytics Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Settings", path: "/settings", icon: Settings },
];

export const Sidebar = () => {
  const { activeResume } = useResume();

  return (
    <aside className="w-64 bg-white dark:bg-[#111827] text-[#172554] dark:text-slate-200 flex flex-col h-screen sticky top-0 border-r border-[#E2E8F0] dark:border-[#1F2937] z-30 select-none shrink-0 shadow-[1px_0_4px_rgba(0,0,0,0.02)] transition-colors">
      {/* Brand Logo */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
          <Sparkles className="w-5 h-5 text-blue-100" />
        </div>
        <div>
          <span className="font-extrabold text-[#172554] dark:text-white text-base tracking-tight block">
            AI Resume
          </span>
          <span className="text-[10px] text-[#2563EB] dark:text-blue-400 font-bold uppercase tracking-wider block -mt-0.5">
            Optimizer & ATS
          </span>
        </div>
      </div>

      {/* Active Resume Pill Card */}
      {activeResume && (
        <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1F2937] bg-[#F5F8FF]/80 dark:bg-slate-900/50">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400 font-bold">
              Active Resume
            </span>
            <span className="text-[10px] font-semibold text-[#2563EB] dark:text-blue-400 uppercase bg-[#E8F0FF] dark:bg-blue-900/40 px-1.5 py-0.5 rounded">
              {activeResume.fileType || "DOC"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs text-[#172554] dark:text-white font-semibold truncate max-w-[140px]"
              title={activeResume.personalInfo?.fullName || activeResume.title}
            >
              {activeResume.personalInfo?.fullName || activeResume.title}
            </span>
            {activeResume.latestAtsScore !== null && (
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  activeResume.latestAtsScore >= 80
                    ? "bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 dark:bg-emerald-900/30 dark:text-emerald-300"
                    : activeResume.latestAtsScore >= 60
                    ? "bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 dark:bg-amber-900/30 dark:text-amber-300"
                    : "bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 dark:bg-rose-900/30 dark:text-rose-300"
                }`}
              >
                {activeResume.latestAtsScore} / 100
              </span>
            )}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? "bg-[#2563EB] text-white shadow-md shadow-blue-600/20"
                    : "text-[#64748B] dark:text-slate-400 hover:text-[#172554] dark:hover:text-white hover:bg-[#F5F8FF] dark:hover:bg-slate-800/60"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1F2937] text-xs text-[#64748B] dark:text-slate-400 bg-white dark:bg-[#111827]">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" />
            <p className="font-bold text-[#172554] dark:text-slate-300">AI Career Platform</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" title="System Online" />
        </div>
        <p className="text-[11px] text-[#64748B] dark:text-slate-500">Llama 3.3 &bull; NVIDIA NIM</p>
      </div>
    </aside>
  );
};
