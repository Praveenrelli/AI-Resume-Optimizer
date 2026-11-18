import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "./src/config/db.js";
import { Resume } from "./src/models/Resume.js";
import { parseResumeHeuristic } from "./src/services/aiParser.service.js";

async function reparseAll() {
  await connectDB();
  console.log("Connected to DB.");

  const resumes = await Resume.find({});
  console.log(`Found ${resumes.length} resumes to audit...`);

  for (const r of resumes) {
    if (r.rawText) {
      console.log(`Re-parsing: "${r.title}" (ID: ${r._id})...`);
      const parsed = parseResumeHeuristic(r.rawText);

      r.personalInfo = parsed.personalInfo;
      r.headline = parsed.headline || r.headline;
      r.summary = parsed.summary || r.summary;
      r.technicalSkills = parsed.technicalSkills.length > 0 ? parsed.technicalSkills : r.technicalSkills;
      r.softSkills = parsed.softSkills.length > 0 ? parsed.softSkills : r.softSkills;
      r.experiences = parsed.experiences.length > 0 ? parsed.experiences : r.experiences;
      r.education = parsed.education.length > 0 ? parsed.education : r.education;
      r.title = `${parsed.personalInfo.fullName || "Candidate"}'s Resume`;

      await r.save();
      console.log(`✓ Updated "${r.title}": ${r.experiences?.length || 0} experiences, ${r.technicalSkills?.length || 0} skills, ${r.education?.length || 0} education.`);
    }
  }

  console.log("All resumes re-parsed with complete sections!");
  process.exit(0);
}

reparseAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
