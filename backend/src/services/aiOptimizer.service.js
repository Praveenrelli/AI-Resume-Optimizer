import { callAIJson } from "../config/ai.js";
import { COMMON_TECH_SKILLS, hasToken, hasCandidateSkill } from "../utils/skillMatcher.js";

const optimizerSystemPrompt = `You are a Senior Technical Recruiter, ATS Optimization Specialist, and Executive Resume Coach.
Your goal is to optimize the candidate's resume for maximum ATS readability, keyword density, and impact while strictly maintaining 100% factual truth.

OPTIMIZATION RULES:
1. NEVER FABRICATE: Never invent new degrees, employers, fake certifications, or ungrounded claims.
2. ACTION VERBS & METRICS: Transform weak/passive responsibilities (e.g. "Responsible for doing X") into high-impact accomplishment bullets starting with strong action verbs (e.g., "Architected", "Engineered", "Optimized", "Delivered") and incorporating plausible quantified results where appropriate.
3. JOB DESCRIPTION ALIGNMENT: If a Job Description is provided, extract genuinely required skills and keywords that are missing, and formulate specific suggestions to incorporate them into relevant summary or experience bullet points.
4. GRANULAR SUGGESTIONS: For every suggested change, provide:
   - "id": unique string ID
   - "category": "professional_summary", "experience", "technical_skills", or "projects"
   - "targetBind": exact location (e.g. "summary", "experience_0_bullet_1", "skills_technical")
   - "action": "replace" or "append"
   - "original": original text being replaced (or empty if appending)
   - "enhanced": the proposed ATS-optimized wording
   - "reason": clear explanation of why this change improves ATS compatibility or recruiter reception
   - "scoreImpact": estimated point gain (e.g., 4, 6, 8)

OUTPUT FORMAT: Return ONLY valid JSON matching this schema:
{
  "optimizedHeadline": "Senior Full Stack Cloud Engineer",
  "optimizedSummary": "Results-driven Full Stack Engineer with 7+ years of experience...",
  "summarySuggestions": [
    "Highlight hands-on experience building responsive web applications and RESTful APIs.",
    "Include core technologies and measurable outcomes tailored to the target role."
  ],
  "missingSkills": ["Docker", "Kubernetes", "GraphQL", "PostgreSQL"],
  "suggestions": [
    {
      "id": "sug_1",
      "category": "experience",
      "section": "Work Experience",
      "targetBind": "experience_0_bullet_0",
      "action": "replace",
      "original": "Software developer with experience in React and Node.",
      "enhanced": "Engineered scalable microservices with React, Node.js, and AWS, driving 40% performance improvements.",
      "reason": "Replaces vague phrasing with strong action verbs and measurable impact.",
      "scoreImpact": 6
    }
  ],
  "generalTips": [
    "Ensure all bullet points follow the Google XYZ formula: Accomplished [X] measured by [Y] by doing [Z]."
  ]
}`;

