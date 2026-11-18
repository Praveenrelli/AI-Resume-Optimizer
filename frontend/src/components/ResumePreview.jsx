import React, { useState } from "react";
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Printer, Download, Loader2 } from "lucide-react";
import { getExportDocxUrl } from "../services/api";
import { downloadResumePdf } from "../utils/exportResume";

export const ResumePreview = ({ resume, isPrintView = false }) => {
  const [downloading, setDownloading] = useState(false);

  if (!resume) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
        No resume data selected for preview.
      </div>
    );
  }

  const handlePdfDownload = async () => {
    setDownloading(true);
    await downloadResumePdf(resume);
    setDownloading(false);
  };

  const {
    personalInfo = {},
    headline = "",
    summary = "",
    technicalSkills = [],
    softSkills = [],
    experiences = [],
    education = [],
    projects = [],
    certifications = [],
    languages = [],
  } = resume;

  return (
    <div className="flex flex-col items-center">
      {/* Action Bar */}
      {!isPrintView && (
        <div className="w-full max-w-[210mm] mb-4 flex items-center justify-end gap-2 no-print">
          {resume._id && (
            <>
              <button
                onClick={handlePdfDownload}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] bg-[#E8F0FF] hover:bg-blue-100 border border-blue-200 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{downloading ? "Downloading..." : "Download PDF"}</span>
              </button>
              <a
                href={getExportDocxUrl(resume._id)}
                download
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Word</span>
              </a>
            </>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      )}

      {/* A4 Resume Sheet */}
      <div className="resume-paper w-full max-w-[210mm] min-h-[297mm] bg-white text-slate-800 p-10 md:p-14 shadow-lg border border-slate-200 font-sans leading-relaxed text-sm">
        {/* HEADER */}
        <header className="border-b-2 border-slate-900 pb-5 mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {personalInfo.fullName || "Your Full Name"}
          </h1>
          {headline && <p className="text-sm font-medium text-slate-600 mt-1">{headline}</p>}

          <div className="mt-3 flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            {personalInfo.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                {personalInfo.email}
              </span>
            )}
            {personalInfo.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                {personalInfo.phone}
              </span>
            )}
            {(personalInfo.location || personalInfo.city) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {personalInfo.location || personalInfo.city}
              </span>
            )}
            {personalInfo.linkedin && (
              <span className="inline-flex items-center gap-1">
                <Linkedin className="w-3 h-3 text-slate-400" />
                {personalInfo.linkedin}
              </span>
            )}
            {personalInfo.github && (
              <span className="inline-flex items-center gap-1">
                <Github className="w-3 h-3 text-slate-400" />
                {personalInfo.github}
              </span>
            )}
          </div>
        </header>

        {/* PROFESSIONAL SUMMARY */}
        {summary && (
          <section className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-2">
              Professional Summary
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">{summary}</p>
          </section>
        )}

        {/* SKILLS */}
        {(technicalSkills.length > 0 || softSkills.length > 0) && (
          <section className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-2">
              Skills & Expertise
            </h2>
            {technicalSkills.length > 0 && (
              <div className="mb-2">
                <span className="text-xs font-semibold text-slate-800">Technical: </span>
                <span className="text-xs text-slate-600">{technicalSkills.join(" • ")}</span>
              </div>
            )}
            {softSkills.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-slate-800">Soft Skills: </span>
                <span className="text-xs text-slate-600">{softSkills.join(" • ")}</span>
              </div>
            )}
          </section>
        )}

        {/* WORK EXPERIENCE */}
        {experiences.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {experiences.map((exp, i) => {
                const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" — ");
                const bullets = exp.bullets?.length ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);

                return (
                  <div key={i}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">
                        {exp.jobTitle}{" "}
                        <span className="font-normal text-slate-600">@ {exp.companyName}</span>
                      </h3>
                      <span className="text-[11px] text-slate-500 font-medium">{dates}</span>
                    </div>
                    {exp.location && <p className="text-[10px] text-slate-400 italic mb-1">{exp.location}</p>}

                    <ul className="list-disc ml-4 space-y-1 mt-1 text-xs text-slate-700 leading-normal">
                      {bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PROJECTS */}
        {projects.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-3">
              Projects
            </h2>
            <div className="space-y-3">
              {projects.map((proj, i) => {
                const bullets = proj.bullets?.length ? proj.bullets : (proj.details ? [proj.details] : []);
                return (
                  <div key={i}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">
                        {proj.projectName}
                        {proj.skills?.length > 0 && (
                          <span className="text-[10px] font-normal text-slate-500 ml-2">
                            ({proj.skills.join(", ")})
                          </span>
                        )}
                      </h3>
                      {proj.startDate && (
                        <span className="text-[11px] text-slate-500">
                          {[proj.startDate, proj.endDate].filter(Boolean).join(" — ")}
                        </span>
                      )}
                    </div>
                    <ul className="list-disc ml-4 space-y-1 mt-1 text-xs text-slate-700 leading-normal">
                      {bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* EDUCATION */}
        {education.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-3">
              Education
            </h2>
            <div className="space-y-2">
              {education.map((edu, i) => (
                <div key={i} className="flex justify-between items-baseline">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}
                    </h3>
                    <p className="text-[11px] text-slate-600">{edu.school}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(" — ")}
                    </span>
                    {edu.grade && <span className="text-[10px] text-indigo-600 font-semibold">{edu.grade}</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}
        {certifications.length > 0 && (
          <section className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-l-4 border-[#2563EB] pl-2.5 mb-2">
              Certifications
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {certifications.map((cert, i) => (
                <div key={i} className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">{cert.certificationName}</span>
                  {cert.issuingOrganization && (
                    <span className="text-slate-500"> — {cert.issuingOrganization}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
