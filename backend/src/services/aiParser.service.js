import { callAIJson } from "../config/ai.js";

const resumeParserPrompt = `You are a Senior ATS Resume Parser and Extraction Specialist.
Analyze the provided resume text and extract candidate information into strictly valid JSON matching the schema below.

CRITICAL PARSING RULES:
1. FACTUAL ACCURACY: Copy candidate information verbatim. NEVER invent, infer, hallucinate, or fabricate any experience, job title, company, dates, skills, or degrees.
2. PROFESSIONAL SUMMARY: Only extract a summary if the resume contains an explicit "Summary", "Professional Summary", "Profile", or "Objective" section. Copy it VERBATIM. If absent, set to null. NEVER write a summary yourself.
3. WORK EXPERIENCE:
   - For every job role, extract companyName, jobTitle, location, startDate, endDate, and keyResponsibilities.
   - Extract the entire job description and responsibilities verbatim without shortening or truncating.
   - Also split the keyResponsibilities into an array of distinct bullet strings under "bullets".
   - Dates should be formatted as YYYY-MM or YYYY-MM-DD. If a date is "Present", "Current", or "Ongoing", set endDate to null and "current" to true.
4. SKILLS:
   - Extract technicalSkills (programming languages, frameworks, cloud, databases, tools, libraries).
   - Extract softSkills (communication, leadership, agile, etc.).
   - Remove duplicate skills. Normalize casing (e.g., "React.js", "Docker", "Node.js").
5. EDUCATION:
   - Extract degree, school/institution, fieldOfStudy, startDate, endDate, and grade/GPA if present.
6. PROJECTS & CERTIFICATIONS:
   - Extract project title, details, bullets, and technologies used.
   - Extract certification name, issuer, and date.
7. CONTACT DETAILS:
   - Extract fullName, firstName, lastName, email, phone (digits only), location, city, state, country, linkedin, github, portfolio.

OUTPUT FORMAT: Return ONLY valid JSON matching this schema:
{
  "personalInfo": {
    "fullName": "John Doe",
    "firstName": "John",
    "middleName": "",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "location": "San Francisco, CA, USA",
    "city": "San Francisco",
    "state": "CA",
    "country": "USA",
    "zip": "",
    "linkedin": "linkedin.com/in/johndoe",
    "github": "github.com/johndoe",
    "portfolio": ""
  },
  "headline": "Senior Full Stack Engineer",
  "summary": "Full stack engineer with 7+ years of experience...",
  "technicalSkills": ["JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker"],
  "softSkills": ["Problem Solving", "Cross-functional Collaboration", "Agile Leadership"],
  "experiences": [
    {
      "jobTitle": "Lead Software Engineer",
      "companyName": "Tech Corp",
      "location": "San Francisco, CA",
      "startDate": "2021-03",
      "endDate": null,
      "current": true,
      "keyResponsibilities": "Architected microservices infrastructure...",
      "bullets": [
        "Architected microservices infrastructure using Node.js and AWS, handling 20M+ daily API requests.",
        "Led a team of 6 engineers to deliver core payment gateway integration."
      ],
      "achievements": [
        "Reduced p99 API latency by 45% through Redis caching."
      ]
    }
  ],
  "education": [
    {
      "degree": "Bachelor of Science",
      "fieldOfStudy": "Computer Science",
      "school": "University of California, Berkeley",
      "startDate": "2015-08",
      "endDate": "2019-05",
      "grade": "3.8 GPA"
    }
  ],
  "projects": [],
  "certifications": [],
  "languages": ["English"]
}`;

/**
 * Robust Deterministic Resume Parser (Regex & NLP Section Extraction)
 * Guarantees that ALL sections (Objective/Summary, Skills, Experience/Internships,
 * Projects, Education, Certifications, Languages, Strengths) are cleanly extracted
 * even if the external LLM key is absent or throws an error.
 */
