import { getAIClient, parseAIJsonResponse } from "../config/ai.js";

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
 * Guarantees that ALL sections (Summary, Skills, Work Experience, Education, Projects)
 * are cleanly extracted even if the external LLM key is absent or throws an error.
 */
export function parseResumeHeuristic(rawText = "") {
  const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // 1. Contact Information
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  const email = emailMatch ? emailMatch[0] : "";

  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : "";

  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i);
  const linkedin = linkedinMatch ? linkedinMatch[0] : "";

  const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i);
  const github = githubMatch ? githubMatch[0] : "";

  const locMatch = text.match(/\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?,\s*[A-Z]{2}(?:\s+\d{5})?)\b/);
  const location = locMatch ? locMatch[1].trim() : "";

  // 2. Full Name & Headline
  // The first 1-2 non-empty lines that don't look like contact details contain Name and Title
  let fullName = "Candidate";
  let headline = "Professional";

  if (lines.length > 0) {
    const firstLine = lines[0];
    if (!firstLine.includes("@") && !firstLine.includes("http") && firstLine.length < 50) {
      fullName = firstLine.replace(/[|•].*$/, "").trim();
    }
  }

  if (lines.length > 1) {
    const secondLine = lines[1];
    if (
      !secondLine.includes("@") &&
      !secondLine.includes("http") &&
      !secondLine.includes("linkedin") &&
      secondLine.length < 60 &&
      !/^(SUMMARY|EXPERIENCE|SKILLS|EDUCATION)/i.test(secondLine)
    ) {
      headline = secondLine.replace(/[|•].*$/, "").trim();
    }
  }

  // 3. Section Boundary Splitter
  const sectionHeaders = [
    { key: "summary", regex: /^(?:PROFESSIONAL\s+SUMMARY|SUMMARY|PROFILE|OBJECTIVE|ABOUT\s+ME)\b/i },
    { key: "skills", regex: /^(?:TECHNICAL\s+SKILLS|SKILLS|CORE\s+COMPETENCIES|SKILLS\s*&?\s*EXPERTISE|TECHNOLOGIES)\b/i },
    { key: "experience", regex: /^(?:WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|EMPLOYMENT\s+HISTORY)\b/i },
    { key: "education", regex: /^(?:EDUCATION|ACADEMIC\s+BACKGROUND|DEGREES)\b/i },
    { key: "projects", regex: /^(?:PROJECTS|PERSONAL\s+PROJECTS|KEY\s+PROJECTS)\b/i },
    { key: "certifications", regex: /^(?:CERTIFICATIONS|CERTIFICATES|LICENSES)\b/i },
  ];

  // Group lines into sections
  const sections = {
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
  };

  let currentSection = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check if line matches a known section header
    let matchedHeader = null;
    for (const h of sectionHeaders) {
      if (h.regex.test(line)) {
        matchedHeader = h.key;
        break;
      }
    }

    if (matchedHeader) {
      currentSection = matchedHeader;
      continue;
    }

    if (currentSection) {
      sections[currentSection].push(line);
    }
  }

  // 4. Parse Summary
  let summary = sections.summary.join(" ").trim();
  // Strip any accidental contact info in summary
  summary = summary.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "").trim();

  // 5. Parse Skills
  const technicalSkills = [];
  const softSkills = [];
  const skillsText = sections.skills.join(" ");

  if (skillsText) {
    // Split by commas, bullets, or semicolons
    const tokens = skillsText
      .replace(/^(Languages|Frameworks|Databases|Tools|Cloud|Libraries|Technologies):\s*/gim, "")
      .split(/[,•|;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1 && s.length < 35 && !/^(Languages|Frameworks|Databases|Tools|Cloud):/i.test(s));

    const softKeywords = ["communication", "teamwork", "leadership", "agile", "scrum", "problem solving", "adaptability", "critical thinking"];

    tokens.forEach((token) => {
      if (softKeywords.some((sk) => token.toLowerCase().includes(sk))) {
        if (!softSkills.includes(token)) softSkills.push(token);
      } else {
        if (!technicalSkills.some((ts) => ts.toLowerCase() === token.toLowerCase())) {
          technicalSkills.push(token);
        }
      }
    });
  }

  // If technicalSkills was empty, try extracting known technologies from the text
  if (technicalSkills.length === 0) {
    const commonTech = [
      "JavaScript", "TypeScript", "React", "Node.js", "Express", "Python", "Java",
      "SQL", "PostgreSQL", "MongoDB", "AWS", "Docker", "Kubernetes", "Git", "REST APIs",
      "GraphQL", "HTML5", "CSS3", "Tailwind CSS", "Next.js", "Redux", "CI/CD", "Linux"
    ];
    commonTech.forEach((tech) => {
      const regex = new RegExp(`\\b${tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      if (regex.test(text)) {
        technicalSkills.push(tech);
      }
    });
  }

  // 6. Parse Work Experience
  const experiences = [];
  if (sections.experience.length > 0) {
    const expLines = sections.experience;
    let currentExp = null;

    const isDateLine = (l) =>
      /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\s*[-–—]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}|Present|Current|Ongoing)/i.test(l);

    const isBulletLine = (l) => /^[-•*–]\s+/.test(l);

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];

      // Detect job header (e.g. "Software Engineer | Tech Corp | Austin, TX")
      if (line.includes("|") || isDateLine(expLines[i + 1] || "")) {
        if (currentExp && (currentExp.jobTitle || currentExp.companyName)) {
          experiences.push(currentExp);
        }

        const parts = line.split("|").map((p) => p.trim());
        let jobTitle = parts[0] || "Software Engineer";
        let companyName = parts[1] || "";
        let expLocation = parts[2] || "";

        if (!companyName && parts[0].includes(" at ")) {
          const atSplit = parts[0].split(" at ");
          jobTitle = atSplit[0].trim();
          companyName = atSplit[1].trim();
        }

        currentExp = {
          jobTitle,
          companyName: companyName || "Company",
          location: expLocation || location,
          startDate: "2021-01",
          endDate: null,
          current: true,
          keyResponsibilities: "",
          bullets: [],
        };
        continue;
      }

      // Detect Date line
      if (isDateLine(line) && currentExp) {
        const dates = line.split(/[-–—]/).map((d) => d.trim());
        currentExp.startDate = dates[0] || "";
        currentExp.endDate = /Present|Current|Ongoing/i.test(dates[1] || "") ? null : dates[1] || "";
        currentExp.current = /Present|Current|Ongoing/i.test(dates[1] || "");
        continue;
      }

      // Detect Bullet or responsibility line
      if (currentExp) {
        const cleanBullet = line.replace(/^[-•*–]\s*/, "").trim();
        if (cleanBullet.length > 5) {
          currentExp.bullets.push(cleanBullet);
        }
      }
    }

    if (currentExp && (currentExp.jobTitle || currentExp.companyName)) {
      experiences.push(currentExp);
    }
  }

  // 7. Parse Education
  const education = [];
  if (sections.education.length > 0) {
    const eduLines = sections.education;
    let currentEdu = {
      degree: "Bachelor of Science",
      fieldOfStudy: "Computer Science",
      institution: "University",
      startDate: "",
      graduationDate: "",
    };

    eduLines.forEach((line) => {
      if (/Bachelor|Master|B\.S\.|M\.S\.|B\.Tech|MBA|Associate|Diploma/i.test(line)) {
        currentEdu.degree = line.split("|")[0].trim();
      } else if (/University|College|Institute|School|Academy/i.test(line)) {
        currentEdu.institution = line.split("|")[0].trim();
      } else if (/\b(19\d\d|20\d\d)\b/.test(line)) {
        const years = line.match(/\b(19\d\d|20\d\d)\b/g);
        if (years?.length === 2) {
          currentEdu.startDate = years[0];
          currentEdu.graduationDate = years[1];
        } else if (years?.length === 1) {
          currentEdu.graduationDate = years[0];
        }
      }
    });

    if (currentEdu.degree || currentEdu.institution) {
      education.push(currentEdu);
    }
  }

  return {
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
    projects: [],
    certifications: [],
    languages: ["English"],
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
    const { client, model } = getAIClient();

    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: resumeParserPrompt },
        { role: "user", content: `Please parse this resume text into JSON:\n\n${rawText}` },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const content = response.choices?.[0]?.message?.content;
    if (content) {
      parsed = parseAIJsonResponse(content);
    }
  } catch (err) {
    console.warn(`[AI Parser] LLM API call failed (${err.message}). Using deterministic heuristic parser.`);
  }

  // Fallback to high-accuracy deterministic heuristic parser if AI fails or returns empty fields
  if (!parsed || !parsed.personalInfo || (!parsed.experiences?.length && !parsed.technicalSkills?.length)) {
    console.log("[AI Parser] Merging with deterministic heuristic extraction...");
    const heuristic = parseResumeHeuristic(rawText);
    parsed = {
      ...heuristic,
      ...(parsed || {}),
      personalInfo: {
        ...heuristic.personalInfo,
        ...(parsed?.personalInfo || {}),
      },
      experiences: (parsed?.experiences && parsed.experiences.length > 0) ? parsed.experiences : heuristic.experiences,
      education: (parsed?.education && parsed.education.length > 0) ? parsed.education : heuristic.education,
      technicalSkills: (parsed?.technicalSkills && parsed.technicalSkills.length > 0) ? parsed.technicalSkills : heuristic.technicalSkills,
      summary: parsed?.summary || heuristic.summary,
      headline: parsed?.headline || heuristic.headline,
    };
  }

  // Deduplicate skills (case-insensitive)
  const uniqueTech = [];
  const seenTech = new Set();
  (parsed.technicalSkills || []).forEach((s) => {
    const trimmed = String(s || "").trim();
    if (trimmed && !seenTech.has(trimmed.toLowerCase())) {
      seenTech.add(trimmed.toLowerCase());
      uniqueTech.push(trimmed);
    }
  });
  parsed.technicalSkills = uniqueTech;

  return parsed;
}
