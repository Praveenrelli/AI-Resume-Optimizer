import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from "docx";
import puppeteer from "puppeteer";

// Professional HTML Generator for Resume PDF Export
export function generateResumeHtml(resumeData) {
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
  } = resumeData || {};

  const fullName = personalInfo.fullName || "Candidate Name";
  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location || personalInfo.city,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
  ].filter(Boolean);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${fullName} - Resume</title>
  <style>
    @page {
      size: A4;
      margin: 12mm 15mm 12mm 15mm;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #172554;
      background: #ffffff;
      margin: 0;
      padding: 0;
      line-height: 1.45;
      font-size: 10pt;
      -webkit-font-smoothing: antialiased;
    }
    .resume-header {
      text-align: center;
      margin-bottom: 14px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid #2563EB;
    }
    .resume-name {
      font-size: 20pt;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #172554;
      margin: 0 0 4px 0;
      text-transform: uppercase;
    }
    .resume-headline {
      font-size: 11pt;
      font-weight: 600;
      color: #2563EB;
      margin: 0 0 6px 0;
    }
    .resume-contacts {
      font-size: 9pt;
      color: #64748B;
    }
    .resume-section {
      margin-bottom: 14px;
    }
    .section-title {
      font-size: 10.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #172554;
      border-bottom: 1px solid #CBD5E1;
      padding-bottom: 3px;
      margin: 0 0 8px 0;
    }
    .exp-item, .proj-item, .edu-item {
      margin-bottom: 10px;
    }
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 10pt;
    }
    .item-title {
      font-weight: 700;
      color: #0F172A;
    }
    .item-subtitle {
      font-weight: 600;
      color: #2563EB;
      font-size: 9.5pt;
      margin-bottom: 2px;
    }
    .item-date {
      font-size: 9pt;
      color: #64748B;
      font-style: italic;
    }
    ul.bullets {
      margin: 4px 0 0 0;
      padding-left: 18px;
    }
    ul.bullets li {
      margin-bottom: 3px;
      color: #334155;
      font-size: 9.5pt;
      line-height: 1.4;
    }
    .skills-block {
      font-size: 9.5pt;
      line-height: 1.5;
      color: #334155;
    }
    .skills-label {
      font-weight: 700;
      color: #172554;
    }
  </style>
