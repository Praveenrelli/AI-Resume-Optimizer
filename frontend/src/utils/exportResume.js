import { exportPdfApi, getExportPdfUrl } from "../services/api";

export const generateResumeHtml = (resume) => {
  if (!resume) return "";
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

  const contactLine = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location || personalInfo.city,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
  ].filter(Boolean).join(" | ");

  return `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #172554; line-height: 1.45;">
      <div style="text-align: center; border-bottom: 2px solid #2563EB; padding-bottom: 12px; margin-bottom: 16px;">
        <h1 style="margin: 0; font-size: 22pt; font-weight: 800; color: #172554; letter-spacing: -0.02em; text-transform: uppercase;">
          ${(personalInfo.fullName || "Candidate Name").toUpperCase()}
        </h1>
        ${headline ? `<div style="font-size: 11pt; color: #2563EB; margin-top: 4px; font-weight: 600;">${headline}</div>` : ""}
        ${contactLine ? `<div style="font-size: 9.5pt; color: #64748B; margin-top: 6px;">${contactLine}</div>` : ""}
      </div>

      ${summary ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 6px; text-transform: uppercase;">
            Professional Summary
          </h2>
          <p style="font-size: 10pt; line-height: 1.45; margin: 0; color: #334155;">${summary}</p>
        </div>
      ` : ""}

      ${(technicalSkills.length > 0 || softSkills.length > 0) ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 6px; text-transform: uppercase;">
            Skills & Competencies
          </h2>
          ${technicalSkills.length > 0 ? `
            <div style="font-size: 10pt; margin-bottom: 4px; color: #334155;">
              <strong style="color: #172554;">Technical Skills:</strong> ${technicalSkills.join(" • ")}
            </div>
          ` : ""}
          ${softSkills.length > 0 ? `
            <div style="font-size: 10pt; color: #334155;">
              <strong style="color: #172554;">Soft Skills:</strong> ${softSkills.join(" • ")}
            </div>
          ` : ""}
        </div>
      ` : ""}

      ${experiences.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 8px; text-transform: uppercase;">
            Work Experience
          </h2>
          ${experiences.map((exp) => {
            const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" - ");
            const bullets = exp.bullets?.length ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);
            return `
              <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <strong style="font-size: 10.5pt; color: #0F172A;">${exp.jobTitle || "Role"}</strong>
                  <span style="font-size: 9.5pt; color: #64748B; font-style: italic;">${dates}</span>
                </div>
                <div style="font-size: 10pt; font-weight: 600; color: #2563EB; margin-bottom: 4px;">
                  ${exp.companyName || "Company"} ${exp.location ? `<span style="font-weight: normal; color: #64748B;">— ${exp.location}</span>` : ""}
                </div>
                ${bullets.length > 0 ? `
                  <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt; line-height: 1.4; color: #334155;">
                    ${bullets.map((b) => `<li style="margin-bottom: 3px;">${b}</li>`).join("")}
                  </ul>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      ` : ""}

      ${projects.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 8px; text-transform: uppercase;">
            Projects
          </h2>
          ${projects.map((proj) => {
            const bullets = proj.bullets?.length ? proj.bullets : (proj.details ? [proj.details] : []);
            return `
              <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <strong style="font-size: 10.5pt; color: #0F172A;">${proj.projectName || "Project"}</strong>
                  ${proj.startDate ? `<span style="font-size: 9.5pt; color: #64748B; font-style: italic;">${[proj.startDate, proj.endDate].filter(Boolean).join(" - ")}</span>` : ""}
                </div>
                ${proj.skills?.length ? `<div style="font-size: 9.5pt; color: #64748B; font-style: italic; margin-bottom: 3px;">Technologies: ${proj.skills.join(", ")}</div>` : ""}
                ${bullets.length > 0 ? `
                  <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt; line-height: 1.4; color: #334155;">
                    ${bullets.map((b) => `<li style="margin-bottom: 3px;">${b}</li>`).join("")}
                  </ul>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      ` : ""}

      ${education.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 8px; text-transform: uppercase;">
            Education
          </h2>
          ${education.map((edu) => `
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; font-size: 10pt; color: #334155;">
              <div>
                <strong style="color: #0F172A;">${[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}</strong> — ${edu.school || "University"}
              </div>
              <span style="font-size: 9.5pt; color: #64748B;">${[edu.startDate, edu.endDate].filter(Boolean).join(" - ")}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${certifications.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 6px; text-transform: uppercase;">
            Certifications
          </h2>
          <ul style="margin: 4px 0 0 0; padding-left: 20px; font-size: 10pt; color: #334155;">
            ${certifications.map((cert) => {
              const name = cert.certificationName || cert.name || "Certification";
              const issuer = cert.issuingOrganization || cert.issuer;
              return `<li style="margin-bottom: 3px;"><strong style="color: #0F172A;">${name}</strong>${issuer ? ` — ${issuer}` : ""}</li>`;
            }).join("")}
          </ul>
        </div>
      ` : ""}

      ${languages.length > 0 ? `
        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 11pt; font-weight: 700; color: #172554; border-bottom: 1px solid #CBD5E1; padding-bottom: 3px; margin-bottom: 6px; text-transform: uppercase;">
            Languages
          </h2>
          <div style="font-size: 10pt; color: #334155;">${languages.join(", ")}</div>
        </div>
      ` : ""}
    </div>
  `;
};

export const buildResumePdfHtml = (innerHtml) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page {
      size: A4;
      margin: 15mm 15mm 15mm 15mm;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #172554;
      background: #ffffff;
      margin: 0;
      padding: 0;
      line-height: 1.45;
      font-size: 10pt;
    }
    * {
      box-sizing: border-box;
    }
  </style>
</head>
<body>
  ${innerHtml}
</body>
</html>
`;

export async function downloadResumePdf(resume) {
  if (!resume) return;
  const fileName = `${(resume.personalInfo?.fullName || resume.title || "Resume").replace(/\s+/g, "_")}_Optimized.pdf`;
  try {
    const cleanHtml = generateResumeHtml(resume);
    const fullHtml = buildResumePdfHtml(cleanHtml);
    const response = await exportPdfApi(fullHtml, fileName);

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error("Direct PDF download via POST failed, attempting direct link:", err);
    if (resume._id) {
      window.open(getExportPdfUrl(resume._id), "_blank");
    } else {
      window.print();
    }
    return false;
  }
}
