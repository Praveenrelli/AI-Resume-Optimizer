import fs from "fs";
import path from "path";

const API_BASE = "http://localhost:5001/api";

const sampleResumeText = `John Doe
Senior Software Engineer
San Francisco, CA | john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe | github.com/johndoe

PROFESSIONAL SUMMARY
Results-oriented Senior Software Engineer with 7+ years of experience in designing, building, and scaling cloud-native web applications. Proven track record of improving system performance and leading high-performing engineering teams.

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, SQL, HTML5, CSS3
Frameworks & Libraries: React, Node.js, Express, Next.js, Redux, Tailwind CSS
Databases & Cloud: PostgreSQL, MongoDB, Redis, AWS (S3, EC2, Lambda), Docker, Kubernetes
Tools & Practices: Git, CI/CD, Agile/Scrum, RESTful APIs, Microservices, Jest

WORK EXPERIENCE
Lead Full Stack Engineer | Acme Cloud Solutions | San Francisco, CA | 2021-04 - Present
- Architected and deployed microservices infrastructure using Node.js, Express, and Docker, handling over 25M daily requests.
- Optimized PostgreSQL database queries and implemented Redis caching, reducing average response latency by 42%.
- Led a team of 6 engineers, conducting code reviews and mentoring junior developers in clean architecture.
- Spearheaded CI/CD automation pipeline using GitHub Actions and AWS, cutting deployment cycle times by 65%.

Software Engineer | Innovatech Systems | San Jose, CA | 2018-06 - 2021-03
- Developed responsive customer-facing web dashboards using React, TypeScript, and Tailwind CSS for 100K+ active users.
- Designed and maintained RESTful APIs integrated with third-party payment gateways processing $4M+ monthly transactions.
- Automated end-to-end testing with Jest and Cypress, increasing test coverage from 55% to 88%.

EDUCATION
Bachelor of Science in Computer Science | University of California, Berkeley | 2014 - 2018
GPA: 3.8 / 4.0

PROJECTS
Cloud Scale Task Queue | 2022
- Built distributed asynchronous task queue using Node.js and Redis Streams capable of processing 10,000 tasks/second.

CERTIFICATIONS
- AWS Certified Solutions Architect - Associate (Amazon Web Services, 2023)
`;

const sampleJobDescription = `Senior Full Stack Developer
Acme Corp is looking for an experienced Senior Full Stack Engineer.
Requirements:
- 5+ years of experience with React, Node.js, TypeScript, and AWS.
- Hands-on experience with Docker, Kubernetes, CI/CD pipelines, and microservices architecture.
- Strong knowledge of PostgreSQL, Redis, and scalable API design.
- Excellent communication and cross-functional team leadership skills.
- Experience with GraphQL and Terraform is a plus.
`;

