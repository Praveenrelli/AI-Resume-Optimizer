# AI-Resume-Optimizer

An AI-Powered Resume Optimizer and comprehensive ATS Score Checker.

## Features
- **Smart Resume Parsing**: Extracts structured JSON from PDF, DOCX, DOC, and TXT without hallucination.
- **10-Category ATS Score Checker**: Detailed rubric evaluation covering Contact Info, Summary, Skills, Work Experience, Education, Keywords, Formatting, Achievements, Readability, and Relevance.
- **AI-Powered Resume Optimizer**: Tailors bullet points, adds missing keywords, enhances weak phrasing, and provides actionable suggestions.
- **Interactive Resume Builder & Editor**: Live A4 preview, dynamic section reordering, bullet editing, and instant PDF/DOCX downloads.
- **Job Description Matcher**: Side-by-side keyword and skill comparison against target job posts.
- **Score Recalculation Engine**: Live before-and-after score diff as optimizations are applied.

## Architecture
- **Frontend**: React, Tailwind CSS, Lucide Icons, Axios, Vite.
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, Multer, OpenAI/NVIDIA LLM API, `pdf-parse`, `mammoth`, `word-extractor`.