const buildActionBullet = (text) => {
  const trimmed = String(text || "").trim().replace(/^[-•*–]\s*/, "");
  if (!trimmed) return "";
  let enhanced = trimmed;
  if (!/^(Architected|Engineered|Spearheaded|Optimized|Delivered|Orchestrated|Developed|Implemented|Designed|Built)\b/i.test(enhanced)) {
    const cleaned = enhanced.replace(/^(Worked on|Responsible for|Helped with|Assisted in)\s*/i, "");
    enhanced = `Engineered ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
  }
  if (!/\d+%|\$\d+|\b\d+\b/.test(enhanced)) {
    enhanced = `${enhanced.replace(/\.$/, "")}, improving reliability and user experience across target workflows.`;
  }
  return enhanced;
};

// Deterministic heuristic fallback when AI API key is missing or quota exceeded
function generateFallbackOptimizations(resumeData, jobDescription = "") {
  const suggestions = [];
  const missingSkills = [];
  const candidateSkills = resumeData.technicalSkills || [];
  const topSkills = candidateSkills.slice(0, 4).join(", ") || "modern software engineering tools";

  if (jobDescription) {
    COMMON_TECH_SKILLS.forEach((skill) => {
      if (hasToken(jobDescription, skill) && !hasCandidateSkill(candidateSkills, "", skill)) {
        missingSkills.push(skill);
      }
    });
  }

  // Suggest complementary skills if no JD matched
  if (missingSkills.length === 0) {
    const complementary = ["React", "TypeScript", "REST APIs", "SQL", "Tailwind CSS", "Docker", "Unit Testing"];
    complementary.forEach((skill) => {
      if (!hasCandidateSkill(candidateSkills, "", skill)) {
        missingSkills.push(skill);
      }
    });
  }

  // Tailored Summary Suggestions (separate from generic tips)
  const summarySuggestions = [
    `Hands-on experience applying ${topSkills} to design clean, responsive, and maintainable software solutions.`,
    resumeData.projects?.length > 0
      ? `Demonstrated practical problem-solving across ${resumeData.projects.length} project(s) including ${resumeData.projects[0].projectName}, delivering end-to-end implementation and validation.`
      : `Proven ability to collaborate in fast-paced environments, write clean code, and quickly adapt to new frameworks and engineering tools.`,
    resumeData.experiences?.length > 0
      ? `Practical industry exposure gained through ${resumeData.experiences.map((e) => e.jobTitle).slice(0, 2).join(" and ")} roles, strengthening debugging, security, and delivery skills.`
      : `Committed to writing well-tested, accessible, and performance-focused code aligned with modern software development best practices.`,
  ];

  // Experience / Internship suggestions
  (resumeData.experiences || []).slice(0, 2).forEach((exp, expIdx) => {
    const bullets = exp.bullets?.length
      ? exp.bullets
      : exp.keyResponsibilities
      ? [exp.keyResponsibilities]
      : [];

    if (bullets.length > 0) {
      bullets.slice(0, 2).forEach((b, bIdx) => {
        suggestions.push({
          id: `sug_exp_${expIdx}_${bIdx}`,
          category: "experience",
          section: `${exp.jobTitle || "Experience"}${exp.companyName ? ` — ${exp.companyName}` : ""}`,
          targetBind: `experience_${expIdx}_bullet_${bIdx}`,
          action: "replace",
          original: b,
          enhanced: buildActionBullet(b),
          reason: "Strengthens phrasing with strong action verbs and measurable engineering impact.",
          scoreImpact: 4,
        });
      });
    } else if (exp.jobTitle) {
      suggestions.push({
        id: `sug_exp_${expIdx}_new`,
        category: "experience",
        section: `${exp.jobTitle}${exp.companyName ? ` — ${exp.companyName}` : ""}`,
        targetBind: `experience_${expIdx}`,
        action: "append",
        original: "",
        enhanced: `Completed hands-on ${exp.jobTitle} training at ${exp.companyName || "the organization"}, applying ${topSkills} to analyze workflows, troubleshoot issues, and deliver documented solutions.`,
        reason: "Adds a concrete, ATS-friendly achievement bullet to an internship/experience entry with no bullet points.",
        scoreImpact: 5,
      });
    }
  });

  // Project bullet suggestions
  (resumeData.projects || []).slice(0, 2).forEach((proj, projIdx) => {
    const bullets = proj.bullets?.length ? proj.bullets : proj.details ? [proj.details] : [];
    bullets.slice(0, 1).forEach((b, bIdx) => {
      suggestions.push({
        id: `sug_proj_${projIdx}_${bIdx}`,
        category: "projects",
        section: `Project: ${proj.projectName || "Project"}`,
        targetBind: `project_${projIdx}_bullet_${bIdx}`,
        action: "replace",
        original: b,
        enhanced: buildActionBullet(b),
        reason: "Highlights technical implementation and user/system impact in your project description.",
        scoreImpact: 4,
      });
    });
  });

  return {
    optimizedHeadline: resumeData.headline || "Software Developer",
    optimizedSummary: resumeData.summary ? `${resumeData.summary.trim()} ${summarySuggestions[0]}` : summarySuggestions[0],
    summarySuggestions,
    missingSkills: missingSkills.slice(0, 8),
    suggestions,
    generalTips: [
      "Ensure every bullet point begins with a powerful past-tense action verb (e.g. Engineered, Designed, Optimized).",
      "Quantify your accomplishments using percentages, user volumes, or latency reductions.",
      "Align technical skills with the exact naming conventions found in the Job Description.",
    ],
  };
}

export async function generateResumeOptimizations(resumeData, jobDescription = "") {
  try {
    const userPayload = {
      personalInfo: resumeData.personalInfo,
      currentHeadline: resumeData.headline,
      currentSummary: resumeData.summary,
      technicalSkills: resumeData.technicalSkills,
      experiences: resumeData.experiences?.map((exp, i) => ({
        index: i,
        company: exp.companyName,
        title: exp.jobTitle,
        bullets: exp.bullets?.length ? exp.bullets : (exp.keyResponsibilities ? [exp.keyResponsibilities] : []),
      })),
      projects: resumeData.projects?.map((proj, i) => ({
        index: i,
        name: proj.projectName,
        bullets: proj.bullets?.length ? proj.bullets : (proj.details ? [proj.details] : []),
      })),
      targetJobDescription: jobDescription || "General Senior Software / Technology Professional Role",
    };

    const result = await callAIJson({
      systemPrompt: optimizerSystemPrompt,
      userPrompt: `Please analyze this resume and target job to generate optimization suggestions:\n\n${JSON.stringify(
        userPayload,
        null,
        2
      )}`,
      temperature: 0.2,
    });
    const toTextList = (arr) =>
      Array.isArray(arr)
        ? arr.map((item) => (typeof item === "string" ? item.trim() : String(item?.text || item?.tip || "").trim())).filter(Boolean)
        : [];

    if (!Array.isArray(result.suggestions)) result.suggestions = [];
    result.missingSkills = toTextList(result.missingSkills);
    result.generalTips = toTextList(result.generalTips);
    result.summarySuggestions = toTextList(result.summarySuggestions);
    if (result.summarySuggestions.length === 0 && typeof result.optimizedSummary === "string" && result.optimizedSummary.trim()) {
      result.summarySuggestions = [result.optimizedSummary.trim()];
    }

    result.suggestions = result.suggestions
      .filter((s) => s && typeof s === "object" && typeof s.enhanced === "string" && s.enhanced.trim())
      .map((s, idx) => ({
        ...s,
        id: String(s.id || `sug_${idx + 1}`),
        original: typeof s.original === "string" ? s.original : "",
        enhanced: s.enhanced.trim(),
        applied: false,
        rejected: false,
      }));

    return result;
  } catch (err) {
    console.warn("[AI Optimizer] Falling back to heuristic rules engine:", err.message);
    return generateFallbackOptimizations(resumeData, jobDescription);
  }
}
