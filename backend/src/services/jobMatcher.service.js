import { callAIJson } from "../config/ai.js";
import {
  COMMON_TECH_SKILLS,
  getSkillAliases,
  hasToken,
  hasCandidateSkill,
  buildResumeSearchBlob,
} from "../utils/skillMatcher.js";

const jobMatcherPrompt = `You are a Senior Technical Recruiter and ATS Matching Specialist.
Compare the candidate's resume against the target Job Description and return a structured match evaluation.

EVALUATION CRITERIA:
1. Match Score (0 to 100): Calculated based on required vs. possessed hard skills, domain experience, and role alignment.
2. Matching Skills: Technical and domain skills present in both the resume and the job description.
3. Missing Skills: Required or highly preferred skills in the job description that are NOT found in the candidate's resume.
4. Matching Keywords: Domain concepts, methodologies (e.g. Agile, CI/CD, Microservices, Scalability).
5. Missing Keywords: Key industry terms from the JD absent in the candidate's text.
6. Experience Relevance: Analysis of candidate's past job titles, seniority, and domain fit for the target position.
7. Recommended Improvements: Specific, truthful steps the candidate can take to align their resume with this role.

OUTPUT FORMAT: Return ONLY valid JSON matching this schema:
{
  "matchScore": 78,
  "matchingSkills": ["JavaScript", "React", "Node.js", "REST APIs"],
  "missingSkills": ["GraphQL", "Docker", "AWS Lambda"],
  "matchingKeywords": ["Microservices", "Agile", "Unit Testing"],
  "missingKeywords": ["Kubernetes orchestration", "Terraform", "Event-driven architecture"],
  "experienceRelevance": {
    "score": 82,
    "analysis": "The candidate has strong full-stack frontend and API experience that aligns with 80% of the role requirements."
  },
  "recommendations": [
    "Highlight any hands-on exposure to Docker or cloud deployment workflows in your recent project bullets."
  ]
}`;

// Deterministic fallback matching engine
function generateFallbackJobMatch(resumeData, jobDescription, targetJobTitle = "") {
  const candidateSkills = resumeData.technicalSkills || [];
  const resumeBlob = buildResumeSearchBlob(resumeData);

  const matchingSkills = [];
  const missingSkills = [];

  COMMON_TECH_SKILLS.forEach((skill) => {
    const aliases = getSkillAliases(skill);
    const inJd = aliases.some((alias) => hasToken(jobDescription, alias));
    if (inJd) {
      if (hasCandidateSkill(candidateSkills, resumeBlob, skill)) {
        matchingSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    }
  });

  // Calculate score based on matched ratio
  const totalRelevantSkills = matchingSkills.length + missingSkills.length;
  let matchScore = 65;
  if (totalRelevantSkills > 0) {
    matchScore = Math.round((matchingSkills.length / totalRelevantSkills) * 100);
  }

  const domainKeywords = ["Agile", "RESTful APIs", "Microservices", "CI/CD", "Scalability", "Unit Testing", "Terraform", "Event-driven"];
  const matchingKeywords = [];
  const missingKeywords = [];
  domainKeywords.forEach((kw) => {
    if (hasToken(jobDescription, kw)) {
      if (hasToken(resumeBlob, kw)) {
        matchingKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }
  });

  const clampedScore = Math.max(20, Math.min(95, matchScore));
  const titleHint = targetJobTitle ? ` for ${targetJobTitle}` : "";

  return {
    matchScore: clampedScore,
    matchingSkills,
    missingSkills,
    matchingKeywords,
    missingKeywords,
    experienceRelevance: {
      score: Math.max(25, Math.min(95, clampedScore + 5)),
      analysis: `The candidate demonstrates alignment${titleHint} in core technologies (${matchingSkills.slice(0, 4).join(", ") || "core stack"}). Focus on highlighting missing keywords in project and experience bullet points.`,
    },
    recommendations: [
      `Incorporate missing skills (${missingSkills.slice(0, 3).join(", ") || "target keywords"}) if you have hands-on experience with them.`,
      "Tailor your headline and summary to closely mirror the exact target title from the job post.",
    ],
  };
}

export async function matchResumeWithJobDescription(resumeData, jobDescription, targetJobTitle = "") {
  try {
    const userPayload = {
      targetJobTitle,
      targetJobDescription: jobDescription,
      candidateHeadline: resumeData.headline,
      candidateSummary: resumeData.summary,
      candidateSkills: [...(resumeData.technicalSkills || []), ...(resumeData.softSkills || [])],
      candidateExperiences: resumeData.experiences?.map((e) => ({
        title: e.jobTitle,
        company: e.companyName,
        responsibilities: e.keyResponsibilities || e.bullets?.join("; "),
      })),
      projects: resumeData.projects?.map((p) => ({
        name: p.projectName,
        skills: p.skills,
        details: p.details || p.bullets?.join("; "),
      })),
    };

    const result = await callAIJson({
      systemPrompt: jobMatcherPrompt,
      userPrompt: `Compare this resume against the job description:\n\n${JSON.stringify(userPayload, null, 2)}`,
      temperature: 0.1,
    });

    const rawScore = Number(result.matchScore);
    const matchScore = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 50;
    const toStrArr = (arr) => (Array.isArray(arr) ? arr.map((x) => String(x || "").trim()).filter(Boolean) : []);
    const rel = result.experienceRelevance;
    const experienceRelevance =
      rel && typeof rel === "object"
        ? {
            score: Number.isFinite(Number(rel.score)) ? Math.max(0, Math.min(100, Math.round(Number(rel.score)))) : matchScore,
            analysis: typeof rel.analysis === "string" ? rel.analysis : "Standard experience match.",
          }
        : {
            score: matchScore,
            analysis: typeof rel === "string" ? rel : "Standard experience match.",
          };

    return {
      matchScore,
      matchingSkills: toStrArr(result.matchingSkills),
      missingSkills: toStrArr(result.missingSkills),
      matchingKeywords: toStrArr(result.matchingKeywords),
      missingKeywords: toStrArr(result.missingKeywords),
      experienceRelevance,
      recommendations: toStrArr(result.recommendations),
    };
  } catch (err) {
    console.warn("[AI Job Matcher] Falling back to deterministic matching engine:", err.message);
    return generateFallbackJobMatch(resumeData, jobDescription, targetJobTitle);
  }
}
