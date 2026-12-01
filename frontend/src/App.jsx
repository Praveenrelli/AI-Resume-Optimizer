import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ResumeProvider } from "./context/ResumeContext";
import { Sidebar } from "./components/Sidebar";
import { Navbar } from "./components/Navbar";
import { UploadModal } from "./components/UploadModal";

// Pages
import { AiResumeOptimizer } from "./pages/AiResumeOptimizer";
import { UnifiedOptimizerStudio } from "./pages/UnifiedOptimizerStudio";
import { Dashboard } from "./pages/Dashboard";
import { MyResumes } from "./pages/MyResumes";
import { ResumeAnalyzer } from "./pages/ResumeAnalyzer";
import { AtsScoreChecker } from "./pages/AtsScoreChecker";
import { JobMatcher } from "./pages/JobMatcher";
import { ResumeBuilder } from "./pages/ResumeBuilder";
import { Settings } from "./pages/Settings";

function AppContent() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isOptimizerView = location.pathname === "/" || location.pathname === "/optimizer";

  const handleUploadSuccess = () => {
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-[#F5F8FF] dark:bg-[#0B0F19] text-[#172554] dark:text-slate-100 transition-colors">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {!isOptimizerView && <Navbar onOpenUpload={() => setIsUploadOpen(true)} />}

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<AiResumeOptimizer />} />
            <Route path="/optimizer" element={<AiResumeOptimizer />} />
            <Route path="/studio" element={<UnifiedOptimizerStudio />} />
            <Route path="/dashboard" element={<Dashboard onOpenUpload={() => setIsUploadOpen(true)} />} />
            <Route path="/resumes" element={<MyResumes onOpenUpload={() => setIsUploadOpen(true)} />} />
            <Route path="/analyzer" element={<ResumeAnalyzer />} />
            <Route path="/ats-checker" element={<AtsScoreChecker />} />
            <Route path="/job-matcher" element={<JobMatcher />} />
            <Route path="/builder" element={<ResumeBuilder />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>

      {/* Global Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ResumeProvider>
          <AppContent />
        </ResumeProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