export function parseResumeHeuristic(rawText = "") {
  const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // 1. Section Boundary Splitter
  const sectionHeaders = [
    { key: "summary", regex: /^(?:CAREER\s+OBJECTIVE|PROFESSIONAL\s+SUMMARY|EXECUTIVE\s+SUMMARY|SUMMARY|PROFILE|OBJECTIVE|ABOUT\s+ME)\b/i },
    { key: "skills", regex: /^(?:TECHNICAL\s+SKILLS|SKILLS\s*&?\s*EXPERTISE|CORE\s+COMPETENCIES|TECH\s+STACK|SKILLS|TECHNOLOGIES)\b/i },
    { key: "experience", regex: /^(?:WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|EMPLOYMENT\s+HISTORY|INTERNSHIPS?|INDUSTRIAL\s+TRAINING)\b/i },
    { key: "education", regex: /^(?:EDUCATIONAL\s+QUALIFICATIONS?|EDUCATION|ACADEMIC\s+BACKGROUND|DEGREES)\b/i },
    { key: "projects", regex: /^(?:ACADEMIC\s+PROJECTS|PERSONAL\s+PROJECTS|KEY\s+PROJECTS|PROJECTS)\b/i },
    { key: "certifications", regex: /^(?:CERTIFICATIONS?|CERTIFICATES|LICENSES|ACHIEVEMENTS?\s*&?\s*CERTIFICATIONS?)\b/i },
    { key: "languages", regex: /^(?:LANGUAGES\s+KNOWN|LANGUAGES)\b/i },
    { key: "softSkills", regex: /^(?:STRENGTHS|KEY\s+STRENGTHS|PERSONAL\s+STRENGTHS|SOFT\s+SKILLS)\b/i },
    { key: "ignore", regex: /^(?:DECLARATION|REFERENCES|PERSONAL\s+DETAILS|HOBBIES)\b/i },
  ];

  const matchSectionHeader = (line) => {
    const normalized = line.replace(/^[^A-Za-z0-9]+/, "").replace(/[:\-–—]+$/, "").trim();
    if (!normalized || normalized.length > 45) return null;
    for (const h of sectionHeaders) {
      if (h.regex.test(normalized)) return h.key;
    }
    return null;
  };

  const sections = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    languages: [],
    softSkills: [],
  };

  let currentSection = "header";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const matchedHeader = matchSectionHeader(line);

    if (matchedHeader) {
      currentSection = matchedHeader;
      continue;
    }

    if (currentSection !== "ignore" && sections[currentSection]) {
      sections[currentSection].push(line);
    }
  }

  // 2. Contact Information (prefer header block for location so skill lists never match)
  const headerText = sections.header.join("\n");
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  const email = emailMatch ? emailMatch[0] : "";

  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : "";

  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i);
  const linkedin = linkedinMatch ? linkedinMatch[0] : "";

  const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i);
  const github = githubMatch ? githubMatch[0] : "";

  const locIgnore = /^(?:GitHub|Git|VS|HTML|CSS|JS|SQL|AWS|AI|ML|UI|UX)$/i;
  const locMatch = headerText.match(/\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?,\s*[A-Z]{2}(?:\s+\d{5})?)\b/);
  let location = "";
  if (locMatch) {
    const parts = locMatch[1].split(",").map((p) => p.trim());
    if (!locIgnore.test(parts[0]) && !locIgnore.test(parts[1])) {
      location = locMatch[1].trim();
    }
  }

  // 3. Full Name & Headline
  let fullName = "Candidate";
  let headline = "";

  const isContactLine = (l) =>
    /@|http|linkedin\.com|github\.com|\d{7,}/i.test(l) || /^[^A-Za-z]+/.test(l);

  if (sections.header.length > 0) {
    const firstLine = sections.header[0];
    if (!/@|http/i.test(firstLine) && firstLine.length < 60) {
      fullName = firstLine.replace(/[|•].*$/, "").trim();
    }
  }

  if (sections.header.length > 1) {
    const secondLine = sections.header[1];
    if (!isContactLine(secondLine) && secondLine.length < 70) {
      headline = secondLine.replace(/[|•].*$/, "").trim();
    }
  }

  // 4. Parse Summary / Career Objective
  let summary = sections.summary.join(" ").trim();
  summary = summary.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "").trim();

  if (!headline && summary) {
    const roleMatch = summary.match(/seeking\s+(?:an?\s+)?(?:entry-level\s+)?([A-Za-z0-9 /\-+#.]{3,50}?)\s+role\b/i);
    if (roleMatch) {
      headline = roleMatch[1].trim();
    }
  }

  // 5. Parse Skills & Strengths
  const technicalSkills = [];
  const softSkills = [];

  if (sections.skills.length > 0) {
    const tokens = sections.skills
      .join("\n")
      .replace(/^(?:Languages|Frameworks|Databases|Tools|Cloud|Libraries|Technologies):\s*/gim, "")
      .split(/[,•|;\n]+/)
      .map((s) => s.replace(/^[-*–]\s*/, "").trim())
      .filter((s) => s.length > 0 && s.length < 40 && !/^(?:Languages|Frameworks|Databases|Tools|Cloud):$/i.test(s));

    const softKeywords = ["communication", "teamwork", "leadership", "agile", "scrum", "problem solving", "adaptability", "critical thinking", "time management"];

    tokens.forEach((token) => {
      if (softKeywords.some((sk) => token.toLowerCase().includes(sk))) {
        if (!softSkills.some((s) => s.toLowerCase() === token.toLowerCase())) softSkills.push(token);
      } else if (!technicalSkills.some((ts) => ts.toLowerCase() === token.toLowerCase())) {
        technicalSkills.push(token);
      }
    });
  }

  if (sections.softSkills.length > 0) {
    sections.softSkills
      .join("\n")
      .split(/[,•|;\n]+/)
      .map((s) => s.replace(/^[-*–]\s*/, "").trim())
      .filter((s) => s.length > 1 && s.length < 45)
      .forEach((s) => {
        if (!softSkills.some((existing) => existing.toLowerCase() === s.toLowerCase())) {
          softSkills.push(s);
        }
      });
  }

  // If technicalSkills was empty, try extracting known technologies from the text
  if (technicalSkills.length === 0) {
    const commonTech = [
      "JavaScript", "TypeScript", "React", "Node.js", "Express", "Python", "Java",
      "SQL", "PostgreSQL", "MongoDB", "AWS", "Docker", "Kubernetes", "Git", "REST APIs",
      "GraphQL", "HTML", "CSS", "Tailwind CSS", "Next.js", "Redux", "CI/CD", "Linux"
    ];
    commonTech.forEach((tech) => {
      const regex = new RegExp(`\\b${tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      if (regex.test(text)) {
        technicalSkills.push(tech);
      }
    });
  }

  // 6. Parse Work Experience & Internships
  const experiences = [];
  if (sections.experience.length > 0) {
    const expLines = sections.experience;
    let currentExp = null;

    const isDateLine = (l) =>
      /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\s*[-–—]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}|Present|Current|Ongoing)/i.test(l);

    const isRoleCompanyLine = (l) => {
      const cleaned = l.replace(/^[-•*–]\s*/, "").trim();
      if (cleaned.length > 95) return false;
      const hasRoleKeyword = /\b(Intern|Engineer|Developer|Analyst|Trainee|Designer|Manager|Lead|Architect|Consultant|Specialist|Director|Coordinator)\b/i.test(cleaned);
      const hasSeparator = /[–—]/.test(cleaned) || /\s-\s/.test(cleaned) || /\s+at\s+/i.test(cleaned);
      if (!hasSeparator) return false;
      // If we are already inside a job entry, only split on bullet/dash lines that look like a role/company header
      if (currentExp) {
        return hasRoleKeyword && !/^(Built|Developed|Implemented|Designed|Created|Architected|Engineered|Led|Managed|Optimized|Reduced|Improved|Worked|Assisted)\b/i.test(cleaned);
      }
      return true;
    };

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      const cleanedLine = line.replace(/^[-•*–]\s*/, "").trim();

      if (line.includes("|") || isDateLine(expLines[i + 1] || "")) {
        if (currentExp && (currentExp.jobTitle || currentExp.companyName)) {
          experiences.push(currentExp);
        }

        const parts = cleanedLine.split("|").map((p) => p.trim());
        let jobTitle = parts[0] || "Role";
        let companyName = parts[1] || "";
        const expLocation = parts[2] || "";

        if (!companyName && /\s+at\s+/i.test(parts[0])) {
          const atSplit = parts[0].split(/\s+at\s+/i);
          jobTitle = atSplit[0].trim();
          companyName = atSplit[1].trim();
        }

        currentExp = {
          jobTitle,
          companyName,
          location: expLocation || location,
          startDate: null,
          endDate: null,
          current: false,
          keyResponsibilities: "",
          bullets: [],
        };
        continue;
      }

      if (isDateLine(line) && currentExp) {
        const dates = line.split(/[-–—]/).map((d) => d.trim());
        currentExp.startDate = dates[0] || null;
        currentExp.current = /Present|Current|Ongoing/i.test(dates[1] || "");
        currentExp.endDate = currentExp.current ? null : dates[1] || null;
        continue;
      }

      if (isRoleCompanyLine(line)) {
        if (currentExp && (currentExp.jobTitle || currentExp.companyName)) {
          experiences.push(currentExp);
        }
        const splitMatch = cleanedLine.split(/\s*[–—]\s*|\s+-\s+|\s+at\s+/i);
        currentExp = {
          jobTitle: splitMatch[0]?.trim() || cleanedLine,
          companyName: splitMatch.slice(1).join(" - ").trim(),
          location: "",
          startDate: null,
          endDate: null,
          current: false,
          keyResponsibilities: "",
          bullets: [],
        };
        continue;
      }

      if (currentExp && cleanedLine.length > 5) {
        currentExp.bullets.push(cleanedLine);
      }
    }

    if (currentExp && (currentExp.jobTitle || currentExp.companyName)) {
      experiences.push(currentExp);
    }
  }

  // 7. Parse Projects
  const projects = [];
  if (sections.projects.length > 0) {
    let currentProj = null;
    const isBullet = (l) => /^[•*\-–]\s+/.test(l);

    for (const line of sections.projects) {
      if (!isBullet(line)) {
        if (currentProj && currentProj.projectName) {
          projects.push(currentProj);
        }
        const [rawName, rawDate] = line.split("|").map((p) => p.trim());
        currentProj = {
          projectName: rawName,
          startDate: null,
          endDate: rawDate || null,
          details: "",
          bullets: [],
          skills: [],
        };
      } else {
        const cleanBullet = line.replace(/^[•*\-–]\s+/, "").trim();
        if (!currentProj) {
          currentProj = {
            projectName: "Project",
            startDate: null,
            endDate: null,
            details: "",
            bullets: [],
            skills: [],
          };
        }
        if (cleanBullet) {
          currentProj.bullets.push(cleanBullet);
        }
      }
    }

    if (currentProj && currentProj.projectName) {
      projects.push(currentProj);
    }
  }

  // 8. Parse Education (supports multiple entries and Indian + US formats without fake defaults)
  const education = [];
  if (sections.education.length > 0) {
    let currentEdu = null;
    const degreeKeywordRegex =
      /\b(?:BCA|MCA|B\.?Tech|M\.?Tech|B\.?Sc|M\.?Sc|B\.?E|M\.?E|B\.?Com|M\.?Com|BBA|MBA|B\.?S\.?|M\.?S\.?|Bachelor|Master|Ph\.?D|Associate|Diploma|Intermediate|HSC|SSC|12th|10th)\b/i;

    const extractEducationMeta = (textSegment, target) => {
      const gradeMatch = textSegment.match(/(?:CGPA|GPA|Marks|Percentage|Score)\s*[:\-]?\s*([0-9.]+\s*(?:\/\s*[0-9.]+|%)?)/i);
      if (gradeMatch) {
        target.grade = gradeMatch[0].trim();
      }
      const yearRange = textSegment.match(/\b(19\d\d|20\d\d)\s*[-–—]\s*(19\d\d|20\d\d|Present|Current)\b/i);
      if (yearRange) {
        target.startDate = yearRange[1];
        target.endDate = yearRange[2];
      } else {
        const singleYears = textSegment.match(/\b(19\d\d|20\d\d)\b/g);
        if (singleYears?.length >= 2) {
          target.startDate = singleYears[0];
          target.endDate = singleYears[1];
        } else if (singleYears?.length === 1 && !target.endDate) {
          target.endDate = singleYears[0];
        }
      }
    };

    for (const rawLine of sections.education) {
      const line = rawLine.replace(/^[•*\-–]\s+/, "").trim();
      if (!line) continue;

      const segments = line.split("|").map((s) => s.trim()).filter(Boolean);
      const mainPart = segments[0] || "";
      const hasDegree = degreeKeywordRegex.test(mainPart);

      if (hasDegree || !currentEdu) {
        if (currentEdu && (currentEdu.degree || currentEdu.school)) {
          education.push(currentEdu);
        }

        currentEdu = {
          degree: "",
          fieldOfStudy: "",
          school: "",
          startDate: null,
          endDate: null,
          grade: null,
        };

        // Strip trailing year/parenthesis for cleaner split
        const withoutYearParen = mainPart.replace(/\(\s*(?:19\d\d|20\d\d)[^)]*\)/g, "").trim();
        const dashParts = withoutYearParen.split(/\s*[–—]\s*|\s+-\s+/);

        if (dashParts.length >= 2) {
          currentEdu.degree = dashParts[0].trim();
          currentEdu.school = dashParts.slice(1).join(" - ").trim();
        } else if (hasDegree) {
          const inSplit = withoutYearParen.split(/\s+in\s+/i);
          currentEdu.degree = inSplit[0].trim();
          if (inSplit[1]) currentEdu.fieldOfStudy = inSplit[1].trim();
        } else {
          currentEdu.school = withoutYearParen;
        }

        extractEducationMeta(line, currentEdu);
      } else {
        // Continuation line (e.g. "University of Texas at Austin | Graduated May 2018 | GPA: 3.8 / 4.0")
        if (!currentEdu.school && /University|College|Institute|School|Academy/i.test(mainPart)) {
          currentEdu.school = mainPart;
        }
        extractEducationMeta(line, currentEdu);
      }
    }

    if (currentEdu && (currentEdu.degree || currentEdu.school)) {
      education.push(currentEdu);
    }
  }

  // 9. Parse Certifications
  const certifications = sections.certifications
    .map((rawLine) => rawLine.replace(/^[•*\-–]\s+/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s*[–—|]\s*|\s+-\s+/);
      return {
        certificationName: parts[0]?.trim() || line,
        issuingOrganization: parts.slice(1).join(" - ").trim(),
        issueDate: null,
        credentialId: null,
        credentialUrl: null,
      };
    });

  // 10. Parse Languages
  const languages = sections.languages.length > 0
    ? sections.languages
        .join("\n")
        .split(/[,•|;\n]+/)
        .map((s) => s.replace(/^[-*–]\s*/, "").trim())
        .filter(Boolean)
    : [];

  return normalizeParsedResume({
    personalInfo: {
      fullName,
      email,
      phone,
      location,
      linkedin,
      github,
      portfolio: "",
    },
    headline,
    summary,
    technicalSkills,
    softSkills,
    experiences,
    education,
    projects,
    certifications,
    languages,
  });
}

const toSafeString = (val, fallback = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return fallback;
  return String(val).trim();
};

const toStringArray = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : typeof item === "number" ? String(item) : ""))
    .filter(Boolean);
};

const dedupeStrings = (arr) => {
  const unique = [];
  const seen = new Set();
  arr.forEach((item) => {
    const trimmed = String(item || "").trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      unique.push(trimmed);
    }
  });
  return unique;
};

/**
 * Coerces LLM or heuristic output into a Mongoose-safe resume structure
 * so unexpected null values or mismatched subdocument shapes never throw 500s.
 */
export function normalizeParsedResume(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const pi = src.personalInfo && typeof src.personalInfo === "object" ? src.personalInfo : {};

  const personalInfo = {
    fullName: toSafeString(pi.fullName),
    firstName: toSafeString(pi.firstName),
    middleName: toSafeString(pi.middleName),
    lastName: toSafeString(pi.lastName),
    email: toSafeString(pi.email),
    phone: toSafeString(pi.phone),
    location: toSafeString(pi.location),
    city: toSafeString(pi.city),
    state: toSafeString(pi.state),
    country: toSafeString(pi.country),
    zip: toSafeString(pi.zip),
    linkedin: toSafeString(pi.linkedin),
    github: toSafeString(pi.github),
    portfolio: toSafeString(pi.portfolio),
  };

  const experiences = Array.isArray(src.experiences)
    ? src.experiences
        .filter((exp) => exp && typeof exp === "object")
        .map((exp) => ({
          jobTitle: toSafeString(exp.jobTitle || exp.title),
          companyName: toSafeString(exp.companyName || exp.company),
          location: toSafeString(exp.location),
          startDate: exp.startDate ? toSafeString(exp.startDate) : null,
          endDate: exp.endDate ? toSafeString(exp.endDate) : null,
          current: Boolean(exp.current),
          keyResponsibilities: toSafeString(exp.keyResponsibilities || exp.description),
          bullets: toStringArray(exp.bullets),
          achievements: toStringArray(exp.achievements),
        }))
    : [];

  const education = Array.isArray(src.education)
    ? src.education
        .filter((edu) => edu && typeof edu === "object")
        .map((edu) => ({
          school: toSafeString(edu.school || edu.institution),
          degree: toSafeString(edu.degree),
          fieldOfStudy: toSafeString(edu.fieldOfStudy || edu.major),
          startDate: edu.startDate ? toSafeString(edu.startDate) : null,
          endDate: edu.endDate || edu.graduationDate ? toSafeString(edu.endDate || edu.graduationDate) : null,
          grade: edu.grade || edu.gpa ? toSafeString(edu.grade || edu.gpa) : null,
          summary: edu.summary ? toSafeString(edu.summary) : null,
        }))
    : [];

  const projects = Array.isArray(src.projects)
    ? src.projects
        .map((proj) => {
          if (typeof proj === "string") {
            return { projectName: proj.trim(), startDate: null, endDate: null, details: "", bullets: [], skills: [] };
          }
          if (!proj || typeof proj !== "object") return null;
          return {
            projectName: toSafeString(proj.projectName || proj.title || proj.name),
            startDate: proj.startDate ? toSafeString(proj.startDate) : null,
            endDate: proj.endDate ? toSafeString(proj.endDate) : null,
            details: toSafeString(proj.details || proj.description),
            bullets: toStringArray(proj.bullets),
            skills: toStringArray(proj.skills || proj.technologies),
          };
        })
        .filter(Boolean)
    : [];

  const certifications = Array.isArray(src.certifications)
    ? src.certifications
        .map((cert) => {
          if (typeof cert === "string") {
            return {
              certificationName: cert.trim(),
              issuingOrganization: "",
              issueDate: null,
              credentialId: null,
              credentialUrl: null,
            };
          }
          if (!cert || typeof cert !== "object") return null;
          return {
            certificationName: toSafeString(cert.certificationName || cert.name || cert.title),
            issuingOrganization: toSafeString(cert.issuingOrganization || cert.issuer),
            issueDate: cert.issueDate || cert.date ? toSafeString(cert.issueDate || cert.date) : null,
            credentialId: cert.credentialId ? toSafeString(cert.credentialId) : null,
            credentialUrl: cert.credentialUrl ? toSafeString(cert.credentialUrl) : null,
          };
        })
        .filter(Boolean)
    : [];

  return {
    personalInfo,
    headline: toSafeString(src.headline),
    summary: toSafeString(src.summary),
    technicalSkills: dedupeStrings(toStringArray(src.technicalSkills)),
    softSkills: dedupeStrings(toStringArray(src.softSkills)),
    experiences,
    education,
    projects,
    certifications,
    languages: dedupeStrings(toStringArray(src.languages)),
  };
}

/**
 * Main parseResumeWithAI
 * Attempts LLM parsing with zero hallucination. If API is offline or returns partial/empty data,
 * seamlessly falls back to parseResumeHeuristic so NO section is ever lost.
 */
export async function parseResumeWithAI(rawText) {
  let parsed = null;

  try {
    parsed = await callAIJson({
      systemPrompt: resumeParserPrompt,
      userPrompt: `Please parse this resume text into JSON:\n\n${String(rawText || "").slice(0, 18000)}`,
      temperature: 0.1,
    });
  } catch (err) {
    console.warn(`[AI Parser] LLM API call failed (${err.message}). Using deterministic heuristic parser.`);
  }

  // Fallback / merge with deterministic heuristic parser so NO section is ever lost
  const heuristic = parseResumeHeuristic(rawText);
  if (!parsed || typeof parsed !== "object") {
    console.log("[AI Parser] Merging with deterministic heuristic extraction...");
    parsed = heuristic;
  } else {
    parsed = {
      ...heuristic,
      ...parsed,
      personalInfo: {
        ...heuristic.personalInfo,
        ...(parsed.personalInfo && typeof parsed.personalInfo === "object" ? parsed.personalInfo : {}),
      },
      experiences: Array.isArray(parsed.experiences) && parsed.experiences.length > 0 ? parsed.experiences : heuristic.experiences,
      education: Array.isArray(parsed.education) && parsed.education.length > 0 ? parsed.education : heuristic.education,
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : heuristic.projects,
      certifications: Array.isArray(parsed.certifications) && parsed.certifications.length > 0 ? parsed.certifications : heuristic.certifications,
      technicalSkills: Array.isArray(parsed.technicalSkills) && parsed.technicalSkills.length > 0 ? parsed.technicalSkills : heuristic.technicalSkills,
      softSkills: Array.isArray(parsed.softSkills) && parsed.softSkills.length > 0 ? parsed.softSkills : heuristic.softSkills,
      languages: Array.isArray(parsed.languages) && parsed.languages.length > 0 ? parsed.languages : heuristic.languages,
      summary: parsed.summary || heuristic.summary,
      headline: parsed.headline || heuristic.headline,
    };
  }

  return normalizeParsedResume(parsed);
}
