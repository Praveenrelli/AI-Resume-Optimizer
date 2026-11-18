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
  "projects": [
    {
      "projectName": "Cloud Inventory Management",
      "startDate": "2020-01",
      "endDate": "2020-06",
      "details": "Real-time inventory tracker built with React and GraphQL.",
      "bullets": [
        "Implemented real-time WebSocket syncing for live stock updates."
      ],
      "skills": ["React", "GraphQL", "WebSockets"]
    }
  ],
  "certifications": [
    {
      "certificationName": "AWS Certified Solutions Architect",
      "issuingOrganization": "Amazon Web Services",
      "issueDate": "2022-04",
      "credentialId": "AWS-123456",
      "credentialUrl": ""
    }
  ],
  "languages": ["English", "Spanish"]
}`;

export async function parseResumeWithAI(rawText) {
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
  if (!content) {
    throw new Error("AI returned empty response during resume parsing");
  }

  const parsed = parseAIJsonResponse(content);

  // Normalize and sanitize parsed data
  if (!parsed.personalInfo) parsed.personalInfo = {};
  if (!Array.isArray(parsed.technicalSkills)) parsed.technicalSkills = [];
  if (!Array.isArray(parsed.softSkills)) parsed.softSkills = [];
  if (!Array.isArray(parsed.experiences)) parsed.experiences = [];
  if (!Array.isArray(parsed.education)) parsed.education = [];
  if (!Array.isArray(parsed.projects)) parsed.projects = [];
  if (!Array.isArray(parsed.certifications)) parsed.certifications = [];
  if (!Array.isArray(parsed.languages)) parsed.languages = [];

  // Deduplicate skills (case-insensitive)
  const uniqueTech = [];
  const seenTech = new Set();
  parsed.technicalSkills.forEach((s) => {
    const trimmed = String(s || "").trim();
    if (trimmed && !seenTech.has(trimmed.toLowerCase())) {
      seenTech.add(trimmed.toLowerCase());
      uniqueTech.push(trimmed);
    }
  });
  parsed.technicalSkills = uniqueTech;

  return parsed;
}
