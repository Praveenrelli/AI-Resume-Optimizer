export const COMMON_TECH_SKILLS = [
  "React", "Node.js", "TypeScript", "JavaScript", "Python", "Java", "AWS", "Docker", "Kubernetes",
  "PostgreSQL", "MongoDB", "SQL", "GraphQL", "CI/CD", "Redis", "Terraform", "Microservices",
  "Jest", "REST APIs", "Git", "GitHub", "HTML", "CSS", "Tailwind CSS", "Next.js", "Express",
  "FastAPI", "Django", "Spring Boot", "Pandas", "NumPy", "Scikit-learn", "Linux",
];

export const SKILL_ALIASES = {
  html: ["html", "html5"],
  css: ["css", "css3"],
  javascript: ["javascript", "js"],
  typescript: ["typescript", "ts"],
  react: ["react", "reactjs", "react.js"],
  "node.js": ["node.js", "nodejs", "node"],
  "next.js": ["next.js", "nextjs"],
  "rest apis": ["rest apis", "rest api", "restful apis", "restful api"],
  "tailwind css": ["tailwind css", "tailwindcss", "tailwind"],
};

export const escapeRegex = (s) => String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Matches a term on token boundaries (preserving symbols like C++, C#, Node.js
 * while treating sentence-ending periods as valid boundaries).
 */
export const hasToken = (text, term) => {
  const escaped = escapeRegex(term);
  return new RegExp(`(^|[^a-zA-Z0-9+#.])${escaped}(?=$|[^a-zA-Z0-9+#.]|\\.(?![a-zA-Z0-9]))`, "i").test(
    text || ""
  );
};

export const getSkillAliases = (skill) => {
  const lower = String(skill || "").trim().toLowerCase();
  return SKILL_ALIASES[lower] || [lower];
};

export const hasCandidateSkill = (candidateSkills = [], resumeBlob = "", skill = "") => {
  const normalizedSkills = candidateSkills.map((s) => String(s || "").trim().toLowerCase());
  const aliases = getSkillAliases(skill);
  return (
    normalizedSkills.some((cs) => aliases.includes(cs)) ||
    (resumeBlob ? aliases.some((alias) => hasToken(resumeBlob, alias)) : false)
  );
};

export const buildResumeSearchBlob = (resumeData = {}) =>
  [
    resumeData.headline,
    resumeData.summary,
    ...(resumeData.technicalSkills || []),
    ...(resumeData.softSkills || []),
    ...(resumeData.experiences || []).flatMap((e) => [
      e.jobTitle,
      e.companyName,
      e.keyResponsibilities,
      ...(e.bullets || []),
    ]),
    ...(resumeData.projects || []).flatMap((p) => [
      p.projectName,
      p.details,
      ...(p.bullets || []),
      ...(p.skills || []),
    ]),
    ...(resumeData.certifications || []).map((c) => `${c.certificationName} ${c.issuingOrganization}`),
    resumeData.rawText,
  ]
    .filter(Boolean)
    .join(" ");