</head>
<body>
  <div class="resume-header">
    <h1 class="resume-name">${fullName}</h1>
    ${headline ? `<div class="resume-headline">${headline}</div>` : ""}
    ${contactParts.length ? `<div class="resume-contacts">${contactParts.join(" • ")}</div>` : ""}
  </div>

  ${summary ? `
    <div class="resume-section">
      <div class="section-title">Professional Summary</div>
      <p style="margin: 0; font-size: 9.5pt; color: #334155; line-height: 1.5;">${summary}</p>
    </div>
  ` : ""}

  ${(technicalSkills.length > 0 || softSkills.length > 0) ? `
    <div class="resume-section">
      <div class="section-title">Skills & Competencies</div>
      <div class="skills-block">
        ${technicalSkills.length > 0 ? `<div><span class="skills-label">Technical Skills:</span> ${technicalSkills.join(", ")}</div>` : ""}
        ${softSkills.length > 0 ? `<div style="margin-top: 3px;"><span class="skills-label">Soft Skills:</span> ${softSkills.join(", ")}</div>` : ""}
      </div>
    </div>
  ` : ""}

  ${experiences.length > 0 ? `
    <div class="resume-section">
      <div class="section-title">Work Experience</div>
      ${experiences.map((exp) => {
        const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" - ");
        const bullets = exp.bullets && exp.bullets.length > 0 ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);
        return `
          <div class="exp-item">
            <div class="item-header">
              <span class="item-title">${exp.jobTitle || "Role"}</span>
              <span class="item-date">${dates}</span>
            </div>
            <div class="item-subtitle">
              ${exp.companyName || "Company"}${exp.location ? ` — ${exp.location}` : ""}
            </div>
            ${bullets.length > 0 ? `
              <ul class="bullets">
                ${bullets.map(b => `<li>${b}</li>`).join("")}
              </ul>
            ` : ""}
          </div>
        `;
      }).join("")}
    </div>
  ` : ""}

  ${projects.length > 0 ? `
    <div class="resume-section">
      <div class="section-title">Projects</div>
      ${projects.map((proj) => {
        const dates = [proj.startDate, proj.endDate].filter(Boolean).join(" - ");
        const bullets = proj.bullets && proj.bullets.length > 0 ? proj.bullets : (proj.details ? [proj.details] : []);
        return `
          <div class="proj-item">
            <div class="item-header">
              <span class="item-title">${proj.projectName || "Project"}</span>
              ${dates ? `<span class="item-date">${dates}</span>` : ""}
            </div>
            ${proj.skills && proj.skills.length ? `<div style="font-size: 9pt; color: #64748B; font-style: italic; margin-bottom: 2px;">Technologies: ${proj.skills.join(", ")}</div>` : ""}
            ${bullets.length > 0 ? `
              <ul class="bullets">
                ${bullets.map(b => `<li>${b}</li>`).join("")}
              </ul>
            ` : ""}
          </div>
        `;
      }).join("")}
    </div>
  ` : ""}

  ${education.length > 0 ? `
    <div class="resume-section">
      <div class="section-title">Education</div>
      ${education.map((edu) => {
        const dates = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
        return `
          <div class="edu-item">
            <div class="item-header">
              <span class="item-title">${[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ")}</span>
              ${dates ? `<span class="item-date">${dates}</span>` : ""}
            </div>
            <div class="item-subtitle">${edu.school || "University"}</div>
          </div>
        `;
      }).join("")}
    </div>
  ` : ""}

  ${certifications.length > 0 ? `
    <div class="resume-section">
      <div class="section-title">Certifications</div>
      <ul class="bullets">
        ${certifications.map((cert) => {
          const name = cert.certificationName || cert.name || "Certification";
          const issuer = cert.issuingOrganization || cert.issuer;
          const certDetails = [issuer, cert.issueDate].filter(Boolean).join(" • ");
          return `<li><strong>${name}</strong>${certDetails ? ` — ${certDetails}` : ""}</li>`;
        }).join("")}
      </ul>
    </div>
  ` : ""}

  ${languages.length > 0 ? `
    <div class="resume-section">
      <div class="section-title">Languages</div>
      <div style="font-size: 9.5pt; color: #334155;">${languages.join(", ")}</div>
    </div>
  ` : ""}
</body>
</html>
  `;
}

// High-fidelity Puppeteer PDF Generation (Matching Commit 0a851a5)
export async function generatePdfFromHtml({ html }) {
  let browser;
  let page;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-first-run",
        "--no-zygote",
      ],
    });

    page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 25000 });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0px", bottom: "0px", left: "0px", right: "0px" },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    if (page) await page.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}

// Generate PDF directly from Resume Document
export async function generatePdfFromResume(resumeData) {
  const html = generateResumeHtml(resumeData);
  return await generatePdfFromHtml({ html });
}

// High-fidelity DOCX Generation (Matching Commit 0a851a5 defaultTemplate.js)
export async function generateResumeDocx(resumeData, config = {}) {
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
  } = resumeData;

  const fontFamily = config.fontFamily || "Arial";
  const nameColor = config.nameColor || "000000";
  const sectionColor = config.sectionTitleColor || "000000";
  const bodyColor = config.bodyColor || "333333";

  const children = [];

  // Header: Candidate Name
  const fullName = personalInfo.fullName || "Candidate Name";
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: fullName.toUpperCase(),
          bold: true,
          size: 36, // 18pt
          font: fontFamily,
          color: nameColor,
        }),
      ],
    })
  );

  // Professional Title / Headline
  if (headline) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 20, after: 60 },
        children: [
          new TextRun({
            text: headline,
            bold: false,
            size: 22, // 11pt
            font: fontFamily,
            color: "555555",
          }),
        ],
      })
    );
  }

  // Contact Info Line
  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
    personalInfo.location || personalInfo.city,
  ].filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 200 },
        children: [
          new TextRun({
            text: contactParts.join(" | "),
            size: 19, // 9.5pt
            font: fontFamily,
            color: "444444",
          }),
        ],
        border: {
          bottom: { color: "000000", space: 10, style: BorderStyle.SINGLE, size: 8 },
        },
      })
    );
  }

  // Section Header Helper
  function addSectionHeader(title) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 80, line: 280 },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: 22,
            font: fontFamily,
            color: sectionColor,
          }),
        ],
        border: {
          bottom: { color: "000000", space: 4, style: BorderStyle.SINGLE, size: 6 },
        },
      })
    );
  }

  // PROFESSIONAL SUMMARY
  if (summary) {
    addSectionHeader("Professional Summary");
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 120, line: 280 },
        children: [
          new TextRun({
            text: summary,
            size: 20,
            font: fontFamily,
            color: bodyColor,
          }),
        ],
      })
    );
  }

  // SKILLS
  if (technicalSkills.length > 0 || softSkills.length > 0) {
    addSectionHeader("Skills & Competencies");

    if (technicalSkills.length > 0) {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 60, line: 280 },
          children: [
            new TextRun({ text: "Technical Skills: ", bold: true, size: 20, font: fontFamily, color: "000000" }),
            new TextRun({ text: technicalSkills.join(", "), size: 20, font: fontFamily, color: bodyColor }),
          ],
        })
      );
    }

    if (softSkills.length > 0) {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 100, line: 280 },
          children: [
            new TextRun({ text: "Soft Skills: ", bold: true, size: 20, font: fontFamily, color: "000000" }),
            new TextRun({ text: softSkills.join(", "), size: 20, font: fontFamily, color: bodyColor }),
          ],
        })
      );
    }
  }

  // WORK EXPERIENCE
  if (experiences.length > 0) {
    addSectionHeader("Work Experience");

    experiences.forEach((exp) => {
      const dates = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" - ");

      children.push(
        new Paragraph({
          spacing: { before: 100, after: 40, line: 280 },
          children: [
            new TextRun({ text: exp.jobTitle || "Role", bold: true, size: 20, font: fontFamily, color: "000000" }),
            new TextRun({ text: ` — ${exp.companyName || "Company"}`, bold: true, size: 20, font: fontFamily, color: bodyColor }),
            new TextRun({ text: dates ? `  (${dates})` : "", italics: true, size: 19, font: fontFamily, color: "555555" }),
          ],
        })
      );

      const bullets = exp.bullets && exp.bullets.length > 0 ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []);
      bullets.forEach((bullet) => {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            style: "BulletStyle",
            spacing: { after: 50, line: 280 },
            children: [
              new TextRun({
                text: bullet,
                size: 20,
                font: fontFamily,
                color: bodyColor,
              }),
            ],
          })
        );
      });
    });
  }

  // PROJECTS
  if (projects.length > 0) {
    addSectionHeader("Projects");

    projects.forEach((proj) => {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40, line: 280 },
          children: [
            new TextRun({ text: proj.projectName || "Project", bold: true, size: 20, font: fontFamily, color: "000000" }),
            new TextRun({
              text: proj.skills?.length ? ` [${proj.skills.join(", ")}]` : "",
              italics: true,
              size: 19,
              font: fontFamily,
              color: "555555",
            }),
          ],
        })
      );

      const bullets = proj.bullets?.length ? proj.bullets : (proj.details ? [proj.details] : []);
      bullets.forEach((bullet) => {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            style: "BulletStyle",
            spacing: { after: 50, line: 280 },
            children: [
              new TextRun({
                text: bullet,
                size: 20,
                font: fontFamily,
                color: bodyColor,
              }),
            ],
          })
        );
      });
    });
  }

  // EDUCATION
  if (education.length > 0) {
    addSectionHeader("Education");

    education.forEach((edu) => {
      const dates = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
      children.push(
        new Paragraph({
          spacing: { before: 60, after: 40, line: 280 },
          children: [
            new TextRun({
              text: [edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in "),
              bold: true,
              size: 20,
              font: fontFamily,
              color: "000000",
            }),
            new TextRun({ text: ` — ${edu.school || "University"}`, size: 20, font: fontFamily, color: bodyColor }),
            new TextRun({ text: dates ? `  (${dates})` : "", italics: true, size: 19, font: fontFamily, color: "555555" }),
          ],
        })
      );
    });
  }

  // CERTIFICATIONS
  if (certifications.length > 0) {
    addSectionHeader("Certifications");

    certifications.forEach((cert) => {
      const certName = cert.certificationName || cert.name || "Certification";
      const issuer = cert.issuingOrganization || cert.issuer;
      const certDetails = [issuer, cert.issueDate].filter(Boolean).join(" | ");
      const fullText = certDetails ? `${certName} (${certDetails})` : certName;

      children.push(
        new Paragraph({
          bullet: { level: 0 },
          style: "BulletStyle",
          spacing: { after: 50, line: 280 },
          children: [
            new TextRun({
              text: fullText,
              size: 20,
              font: fontFamily,
              color: bodyColor,
            }),
          ],
        })
      );
    });
  }

  // LANGUAGES
  if (languages.length > 0) {
    addSectionHeader("Languages");
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 120, line: 280 },
        children: [
          new TextRun({
            text: languages.join(", "),
            size: 20,
            font: fontFamily,
            color: bodyColor,
          }),
        ],
      })
    );
  }

  // Document Construction with exact 0.5 inch (720 dxa) margins
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: fontFamily, size: 20, color: bodyColor },
          paragraph: { spacing: { line: 280, lineRule: "auto" } },
        },
      },
      paragraphStyles: [
        {
          id: "BulletStyle",
          name: "Bullet Style",
          run: { font: fontFamily, size: 20, color: bodyColor },
          paragraph: { spacing: { after: 50, line: 280 } },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,    // 0.5 inch
              bottom: 720, // 0.5 inch
              left: 720,   // 0.5 inch
              right: 720,  // 0.5 inch
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
