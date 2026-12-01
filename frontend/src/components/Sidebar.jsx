import React from "react";
import { NavLink } from "react-router-dom";
import {
  FileText,
  Award,
  Sparkles,
  PenTool,
  Settings,
} from "lucide-react";
import { useResume } from "../context/ResumeContext";

const navItems = [
  { name: "Resume Optimizer", path: "/", icon: Sparkles },
  { name: "ATS Score Checker", path: "/ats-checker", icon: Award },
  { name: "Resume Builder", path: "/builder", icon: PenTool },
  { name: "My Resumes", path: "/resumes", icon: FileText },
  { name: "Settings", path: "/settings", icon: Settings },
];

export const Sidebar = () => {
  const { activeResume } = useResume();

  return (
    <aside className="w-60 bg-[#111827] text-slate-200 flex flex-col h-screen sticky top-0 z-30 select-none shrink-0 shadow-lg border-r border-slate-800/80 transition-colors">
      {/* Brand Logo */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800 bg-[#0B0F19]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center text-white shadow-sm shadow-blue-600/30">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <span className="font-extrabold text-white text-sm tracking-tight block">
            AI RESUME
          </span>
          <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block -mt-0.5">
            Resume Optimizer
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#2563EB] text-white shadow-md shadow-blue-900/40"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Active Candidate Status Footer */}
      {activeResume && (
        <div className="p-4 border-t border-slate-800 bg-[#0B0F19]/80">
          <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
            Current Resume
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white truncate max-w-[120px]">
              {activeResume.personalInfo?.fullName || activeResume.title}
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
              {activeResume.latestAtsScore || 78}%
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};
