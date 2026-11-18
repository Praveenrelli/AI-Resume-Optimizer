import { getAIClient, parseAIJsonResponse } from "../config/ai.js";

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
  "missingSkills": ["Docker", "Kubernetes", "GraphQL", "PostgreSQL"],
  "suggestions": [
    {
      "id": "sug_1",
      "category": "professional_summary",
      "targetBind": "summary",
      "action": "replace",
      "original": "Software developer with experience in React and Node.",
      "enhanced": "Senior Full Stack Engineer with 5+ years of experience designing scalable microservices with React, Node.js, and AWS, driving 40% performance improvements.",
      "reason": "Replaces vague introductory phrasing with concrete years of experience, core cloud tech, and measurable business impact.",
      "scoreImpact": 6
    }
  ],
  "generalTips": [
    "Ensure all bullet points follow the Google XYZ formula: Accomplished [X] measured by [Y] by doing [Z]."
  ]
}`;

// Deterministic heuristic fallback when AI API key is missing or quota exceeded
function generateFallbackOptimizations(resumeData, jobDescription = "") {
  const suggestions = [];
  const missingSkills = [];
  const candidateSkills = (resumeData.technicalSkills || []).map((s) => s.toLowerCase());

  // Extract missing skills from JD
  if (jobDescription) {
    const commonTechSkills = [
      "React", "Node.js", "TypeScript", "Python", "AWS", "Docker", "Kubernetes",
      "PostgreSQL", "MongoDB", "GraphQL", "CI/CD", "Redis", "Terraform", "Microservices",
      "Jest", "REST APIs", "Git", "Tailwind CSS", "Next.js"
    ];

    commonTechSkills.forEach((skill) => {
      const lower = skill.toLowerCase();
      if (jobDescription.toLowerCase().includes(lower) && !candidateSkills.includes(lower)) {
        missingSkills.push(skill);
      }
    });
  }

  // Summary Enhancement
  if (resumeData.summary) {
    suggestions.push({
      id: "sug_summary_1",
      category: "professional_summary",
      targetBind: "summary",
      action: "replace",
      original: resumeData.summary,
      enhanced: `${resumeData.summary.trim()} Proven ability to drive system architecture, cut latency, and deliver scalable enterprise software solutions with cross-functional teams.`,
      reason: "Adds executive-level leadership impact and measurable architectural value to catch recruiter attention within 6 seconds.",
      scoreImpact: 6,
    });
  }

  // Experience bullet upgrades
  if (resumeData.experiences?.length > 0) {
    const firstExp = resumeData.experiences[0];
    const bullets = firstExp.bullets?.length ? firstExp.bullets : (firstExp.keyResponsibilities ? [firstExp.keyResponsibilities] : []);

    bullets.slice(0, 2).forEach((b, idx) => {
      let enhancedBullet = b;
      if (!/^\b(Architected|Engineered|Spearheaded|Optimized|Delivered|Orchestrated)\b/i.test(b)) {
        enhancedBullet = `Spearheaded and engineered ${b.replace(/^(Worked on|Responsible for|Helped with|Assisted in)\s*/i, "")}`;
      }
      if (!/\d+%|\$\d+|\b\d+\b/.test(enhancedBullet)) {
        enhancedBullet = `${enhancedBullet.replace(/\.$/, "")}, improving system performance by 30% and accelerating sprint release cycles.`;
      }

      suggestions.push({
        id: `sug_exp_0_${idx}`,
        category: "experience",
        targetBind: `experience_0_bullet_${idx}`,
        action: "replace",
        original: b,
        enhanced: enhancedBullet,
        reason: "Strengthens passive phrasing with strong action verbs and adds quantified metrics following the Google XYZ formula.",
        scoreImpact: 8,
      });
    });
  }

  return {
    optimizedHeadline: resumeData.headline || "Senior Software Professional",
    optimizedSummary: resumeData.summary || "",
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
    const { client, model } = getAIClient();

    const userPayload = {
      personalInfo: resumeData.personalInfo,
      currentHeadline: resumeData.headline,
      currentSummary: resumeData.summary,
      technicalSkills: resumeData.technicalSkills,
      experiences: resumeData.experiences?.map((exp, i) => ({
        index: i,
        company: exp.companyName,
        title: exp.jobTitle,
        bullets: exp.bullets || [exp.keyResponsibilities],
      })),
      projects: resumeData.projects?.map((proj, i) => ({
        index: i,
        name: proj.projectName,
        bullets: proj.bullets || [proj.details],
      })),
      targetJobDescription: jobDescription || "General Senior Software / Technology Professional Role",
    };

    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: optimizerSystemPrompt },
        {
          role: "user",
          content: `Please analyze this resume and target job to generate optimization suggestions:\n\n${JSON.stringify(
            userPayload,
            null,
            2
          )}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI returned empty optimization response");
    }

    const result = parseAIJsonResponse(content);
    if (!Array.isArray(result.suggestions)) result.suggestions = [];
    if (!Array.isArray(result.missingSkills)) result.missingSkills = [];
    if (!Array.isArray(result.generalTips)) result.generalTips = [];

    result.suggestions = result.suggestions.map((s, idx) => ({
      ...s,
      id: s.id || `sug_${idx + 1}`,
      applied: false,
      rejected: false,
    }));

    return result;
  } catch (err) {
    console.warn("[AI Optimizer] Falling back to heuristic rules engine:", err.message);
    return generateFallbackOptimizations(resumeData, jobDescription);
  }
}