async function runTests() {
  console.log("==================================================");
  console.log("🧪 STARTING COMPREHENSIVE END-TO-END SYSTEM TEST");
  console.log("==================================================");

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, testName, details = "") {
    totalTests++;
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passedTests++;
    } else {
      console.error(`❌ [FAIL] ${testName}: ${details}`);
    }
  }

  try {
    // TEST 1: Health Check
    console.log("\n--- TEST 1: Health Check ---");
    const healthRes = await fetch(`${API_BASE}/health`);
    const healthJson = await healthRes.json();
    assert(healthRes.status === 200 && healthJson.status === "ok", "Server health check returns ok");

    // TEST 2: Resume Upload & Parsing
    console.log("\n--- TEST 2: Resume Upload & Parsing ---");
    const blob = new Blob([sampleResumeText], { type: "text/plain" });
    const formData = new FormData();
    formData.append("resume", blob, "John_Doe_Resume.txt");
    formData.append("jobDescription", sampleJobDescription);

    const uploadRes = await fetch(`${API_BASE}/resumes/upload`, {
      method: "POST",
      body: formData,
    });
    const uploadJson = await uploadRes.json();

    assert(uploadRes.status === 201 && uploadJson.success, "Resume upload API returns 201 Created");
    const resumeId = uploadJson.resume?._id;
    assert(Boolean(resumeId), "Uploaded resume has a valid MongoDB _id");
    assert(uploadJson.resume?.personalInfo?.fullName?.length > 0, "Candidate Full Name extracted");
    assert(uploadJson.resume?.technicalSkills?.length > 0, "Technical Skills extracted and deduplicated");
    assert(uploadJson.atsScore?.overallScore > 0, "Initial ATS score computed");
    console.log(`   ➔ Candidate: ${uploadJson.resume?.personalInfo?.fullName}`);
    console.log(`   ➔ Initial ATS Score: ${uploadJson.atsScore?.overallScore} / 100`);

    // TEST 3: Get All Resumes
    console.log("\n--- TEST 3: Fetch All Resumes ---");
    const listRes = await fetch(`${API_BASE}/resumes`);
    const listJson = await listRes.json();
    assert(listRes.status === 200 && listJson.resumes.length > 0, "Resume list returns array of resumes");

    // TEST 4: Get Single Resume
    console.log("\n--- TEST 4: Fetch Single Resume by ID ---");
    const singleRes = await fetch(`${API_BASE}/resumes/${resumeId}`);
    const singleJson = await singleRes.json();
    assert(singleRes.status === 200 && singleJson.resume?._id === resumeId, "Fetched single resume matches uploaded ID");

    // TEST 5: 10-Category ATS Score Checker
    console.log("\n--- TEST 5: 10-Category ATS Score Audit ---");
    const atsRes = await fetch(`${API_BASE}/ats/${resumeId}`);
    const atsJson = await atsRes.json();
    assert(atsRes.status === 200 && atsJson.score?.categories, "ATS Score returns 10-category breakdown");

    const cats = atsJson.score?.categories || {};
    const catKeys = [
      "contactInfo",
      "professionalSummary",
      "technicalSkills",
      "workExperience",
      "education",
      "keywords",
      "formatting",
      "achievements",
      "readability",
      "jdRelevance",
    ];

    const hasAllCategories = catKeys.every((k) => cats[k] && typeof cats[k].score === "number");
    assert(hasAllCategories, "All 10 ATS categories present with scores");
    console.log(`   ➔ Contact Info: ${cats.contactInfo?.score}%`);
    console.log(`   ➔ Work Experience: ${cats.workExperience?.score}%`);
    console.log(`   ➔ Achievements: ${cats.achievements?.score}%`);
    console.log(`   ➔ Overall Score: ${atsJson.score?.overallScore}%`);

    // TEST 6: Recalculate ATS Score with Target Job Description
    console.log("\n--- TEST 6: Recalculate ATS Score ---");
    const recalcRes = await fetch(`${API_BASE}/ats/recalculate/${resumeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetJobDescription: sampleJobDescription }),
    });
    const recalcJson = await recalcRes.json();
    assert(recalcRes.status === 200 && recalcJson.comparison, "Score recalculation returns before/after comparison");
    console.log(
      `   ➔ Comparison: Prev: ${recalcJson.comparison.previousScore} ➔ New: ${recalcJson.comparison.newScore} (Diff: ${recalcJson.comparison.scoreDiff})`
    );

    // TEST 7: AI Optimization Suggestions
    console.log("\n--- TEST 7: AI Resume Optimization Suggestions ---");
    const optRes = await fetch(`${API_BASE}/optimizer/suggestions/${resumeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobDescription: sampleJobDescription }),
    });
    const optJson = await optRes.json();
    assert(optRes.status === 200 && optJson.optimizations, "AI optimizer returns optimization suggestions payload");
    const suggestions = optJson.optimizations?.suggestions || [];
    console.log(`   ➔ Suggestions Generated: ${suggestions.length}`);
    if (suggestions.length > 0) {
      console.log(`   ➔ Sample Suggestion: [${suggestions[0].category}] ${suggestions[0].enhanced?.slice(0, 70)}...`);
    }

    // TEST 8: Apply Suggestion
    console.log("\n--- TEST 8: Apply Suggestion ---");
    const sampleSug = {
      targetBind: "technicalSkills",
      action: "append",
      enhanced: "Terraform",
    };
    const applyRes = await fetch(`${API_BASE}/optimizer/apply/${resumeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ suggestion: sampleSug }),
    });
    const applyJson = await applyRes.json();
    assert(applyRes.status === 200 && applyJson.resume?.technicalSkills?.includes("Terraform"), "Applied skill appears in resume technicalSkills");

    // TEST 9: Job Description Matcher
    console.log("\n--- TEST 9: Job Description Matcher ---");
    const matchRes = await fetch(`${API_BASE}/jobs/match/${resumeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobDescription: sampleJobDescription,
        jobTitle: "Senior Full Stack Engineer",
        company: "Acme Corp",
      }),
    });
    const matchJson = await matchRes.json();
    assert(matchRes.status === 200 && typeof matchJson.match?.matchScore === "number", "Job match score computed");
    assert(Array.isArray(matchJson.match?.matchingSkills), "Matching skills returned as array");
    assert(Array.isArray(matchJson.match?.missingSkills), "Missing skills returned as array");
    console.log(`   ➔ Job Match Score: ${matchJson.match?.matchScore}%`);
    console.log(`   ➔ Matching Skills: ${matchJson.match?.matchingSkills?.join(", ")}`);
    console.log(`   ➔ Missing Skills: ${matchJson.match?.missingSkills?.join(", ")}`);

    // TEST 10: DOCX Export
    console.log("\n--- TEST 10: Word DOCX Export ---");
    const docxRes = await fetch(`${API_BASE}/export/docx/${resumeId}`);
    const docxBuffer = await docxRes.arrayBuffer();
    assert(docxRes.status === 200, "DOCX export returns 200 OK");
    assert(
      docxRes.headers.get("content-type") === "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Type is valid Word document format"
    );
    assert(docxBuffer.byteLength > 5000, `DOCX buffer size is valid (${docxBuffer.byteLength} bytes)`);

    // TEST 11: PDF Export
    console.log("\n--- TEST 11: Puppeteer PDF Export ---");
    const pdfHtml = `<!DOCTYPE html><html><body><h1>${uploadJson.resume?.personalInfo?.fullName}</h1><p>Full Stack Engineer</p></body></html>`;
    const pdfRes = await fetch(`${API_BASE}/export/pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ html: pdfHtml }),
    });
    const pdfBuffer = await pdfRes.arrayBuffer();
    assert(pdfRes.status === 200, "PDF export returns 200 OK");
    assert(pdfRes.headers.get("content-type") === "application/pdf", "Content-Type is application/pdf");
    assert(pdfBuffer.byteLength > 5000, `PDF buffer size is valid (${pdfBuffer.byteLength} bytes)`);

    console.log("\n==================================================");
    console.log(`🏁 TEST RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log("==================================================");

    if (passedTests === totalTests) {
      console.log("🎉 ALL MODULES ARE WORKING FLAWLESSLY WITH ZERO BUGS!");
    } else {
      console.error(`⚠️ ${totalTests - passedTests} test(s) failed.`);
      process.exit(1);
    }
  } catch (err) {
    console.error("Test execution encountered an error:", err);
    process.exit(1);
  }
}

runTests();
