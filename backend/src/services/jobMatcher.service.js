import { getAIClient, parseAIJsonResponse } from "../config/ai.js";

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
  const commonTechSkills = [
    "React", "Node.js", "TypeScript", "JavaScript", "Python", "AWS", "Docker", "Kubernetes",
    "PostgreSQL", "MongoDB", "GraphQL", "CI/CD", "Redis", "Terraform", "Microservices",
    "Jest", "REST APIs", "Git", "Tailwind CSS", "Next.js", "SQL", "HTML5", "CSS3"
  ];

  const candidateSkills = (resumeData.technicalSkills || []).map((s) => s.toLowerCase());
  const jdLower = (jobDescription || "").toLowerCase();

  const matchingSkills = [];
  const missingSkills = [];

  commonTechSkills.forEach((skill) => {
    const sLower = skill.toLowerCase();
    if (jdLower.includes(sLower)) {
      if (candidateSkills.includes(sLower)) {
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

  const matchingKeywords = ["Agile", "RESTful APIs", "Microservices", "CI/CD", "Scalability"].filter((k) =>
    jdLower.includes(k.toLowerCase())
  );
  const missingKeywords = ["Kubernetes orchestration", "Terraform", "Event-driven"].filter(
    (k) => jdLower.includes(k.toLowerCase()) && !matchingSkills.includes(k)
  );

  return {
    matchScore: Math.max(25, Math.min(95, matchScore)),
    matchingSkills,
    missingSkills,
    matchingKeywords,
    missingKeywords,
    experienceRelevance: {
      score: Math.max(30, Math.min(95, matchScore + 5)),
      analysis: `The candidate demonstrates strong alignment in core technologies (${matchingSkills.slice(0, 4).join(", ") || "core stack"}). Focus on highlighting the missing keywords in experience bullet points.`,
    },
    recommendations: [
      `Incorporate missing skills (${missingSkills.slice(0, 3).join(", ") || "target keywords"}) if you have hands-on experience with them.`,
      "Tailor your headline and summary to closely mirror the exact target title from the job post.",
    ],
  };
}

export async function matchResumeWithJobDescription(resumeData, jobDescription, targetJobTitle = "") {
  try {
    const { client, model } = getAIClient();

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

    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: jobMatcherPrompt },
        {
          role: "user",
          content: `Compare this resume against the job description:\n\n${JSON.stringify(userPayload, null, 2)}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI returned empty response for job match");
    }

    const result = parseAIJsonResponse(content);

    return {
      matchScore: Number(result.matchScore) || 50,
      matchingSkills: Array.isArray(result.matchingSkills) ? result.matchingSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
      matchingKeywords: Array.isArray(result.matchingKeywords) ? result.matchingKeywords : [],
      missingKeywords: Array.isArray(result.missingKeywords) ? result.missingKeywords : [],
      experienceRelevance: result.experienceRelevance || { score: 50, analysis: "Standard experience match." },
      recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
    };
  } catch (err) {
    console.warn("[AI Job Matcher] Falling back to deterministic matching engine:", err.message);
    return generateFallbackJobMatch(resumeData, jobDescription, targetJobTitle);
  }
}
