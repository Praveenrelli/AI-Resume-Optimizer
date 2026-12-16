// 12-Category Comprehensive ATS Scoring Engine
import { COMMON_TECH_SKILLS, getSkillAliases, hasToken, hasCandidateSkill } from "../utils/skillMatcher.js";

export function calculateAtsScore(resumeData = {}, jobDescription = "") {
  const safeData = resumeData && typeof resumeData === "object" ? resumeData : {};
  const personalInfo = safeData.personalInfo && typeof safeData.personalInfo === "object" ? safeData.personalInfo : {};
  const summary = typeof safeData.summary === "string" ? safeData.summary : "";
  const technicalSkills = Array.isArray(safeData.technicalSkills) ? safeData.technicalSkills : [];
  const softSkills = Array.isArray(safeData.softSkills) ? safeData.softSkills : [];
  const experiences = Array.isArray(safeData.experiences) ? safeData.experiences : [];
  const education = Array.isArray(safeData.education) ? safeData.education : [];
  const projects = Array.isArray(safeData.projects) ? safeData.projects : [];
  const certifications = Array.isArray(safeData.certifications) ? safeData.certifications : [];
  const rawText = typeof safeData.rawText === "string" ? safeData.rawText : "";

  const categories = {};
  const strengths = [];
  const weaknesses = [];
  const missingInformation = [];
  const recommendations = [];

  // ==========================================
  // 1. CONTACT INFORMATION (Weight: 10%)
  // ==========================================
  let contactScore = 0;
  const contactFeedback = [];
  const contactIssues = [];

  if (personalInfo.fullName && personalInfo.fullName.length > 2) {
    contactScore += 25;
    contactFeedback.push("Full name clearly specified.");
  } else {
    contactIssues.push("Missing full name.");
    missingInformation.push("Candidate Name");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (personalInfo.email && emailRegex.test(personalInfo.email)) {
    contactScore += 25;
    contactFeedback.push("Professional email address found.");
  } else {
    contactIssues.push("Valid email address is missing or improperly formatted.");
    missingInformation.push("Email Address");
  }

  if (personalInfo.phone && personalInfo.phone.replace(/\D/g, "").length >= 7) {
    contactScore += 20;
    contactFeedback.push("Phone number present.");
  } else {
    contactIssues.push("Missing direct contact phone number.");
    missingInformation.push("Phone Number");
  }

  if (personalInfo.location || personalInfo.city) {
    contactScore += 15;
    contactFeedback.push("Location / City specified.");
  } else {
    contactIssues.push("Location not specified (city, state or country helps local ATS filters).");
    missingInformation.push("Location / City");
  }

  if (personalInfo.linkedin || personalInfo.github || personalInfo.portfolio) {
    contactScore += 15;
    contactFeedback.push("Online professional profile links detected (LinkedIn/GitHub/Portfolio).");
  } else {
    contactIssues.push("No LinkedIn or portfolio link found. Recruiters favor verifiable profiles.");
  }

  contactScore = Math.min(100, contactScore);
  categories.contactInfo = {
    score: contactScore,
    weight: 10,
    label: "Contact Information",
    status: contactScore >= 80 ? "excellent" : contactScore >= 60 ? "good" : "needs_improvement",
    feedback: contactFeedback,
    issues: contactIssues,
  };

  // ==========================================
  // 2. PROFESSIONAL SUMMARY (Weight: 10%)
  // ==========================================
  let summaryScore = 0;
  const summaryFeedback = [];
  const summaryIssues = [];

  const summaryWords = (summary || "").trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords === 0) {
    summaryScore = 20;
    summaryIssues.push("No professional summary found. An executive summary gives recruiters an instant 6-second pitch.");
    missingInformation.push("Professional Summary");
    recommendations.push({
      section: "Summary",
      priority: "high",
      tip: "Add a 3-4 sentence professional summary highlighting your core expertise, years of experience, and key accomplishments.",
    });
  } else if (summaryWords < 30) {
    summaryScore = 55;
    summaryIssues.push("Summary is too brief (less than 30 words). Expand to clearly outline your domain specialization.");
  } else if (summaryWords > 120) {
    summaryScore = 70;
    summaryIssues.push("Summary is slightly verbose (over 120 words). Keep it concise and scannable (50-90 words recommended).");
  } else {
    summaryScore = 95;
    summaryFeedback.push(`Optimal summary length (${summaryWords} words) providing a strong overview.`);
  }

  // Check for strong introductory words
  if (/expert|specialist|proven track record|years of experience|architect|engineer|developer/i.test(summary)) {
    summaryScore = Math.min(100, summaryScore + 5);
    summaryFeedback.push("Contains strong professional keywords.");
  }

  categories.professionalSummary = {
    score: summaryScore,
    weight: 10,
    label: "Professional Summary",
    status: summaryScore >= 80 ? "excellent" : summaryScore >= 60 ? "good" : "needs_improvement",
    feedback: summaryFeedback,
    issues: summaryIssues,
  };

  // ==========================================
  // 3. TECHNICAL SKILLS (Weight: 15%)
  // ==========================================
  let skillsScore = 0;
  const skillsFeedback = [];
  const skillsIssues = [];

  const techCount = technicalSkills.length;
  if (techCount === 0) {
    skillsScore = 15;
    skillsIssues.push("No technical skills detected. ATS parsers rely heavily on dedicated skills sections.");
    missingInformation.push("Technical Skills Section");
  } else if (techCount < 5) {
    skillsScore = 50;
    skillsIssues.push(`Only ${techCount} technical skills found. Add more core tools, libraries, and frameworks you use.`);
  } else if (techCount >= 8 && techCount <= 30) {
    skillsScore = 95;
    skillsFeedback.push(`Strong skills portfolio with ${techCount} relevant technical skills.`);
  } else {
    skillsScore = 80;
    skillsFeedback.push(`Extensive skill list (${techCount} skills). Ensure skills are grouped into logical categories.`);
  }

  if (softSkills.length >= 3) {
    skillsScore = Math.min(100, skillsScore + 5);
    skillsFeedback.push("Good blend of technical and interpersonal/soft competencies.");
  }

  categories.technicalSkills = {
    score: skillsScore,
    weight: 15,
    label: "Technical Skills",
    status: skillsScore >= 80 ? "excellent" : skillsScore >= 60 ? "good" : "needs_improvement",
    feedback: skillsFeedback,
    issues: skillsIssues,
  };

  // ==========================================
  // 4. WORK EXPERIENCE / INTERNSHIPS (Weight: 15%) - Fresher-fair
  // ==========================================
  let expScore = 0;
  const expFeedback = [];
  const expIssues = [];
  const hasProjectsForFresher = projects.length >= 1;

  if (experiences.length === 0) {
    if (hasProjectsForFresher) {
      expScore = Math.min(80, 50 + projects.length * 10);
      expFeedback.push(`Fresher/student profile evaluated fairly using ${projects.length} practical project(s).`);
      expIssues.push("Consider adding internships or freelance experience as you gain industry exposure.");
    } else {
      expScore = 25;
      expIssues.push("No work experience, internships, or projects detected.");
      missingInformation.push("Work Experience or Projects");
    }
  } else {
    const isInternshipProfile = experiences.every((e) => /intern|trainee|apprentice/i.test(e.jobTitle || ""));
    expScore += Math.min(45, experiences.length * 22);
    expFeedback.push(`${experiences.length} ${isInternshipProfile ? "internship/training" : "work experience"} role(s) structured properly.`);

    let hasDates = true;
    let hasResponsibilities = true;
    let totalBullets = 0;

    experiences.forEach((exp) => {
      if (!exp.startDate) hasDates = false;
      const bCount = (exp.bullets && exp.bullets.length) || 0;
      totalBullets += bCount;
      if (!exp.keyResponsibilities && bCount === 0) hasResponsibilities = false;
    });

    if (hasDates) {
      expScore += 20;
      expFeedback.push("Dates and timelines provided.");
    } else if (!isInternshipProfile) {
      expIssues.push("One or more experience entries is missing start or end dates.");
    } else {
      expScore += 10;
      expIssues.push("Adding month/year dates to internships helps recruiters gauge duration.");
    }

    if (hasResponsibilities && totalBullets >= experiences.length * 2) {
      expScore += 35;
      expFeedback.push(`Contains detailed bullet points (${totalBullets} bullets across roles).`);
    } else if (hasResponsibilities && totalBullets > 0) {
      expScore += 22;
      expIssues.push("Add 2-3 impact bullet points per role to strengthen experience depth.");
    } else if (isInternshipProfile && hasProjectsForFresher) {
      expScore += 15;
      expIssues.push("Add 1-2 concrete bullet points describing tasks/tools used in your internships.");
      recommendations.push({
        section: "Internships",
        priority: "medium",
        tip: "Add 1-2 concise bullet points under each internship highlighting tools used and outcomes achieved.",
      });
    } else {
      expIssues.push("Experiences lack sufficient descriptive bullet points.");
      recommendations.push({
        section: "Work Experience",
        priority: "high",
        tip: "Aim for 3-5 action-oriented bullet points per role, detailing your daily impact and scope.",
      });
    }
  }

  expScore = Math.min(100, expScore);
  categories.workExperience = {
    score: expScore,
    weight: 15,
    label: "Work Experience / Internships",
    status: expScore >= 80 ? "excellent" : expScore >= 60 ? "good" : "needs_improvement",
    feedback: expFeedback,
    issues: expIssues,
  };

  // ==========================================
  // 5. EDUCATION (Weight: 10%)
  // ==========================================
  let eduScore = 0;
  const eduFeedback = [];
  const eduIssues = [];

  if (education.length === 0) {
    eduScore = 30;
    eduIssues.push("No education credentials found. Most corporate ATS filters verify degree status.");
    missingInformation.push("Education Section");
  } else {
    eduScore += 50;
    const firstEdu = education[0];
    if (firstEdu.degree) {
      eduScore += 25;
      eduFeedback.push(`Degree identified: ${firstEdu.degree}`);
    } else {
      eduIssues.push("Degree name is missing from education entry.");
    }

    if (firstEdu.school) {
      eduScore += 25;
      eduFeedback.push(`Institution identified: ${firstEdu.school}`);
    } else {
      eduIssues.push("University or institution name missing.");
    }
  }

  eduScore = Math.min(100, eduScore);
  categories.education = {
    score: eduScore,
    weight: 10,
    label: "Education",
    status: eduScore >= 80 ? "excellent" : eduScore >= 60 ? "good" : "needs_improvement",
    feedback: eduFeedback,
    issues: eduIssues,
  };

  // ==========================================
  // 6. PROJECTS (Weight: 10%)
  // ==========================================
  let projScore = 0;
  const projFeedback = [];
  const projIssues = [];

  if (projects.length === 0) {
    projScore = experiences.length >= 2 ? 65 : 30;
    projIssues.push("No projects listed. Highlighting technical projects strongly boosts fresher and developer ATS profiles.");
  } else {
    projScore += Math.min(55, 30 + projects.length * 15);
    const totalProjBullets = projects.reduce((sum, p) => sum + ((p.bullets && p.bullets.length) || (p.details ? 1 : 0)), 0);
    if (totalProjBullets >= projects.length * 2) {
      projScore += 45;
      projFeedback.push(`${projects.length} project(s) with strong technical descriptions (${totalProjBullets} bullet points).`);
    } else if (totalProjBullets > 0) {
      projScore += 25;
      projFeedback.push(`${projects.length} project(s) detected.`);
      projIssues.push("Expand project descriptions with technologies used and measurable outcomes.");
    } else {
      projIssues.push("Projects lack descriptive bullet points explaining implementation and tech stack.");
    }
  }
  projScore = Math.min(100, projScore);
  categories.projects = {
    score: projScore,
    weight: 10,
    label: "Projects",
    status: projScore >= 80 ? "excellent" : projScore >= 60 ? "good" : "needs_improvement",
    feedback: projFeedback,
    issues: projIssues,
  };

  // ==========================================
  // 7. CERTIFICATIONS (Weight: 5%)
  // ==========================================
  let certScore = 50;
  const certFeedback = [];
  const certIssues = [];

  if (certifications.length >= 2) {
    certScore = 100;
    certFeedback.push(`${certifications.length} relevant certifications/trainings listed.`);
  } else if (certifications.length === 1) {
    certScore = 80;
    certFeedback.push("1 certification listed. Adding relevant technical certifications further strengthens credibility.");
  } else {
    certScore = 50;
    certIssues.push("No certifications listed. Adding verified industry or course certifications can improve recruiter trust.");
  }
  categories.certifications = {
    score: certScore,
    weight: 5,
    label: "Certifications",
    status: certScore >= 80 ? "excellent" : certScore >= 60 ? "good" : "needs_improvement",
    feedback: certFeedback,
    issues: certIssues,
  };

  // ==========================================
  // 8. KEYWORDS & INDUSTRY TERMINOLOGY (Weight: 5%)
  // ==========================================
  let kwScore = 70;
  const kwFeedback = [];
  const kwIssues = [];

  const combinedText = [
    rawText,
    personalInfo.fullName,
    summary,
    ...technicalSkills,
    ...softSkills,
    ...experiences.flatMap((e) => [e.jobTitle, e.companyName, e.keyResponsibilities, ...(e.bullets || [])]),
    ...projects.flatMap((p) => [p.projectName, p.details, ...(p.bullets || []), ...(p.skills || [])]),
    ...certifications.map((c) => `${c.certificationName} ${c.issuingOrganization}`),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const commonTechKWs = [
    "api", "database", "cloud", "agile", "architecture", "microservices", "testing",
    "git", "ci/cd", "deployment", "scalable", "performance", "security", "optimization",
    "python", "javascript", "html", "css", "validation", "recommendation"
  ];
  const matchedTechKWs = commonTechKWs.filter((kw) => combinedText.includes(kw));

  if (matchedTechKWs.length >= 6) {
    kwScore = 95;
    kwFeedback.push(`Strong industry terminology density (${matchedTechKWs.length} core domain terms detected).`);
  } else if (matchedTechKWs.length >= 3) {
    kwScore = 80;
    kwFeedback.push(`Moderate domain keyword coverage (${matchedTechKWs.length} terms detected).`);
  } else {
    kwScore = 55;
    kwIssues.push("Low frequency of industry standard terms (e.g. APIs, Testing, Architecture, CI/CD, Performance).");
  }

  categories.keywords = {
    score: kwScore,
    weight: 5,
    label: "Keywords & Terminology",
    status: kwScore >= 80 ? "excellent" : kwScore >= 60 ? "good" : "needs_improvement",
    feedback: kwFeedback,
    issues: kwIssues,
  };

  // ==========================================
  // 9. RESUME FORMATTING (Weight: 5%)
  // ==========================================
  let formatScore = 85;
  const formatFeedback = ["Standard section headings recognized by ATS parsers."];
  const formatIssues = [];

  if (rawText.length > 15000) {
    formatScore -= 20;
    formatIssues.push("Resume is overly long (more than 3-4 dense pages). Try streamlining to 1-2 pages.");
  } else {
    formatFeedback.push("Document length is well within standard limits for fast ATS parsing.");
  }

  let recognizedSections = 0;
  if (personalInfo.fullName) recognizedSections++;
  if (summary) recognizedSections++;
  if (technicalSkills.length > 0) recognizedSections++;
  if (experiences.length > 0 || projects.length > 0) recognizedSections++;
  if (education.length > 0) recognizedSections++;

  if (recognizedSections >= 4) {
    formatScore = Math.min(100, formatScore + 10);
    formatFeedback.push("Core resume structural sections are clearly separated.");
  } else {
    formatScore -= 25;
    formatIssues.push("Missing clear section demarcations for ATS scanning.");
  }

  categories.formatting = {
    score: formatScore,
    weight: 5,
    label: "Resume Formatting",
    status: formatScore >= 80 ? "excellent" : formatScore >= 60 ? "good" : "needs_improvement",
    feedback: formatFeedback,
    issues: formatIssues,
  };

  // ==========================================
  // 10. ACHIEVEMENTS & QUANTIFIABLE RESULTS (Weight: 5%)
  // ==========================================
  let achScore = 40;
  const achFeedback = [];
  const achIssues = [];

  const metricRegex = /(\b\d+%\b|\$\d+[\d,.]*[kKmMbB]?|\b\d+\s*(?:ms|seconds|minutes|hours|days|x|users|clients|engineers|members|projects|requests|transactions)\b)/gi;
  const matches = combinedText.match(metricRegex) || [];

  if (matches.length >= 6) {
    achScore = 95;
    achFeedback.push(`Outstanding use of quantified achievements (${matches.length} metric points detected).`);
  } else if (matches.length >= 2) {
    achScore = 75;
    achFeedback.push(`Found ${matches.length} measurable metrics in your resume.`);
  } else {
    achScore = 45;
    achIssues.push("Few or no measurable metrics detected (e.g., '% improvement', 'X users served', latency/time saved).");
    recommendations.push({
      section: "Achievements",
      priority: "high",
      tip: "Quantify your achievements using the XYZ formula: 'Accomplished [X] as measured by [Y] by doing [Z]'.",
    });
  }

  categories.achievements = {
    score: achScore,
    weight: 5,
    label: "Quantifiable Achievements",
    status: achScore >= 80 ? "excellent" : achScore >= 60 ? "good" : "needs_improvement",
    feedback: achFeedback,
    issues: achIssues,
  };

  // ==========================================
  // 11. READABILITY & ACTION VERBS (Weight: 5%)
  // ==========================================
  let readScore = 80;
  const readFeedback = [];
  const readIssues = [];

  const actionVerbs = [
    "designed", "developed", "architected", "engineered", "implemented", "delivered",
    "spearheaded", "optimized", "orchestrated", "reduced", "increased", "led", "managed", "built", "used"
  ];
  const foundVerbs = actionVerbs.filter((v) => combinedText.includes(v));

  if (foundVerbs.length >= 5) {
    readScore = 95;
    readFeedback.push(`High density of strong action verbs (${foundVerbs.slice(0, 5).join(", ")}, etc.).`);
  } else if (foundVerbs.length >= 3) {
    readScore = 80;
    readFeedback.push(`Good action verbs detected (${foundVerbs.join(", ")}).`);
  } else {
    readScore = 60;
    readIssues.push("Lacks strong action verbs to begin bullet points. Avoid passive voice like 'Responsible for'.");
  }

  categories.readability = {
    score: readScore,
    weight: 5,
    label: "Readability & Action Verbs",
    status: readScore >= 80 ? "excellent" : readScore >= 60 ? "good" : "needs_improvement",
    feedback: readFeedback,
    issues: readIssues,
  };

  // ==========================================
  // 12. JOB DESCRIPTION RELEVANCE & KEYWORDS (Weight: 5%)
  // ==========================================
  let jdScore = 75;
  const jdFeedback = [];
  const jdIssues = [];
  const matchingSkills = [];
  const missingSkills = [];
  const matchingKeywords = [];
  const missingKeywords = [];

  if (jobDescription && jobDescription.trim().length > 20) {
    COMMON_TECH_SKILLS.forEach((sk) => {
      const aliases = getSkillAliases(sk);
      if (aliases.some((a) => hasToken(jobDescription, a))) {
        if (hasCandidateSkill(technicalSkills, combinedText, sk)) {
          matchingSkills.push(sk);
        } else {
          missingSkills.push(sk);
        }
      }
    });

    const jdTokens = jobDescription
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !["with", "have", "must", "that", "this", "from", "will", "your", "team", "work", "experience", "looking", "role"].includes(w));
    const uniqueJdWords = [...new Set(jdTokens)];

    uniqueJdWords.forEach((word) => {
      if (hasToken(combinedText, word)) {
        if (matchingKeywords.length < 15) matchingKeywords.push(word);
      } else if (missingKeywords.length < 15) {
        missingKeywords.push(word);
      }
    });

    const totalChecks = matchingSkills.length + missingSkills.length;
    const matchRatio = totalChecks > 0
      ? matchingSkills.length / totalChecks
      : (uniqueJdWords.length > 0 ? matchingKeywords.length / uniqueJdWords.length : 0);
    jdScore = Math.round(Math.min(100, Math.max(15, matchRatio * 100)));

    if (jdScore >= 75) {
      jdFeedback.push(`Strong alignment with target Job Description (${Math.round(matchRatio * 100)}% skill/keyword match).`);
    } else {
      jdIssues.push(`Job description match is ${jdScore}%. Missing target keywords: ${missingSkills.slice(0, 4).join(", ") || missingKeywords.slice(0, 4).join(", ")}.`);
    }
  } else {
    COMMON_TECH_SKILLS.forEach((sk) => {
      if (hasCandidateSkill(technicalSkills, combinedText, sk)) {
        matchingSkills.push(sk);
      }
    });
    matchedTechKWs.forEach((kw) => matchingKeywords.push(kw));
    jdFeedback.push("General ATS mode: scored against baseline standards (paste a Job Description for tailored matching).");
  }

  categories.jdRelevance = {
    score: jdScore,
    weight: 5,
    label: "Job Description Relevance",
    status: jdScore >= 80 ? "excellent" : jdScore >= 60 ? "good" : "needs_improvement",
    feedback: jdFeedback,
    issues: jdIssues,
  };

  // ==========================================
  // CALCULATE OVERALL WEIGHTED SCORE
  // ==========================================
  let totalWeightedScore = 0;
  let totalWeight = 0;

  Object.values(categories).forEach((cat) => {
    totalWeightedScore += cat.score * (cat.weight / 100);
    totalWeight += cat.weight;
  });

  const overallScore = Math.round(totalWeightedScore * (100 / totalWeight));

  // Synthesize top strengths & weaknesses
  Object.values(categories).forEach((cat) => {
    if (cat.score >= 85 && cat.feedback.length > 0) {
      strengths.push(`${cat.label}: ${cat.feedback[0]}`);
    }
    if (cat.score < 70 && cat.issues.length > 0) {
      weaknesses.push(`${cat.label}: ${cat.issues[0]}`);
    }
  });

  return {
    overallScore,
    categories,
    strengths: strengths.slice(0, 5),
    weaknesses: weaknesses.slice(0, 5),
    missingInformation,
    matchingSkills,
    missingSkills,
    matchingKeywords,
    missingKeywords,
    recommendations,
    disclaimer:
      "This ATS score is an estimated compatibility assessment based on modern applicant tracking algorithms and recruitment best practices, not an absolute guarantee from any specific employer system.",
  };
}
