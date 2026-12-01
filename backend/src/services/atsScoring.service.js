// 10-Category Comprehensive ATS Scoring Engine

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
  // 4. WORK EXPERIENCE (Weight: 15%)
  // ==========================================
  let expScore = 0;
  const expFeedback = [];
  const expIssues = [];

  if (experiences.length === 0) {
    expScore = 20;
    expIssues.push("No work experience entries detected. Add your professional history with job titles, companies, and dates.");
    missingInformation.push("Work Experience History");
  } else {
    expScore += Math.min(40, experiences.length * 20); // up to 40 for 2+ roles
    expFeedback.push(`${experiences.length} work experience role(s) structured properly.`);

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
      expScore += 25;
      expFeedback.push("Employment dates and chronologies provided.");
    } else {
      expIssues.push("One or more experience entries is missing start or end dates.");
    }

    if (hasResponsibilities && totalBullets >= experiences.length * 2) {
      expScore += 35;
      expFeedback.push(`Contains detailed bullet points (${totalBullets} bullets across roles).`);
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
    label: "Work Experience",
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
  // 6. KEYWORDS & INDUSTRY TERMINOLOGY (Weight: 10%)
  // ==========================================
  let kwScore = 70;
  const kwFeedback = [];
  const kwIssues = [];

  // Count domain keywords
  const combinedText = (rawText || JSON.stringify(resumeData)).toLowerCase();
  const commonTechKWs = [
    "api", "database", "cloud", "agile", "architecture", "microservices", "testing",
    "git", "ci/cd", "deployment", "scalable", "performance", "security", "optimization"
  ];
  const matchedTechKWs = commonTechKWs.filter((kw) => combinedText.includes(kw));

  if (matchedTechKWs.length >= 8) {
    kwScore = 95;
    kwFeedback.push(`Strong industry terminology density (${matchedTechKWs.length} core domain terms detected).`);
  } else if (matchedTechKWs.length >= 4) {
    kwScore = 80;
    kwFeedback.push("Moderate domain keyword coverage.");
  } else {
    kwScore = 55;
    kwIssues.push("Low frequency of industry standard terms (e.g. CI/CD, APIs, Cloud, Database, Architecture).");
  }

  categories.keywords = {
    score: kwScore,
    weight: 10,
    label: "Keywords & Terminology",
    status: kwScore >= 80 ? "excellent" : kwScore >= 60 ? "good" : "needs_improvement",
    feedback: kwFeedback,
    issues: kwIssues,
  };

  // ==========================================
  // 7. RESUME FORMATTING (Weight: 10%)
  // ==========================================
  let formatScore = 85;
  const formatFeedback = ["Standard standard section headings recognized by ATS parsers."];
  const formatIssues = [];

  if (rawText.length > 15000) {
    formatScore -= 20;
    formatIssues.push("Resume is overly long (more than 3-4 dense pages). Try streamlining to 1-2 pages.");
  } else {
    formatFeedback.push("Document length is well within standard limits for fast ATS parsing.");
  }

  // Check section coverage
  let recognizedSections = 0;
  if (personalInfo.fullName) recognizedSections++;
  if (summary) recognizedSections++;
  if (technicalSkills.length > 0) recognizedSections++;
  if (experiences.length > 0) recognizedSections++;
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
    weight: 10,
    label: "Resume Formatting",
    status: formatScore >= 80 ? "excellent" : formatScore >= 60 ? "good" : "needs_improvement",
    feedback: formatFeedback,
    issues: formatIssues,
  };

  // ==========================================
  // 8. ACHIEVEMENTS & QUANTIFIABLE RESULTS (Weight: 10%)
  // ==========================================
  let achScore = 40;
  const achFeedback = [];
  const achIssues = [];

  // Check for numbers, percentages, metrics ($2M, 35%, 10x, 500 users)
  const metricRegex = /(\b\d+%\b|\$\d+[\d,.]*[kKmMbB]?|\b\d+\s*(?:ms|seconds|minutes|hours|days|x|users|clients|engineers|members|projects|requests|transactions)\b)/gi;
  const matches = (rawText || JSON.stringify(experiences)).match(metricRegex) || [];

  if (matches.length >= 6) {
    achScore = 95;
    achFeedback.push(`Outstanding use of quantified achievements (${matches.length} metric points detected).`);
  } else if (matches.length >= 3) {
    achScore = 75;
    achFeedback.push(`Found ${matches.length} measurable metrics in your experience.`);
  } else {
    achScore = 45;
    achIssues.push("Few or no measurable metrics detected (e.g., '% improvement', '$ saved', 'X users served').");
    recommendations.push({
      section: "Achievements",
      priority: "high",
      tip: "Quantify your achievements using the XYZ formula: 'Accomplished [X] as measured by [Y] by doing [Z]'.",
    });
  }

  categories.achievements = {
    score: achScore,
    weight: 10,
    label: "Quantifiable Achievements",
    status: achScore >= 80 ? "excellent" : achScore >= 60 ? "good" : "needs_improvement",
    feedback: achFeedback,
    issues: achIssues,
  };

  // ==========================================
  // 9. READABILITY & ACTION VERBS (Weight: 5%)
  // ==========================================
  let readScore = 80;
  const readFeedback = [];
  const readIssues = [];

  // Check for strong action verbs
  const actionVerbs = [
    "designed", "developed", "architected", "engineered", "implemented", "delivered",
    "spearheaded", "optimized", "orchestrated", "reduced", "increased", "led", "managed"
  ];
  const foundVerbs = actionVerbs.filter((v) => combinedText.includes(v));

  if (foundVerbs.length >= 6) {
    readScore = 95;
    readFeedback.push(`High density of strong action verbs (${foundVerbs.slice(0, 5).join(", ")}, etc.).`);
  } else {
    readScore = 65;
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
  // 10. JOB DESCRIPTION RELEVANCE (Weight: 5%)
  // ==========================================
  let jdScore = 75; // baseline standard if no JD provided
  const jdFeedback = [];
  const jdIssues = [];

  if (jobDescription && jobDescription.trim().length > 30) {
    const jdTokens = jobDescription
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const uniqueJdWords = [...new Set(jdTokens)];

    let matchCount = 0;
    uniqueJdWords.forEach((word) => {
      if (combinedText.includes(word)) matchCount++;
    });

    const matchRatio = uniqueJdWords.length > 0 ? matchCount / uniqueJdWords.length : 0;
    jdScore = Math.round(Math.min(100, matchRatio * 150)); // scaled

    if (jdScore >= 75) {
      jdFeedback.push(`Strong alignment with target Job Description keywords (${Math.round(matchRatio * 100)}% match).`);
    } else {
      jdIssues.push(`Job description match is modest (${jdScore}%). Missing specific keywords mentioned in the job post.`);
    }
  } else {
    jdFeedback.push("Scored against industry-wide baseline ATS standards (attach a Job Description for tailored matching).");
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
    recommendations,
    disclaimer:
      "This ATS score is an estimated compatibility assessment based on modern applicant tracking algorithms and recruitment best practices, not an absolute guarantee from any specific employer system.",
  };
}
