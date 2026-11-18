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

      {/* Modal matching Screenshots 3 & 4 */}
      <div className="relative w-full max-w-lg mx-auto overflow-hidden rounded-3xl bg-white shadow-2xl border border-gray-100">
        {/* Header Orange Banner */}
        <div className="bg-[#ea580c] p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="h-12 w-12 rounded-full border-4 border-white/30 border-t-white animate-spin" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">Kult AI Resume Analysis</h2>
              <p className="text-sm text-white/90">Processing your resume...</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Current Task Box */}
          <div className="mb-5 rounded-2xl bg-[#f5f3ff] border border-violet-100 p-4">
            <p className="text-xs font-semibold text-slate-500 mb-1">
              Current Task
            </p>

            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#ea580c] animate-pulse" />
              <span className="font-bold text-sm text-slate-800">
                {steps[currentStep]}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs font-bold text-[#ea580c] mb-2">
              <span>Analysis Progress</span>
              <span>{progressPercent}%</span>
            </div>

            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#ea580c] transition-all duration-500 rounded-full"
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
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white font-bold text-[10px] shrink-0">
                      ✓
                    </div>
                  ) : active ? (
                    <div className="h-5 w-5 rounded-full border-2 border-[#ea580c] border-t-transparent animate-spin shrink-0" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-slate-200 shrink-0" />
                  )}

                  <span
                    className={`font-medium ${
                      completed
                        ? "text-slate-800"
                        : active
                        ? "text-[#ea580c] font-bold"
                        : "text-slate-400"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Our AI is evaluating your resume against industry standards and ATS requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
