import React, { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Server,
  Cpu,
  ShieldCheck,
  RefreshCw,
  Sun,
  Moon,
  Check,
  Palette,
} from "lucide-react";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";

export const Settings = () => {
  const { theme, setTheme } = useTheme();
  const [serverStatus, setServerStatus] = useState("checking");
  const [latency, setLatency] = useState(null);

  const checkHealth = () => {
    setServerStatus("checking");
    const start = Date.now();
    axios
      .get("http://localhost:5001/api/health")
      .then((res) => {
        setLatency(Date.now() - start);
        if (res.data?.status === "ok") setServerStatus("online");
        else setServerStatus("offline");
      })
      .catch(() => {
        setLatency(null);
        setServerStatus("offline");
      });
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const pillars = [
    { name: "Technical Skills", weight: 15, category: "Core Competency" },
    { name: "Work Experience", weight: 15, category: "Core Competency" },
    { name: "Contact & Identity", weight: 10, category: "Header & Formatting" },
    { name: "Professional Summary", weight: 10, category: "Header & Formatting" },
    { name: "Education & Degrees", weight: 10, category: "Credentials" },
    { name: "Keywords & Industry Jargon", weight: 10, category: "Relevance" },
    { name: "Document Formatting", weight: 10, category: "Parsing Safety" },
    { name: "Quantifiable Metrics", weight: 10, category: "Impact" },
    { name: "Action Verbs & Readability", weight: 5, category: "Impact" },
    { name: "Job Alignment & Fit", weight: 5, category: "Relevance" },
  ];

  return (
    <div className="p-6 lg:p-8 w-full max-w-5xl mx-auto space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#1F2937]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900">
              System Configuration
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#172554] dark:text-white tracking-tight">System & AI Settings</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Customize application appearance, configure AI model endpoints, and view ATS rubric weighting.
          </p>
        </div>

        <button
          onClick={checkHealth}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#172554] dark:text-slate-200 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 hover:bg-[#F5F8FF] rounded-xl shadow-xs transition-all self-start sm:self-auto active:scale-[0.98]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${serverStatus === "checking" ? "animate-spin text-[#2563EB]" : ""}`} />
          <span>Ping API</span>
        </button>
      </div>

      {/* SECTION 1: APPEARANCE (Theme Selector) */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#2563EB]" />
            <span>Appearance & Theme Preference</span>
          </h2>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400">
            Current: <strong className="capitalize text-[#2563EB] dark:text-blue-400">{theme} Mode</strong>
          </span>
        </div>

        <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
          Select your preferred workspace aesthetic. The selection is automatically persisted across browser sessions.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Light Theme Card (Default) */}
          <div
            onClick={() => setTheme("light")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
              theme === "light"
                ? "border-[#2563EB] bg-[#E8F0FF]/40 ring-2 ring-[#2563EB]/20 shadow-xs"
                : "border-[#E2E8F0] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-200/60 shadow-2xs">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-[#172554] dark:text-white">Premium Light Blue</span>
                  <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[#2563EB] text-white">
                    Default
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                  Clean white cards, light-blue canvas, and royal blue accents
                </p>
              </div>
            </div>

            {theme === "light" && (
              <div className="w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          {/* Dark Theme Card */}
          <div
            onClick={() => setTheme("dark")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
              theme === "dark"
                ? "border-[#2563EB] bg-blue-950/40 ring-2 ring-blue-500/20 shadow-xs"
                : "border-[#E2E8F0] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-blue-400 flex items-center justify-center border border-slate-700 shadow-2xs">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-[#172554] dark:text-white block">Deep Dark Theme</span>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">
                  Low-light contrast with high-legibility dark navy surfaces
                </p>
              </div>
            </div>

            {theme === "dark" && (
              <div className="w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: BACKEND SERVER CONNECTIVITY */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
            <Server className="w-4 h-4 text-[#2563EB]" />
            <span>Backend Server Connectivity</span>
          </h2>
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                serverStatus === "online"
                  ? "bg-[#16A34A]"
                  : serverStatus === "checking"
                  ? "bg-[#D97706] animate-pulse"
                  : "bg-[#DC2626] animate-pulse"
              }`}
            />
            <span className="text-xs font-bold capitalize text-[#172554] dark:text-white">{serverStatus}</span>
            {latency !== null && (
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 bg-[#F5F8FF] dark:bg-slate-800 px-2 py-0.5 rounded-md font-mono border border-[#E2E8F0] dark:border-slate-700">
                {latency}ms
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F5F8FF] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700">
            <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium block mb-1">API Base URL</span>
            <span className="font-mono text-[#172554] dark:text-white font-semibold">http://localhost:5001/api</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F5F8FF] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700">
            <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium block mb-1">Health Endpoint</span>
            <span className="font-mono text-[#172554] dark:text-white font-semibold">/api/health (200 OK)</span>
          </div>
        </div>
      </div>

      {/* SECTION 3: AI ENGINE CONFIGURATION */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0F766E] dark:text-teal-400" />
            <span>AI Model & Inference Configuration</span>
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-[#0F766E] dark:text-teal-300 text-[10px] font-bold uppercase border border-teal-200 dark:border-teal-900">
            Dual Parser + Optimizer
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-900">
            <span className="font-bold text-[#172554] dark:text-white block mb-1">Active Pipeline Architecture</span>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Powered by NVIDIA Inference Microservices (NIM) utilizing <span className="font-semibold text-slate-800 dark:text-white">meta/llama-3.3-70b-instruct</span>. Uses zero-temperature parsing for factual candidate extraction and low-temperature rewriting for ATS-tailored enhancement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 bg-[#F5F8FF] dark:bg-slate-800/60 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium block mb-1">Inference Gateway</span>
              <span className="font-mono text-[#172554] dark:text-white font-semibold truncate block">
                integrate.api.nvidia.com
              </span>
            </div>
            <div className="p-3.5 bg-[#F5F8FF] dark:bg-slate-800/60 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium block mb-1">Primary LLM Model</span>
              <span className="font-mono text-[#172554] dark:text-white font-semibold truncate block">
                llama-3.3-70b-instruct
              </span>
            </div>
            <div className="p-3.5 bg-[#F5F8FF] dark:bg-slate-800/60 rounded-xl border border-[#E2E8F0] dark:border-slate-700">
              <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium block mb-1">Parsing Temperature</span>
              <span className="font-mono text-[#16A34A] font-bold block">
                0.0 (Deterministic)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: ATS RUBRIC STANDARDS */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E2E8F0] dark:border-[#1F2937] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-[#172554] dark:text-white text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            <span>ATS 10-Pillar Scoring Weight Distribution</span>
          </h2>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-semibold">Total: 100% Normalized</span>
        </div>

        <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
          The proprietary ATS score engine calculates overall compatibility by evaluating these 10 independent pillars against applicant tracking system standards:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {pillars.map((pillar, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-[#F5F8FF] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between"
            >
              <div>
                <span className="font-bold text-xs text-[#172554] dark:text-white block">{pillar.name}</span>
                <span className="text-[10px] text-[#64748B] dark:text-slate-400">{pillar.category}</span>
              </div>
              <span className="text-xs font-extrabold text-[#2563EB] dark:text-blue-400 bg-[#E8F0FF] dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-900 px-2.5 py-1 rounded-lg">
                {pillar.weight}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
