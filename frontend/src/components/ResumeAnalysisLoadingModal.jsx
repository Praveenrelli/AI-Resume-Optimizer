import React, { useEffect, useState } from "react";

export const ResumeAnalysisLoadingModal = ({ open }) => {
  const steps = [
    "Extracting resume content",
    "Analyzing skills and experience",
    "Evaluating ATS compatibility",
    "Identifying strengths and gaps",
    "Generating recommendations",
    "Preparing final report",
  ];

  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!open) {
      setCurrentStep(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);

    return () => clearInterval(interval);
  }, [open]);

  if (!open) return null;

  const progressPercent = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" />

      {/* Modal Container */}
      <div className="relative w-full max-w-lg mx-auto overflow-hidden rounded-3xl bg-white dark:bg-[#111827] shadow-2xl border border-[#E2E8F0] dark:border-[#1F2937]">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="h-12 w-12 rounded-full border-4 border-white/30 border-t-white animate-spin" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">AI Resume Optimizer</h2>
              <p className="text-sm text-white/90">Analyzing and optimizing your resume...</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Current Task Box */}
          <div className="mb-5 rounded-2xl bg-[#F5F8FF] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 p-4">
            <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1">
              Current Task
            </p>

            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#2563EB] animate-pulse" />
              <span className="font-bold text-sm text-[#172554] dark:text-white">
                {steps[currentStep]}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs font-bold text-[#2563EB] dark:text-blue-400 mb-2">
              <span>Analysis Progress</span>
              <span>{progressPercent}%</span>
            </div>

            <div className="h-2.5 rounded-full bg-[#E8F0FF] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#2563EB] transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Steps Checklist */}
          <div className="space-y-3">
            {steps.map((step, index) => {
              const completed = index < currentStep;
              const active = index === currentStep;

              return (
                <div key={step} className="flex items-center gap-3 text-xs">
                  {completed ? (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16A34A] text-white font-bold text-[10px] shrink-0">
                      ✓
                    </div>
                  ) : active ? (
                    <div className="h-5 w-5 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin shrink-0" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-slate-200 dark:border-slate-700 shrink-0" />
                  )}

                  <span
                    className={`font-medium ${completed
                      ? "text-[#172554] dark:text-slate-200"
                      : active
                        ? "text-[#2563EB] dark:text-blue-400 font-bold"
                        : "text-slate-400 dark:text-slate-500"
                      }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-[#1F2937] text-center">
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
              Our AI is evaluating your resume against industry standards and ATS requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
