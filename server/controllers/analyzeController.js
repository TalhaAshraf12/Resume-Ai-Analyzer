const { parseSkills } = require("./parserController");

// ─── Rule-Based Scoring ──────────────────────────────────────────────────────

function scoreLength(text) {
  const words = text.trim().split(/\s+/).length;
  if (words >= 400 && words <= 800) return 25;
  if (words >= 200 && words < 400) return 18;
  if (words > 800) return 20;
  return 10;
}

function scoreSkills(skills) {
  if (skills.length >= 12) return 25;
  if (skills.length >= 8) return 20;
  if (skills.length >= 4) return 14;
  return 8;
}

function scoreFormatting(text) {
  let score = 0;
  const lower = text.toLowerCase();

  // Has email
  if (/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/.test(lower)) score += 5;
  // Has phone
  if (/\+?\d[\d\s\-().]{7,15}\d/.test(text)) score += 5;
  // Has section headers
  const sections = ["education","experience","skills","projects","objective","summary","achievements","certifications"];
  const found = sections.filter((s) => lower.includes(s));
  score += Math.min(found.length * 2, 10);
  // Reasonable line count
  const lines = text.split("\n").filter((l) => l.trim()).length;
  if (lines >= 15) score += 5;

  return Math.min(score, 25);
}

function scoreKeywords(text) {
  const lower = text.toLowerCase();
  const impactWords = ["developed","designed","implemented","built","improved","led","managed","created","achieved","delivered","optimized","launched","increased","reduced","automated"];
  const found = impactWords.filter((w) => lower.includes(w));
  return Math.min(found.length * 2, 25);
}

function generateSuggestions(text, skills, formattingScore, lengthScore) {
  const suggestions = [];
  const lower = text.toLowerCase();
  const words = text.trim().split(/\s+/).length;

  // Length suggestions
  if (words < 200) suggestions.push("📄 Your resume is too short. Add more details about your experience and projects.");
  if (words > 900) suggestions.push("✂️ Your resume is quite long. Try to keep it to 1-2 pages for maximum impact.");

  // Section checks
  if (!lower.includes("objective") && !lower.includes("summary")) suggestions.push("📝 Add a professional Summary or Objective section at the top.");
  if (!lower.includes("education")) suggestions.push("🎓 Add an Education section with your degree, university, and graduation year.");
  if (!lower.includes("experience") && !lower.includes("internship")) suggestions.push("💼 Add a Work Experience or Internship section.");
  if (!lower.includes("project") && !lower.includes("projects")) suggestions.push("🔨 Add a Projects section to showcase your technical work.");
  if (!lower.includes("certification") && !lower.includes("course")) suggestions.push("🏅 Consider adding Certifications or Online Courses.");

  // Skills suggestions
  if (skills.length < 5) suggestions.push("⚙️ Add more skills — include both technical and soft skills.");
  if (!lower.includes("github") && !lower.includes("linkedin")) suggestions.push("🔗 Add links to your GitHub and LinkedIn profiles.");

  // ATS tips
  suggestions.push("🤖 ATS Tip: Use standard section headings like 'Experience', 'Skills', 'Education' for better ATS compatibility.");
  suggestions.push("📐 ATS Tip: Avoid tables, columns, and graphics — they can confuse ATS systems.");
  suggestions.push("🎯 Use action verbs: Developed, Designed, Implemented, Led, Built, Improved.");

  // Contact info
  if (!/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/.test(lower)) suggestions.push("📧 Add your email address.");
  if (!/\+?\d[\d\s\-().]{7,15}\d/.test(text)) suggestions.push("📱 Add your phone number.");

  return suggestions;
}

// ─── OpenAI-based Analysis ────────────────────────────────────────────────────

async function analyzeWithOpenAI(resumeText, parsedData) {
  const OpenAI = require("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt = `You are a professional resume reviewer and career coach. Analyze the following resume and return a JSON response.

Resume Text:
"""
${resumeText.substring(0, 3000)}
"""

Respond ONLY with valid JSON in this exact format:
{
  "overallScore": <number 0-100>,
  "skillsScore": <number 0-100>,
  "formattingScore": <number 0-100>,
  "lengthScore": <number 0-100>,
  "suggestions": [<array of 6-10 specific improvement suggestions as strings>]
}`;

  const response = await client.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
    max_tokens: 800,
  });

  const content = response.choices[0].message.content.trim();
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No valid JSON from OpenAI");
  return JSON.parse(jsonMatch[0]);
}

// ─── Main Analyze Function ────────────────────────────────────────────────────

async function analyzeResume(resumeText, parsedData) {
  // Try OpenAI first if key is available
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here") {
    try {
      const result = await analyzeWithOpenAI(resumeText, parsedData);
      return { ...result, source: "openai" };
    } catch (err) {
      console.log("OpenAI analysis failed, falling back to rule-based:", err.message);
    }
  }

  // Rule-based fallback
  const skills = parsedData.skills || parseSkills(resumeText);
  const ls = scoreLength(resumeText);
  const ss = scoreSkills(skills);
  const fs = scoreFormatting(resumeText);
  const ks = scoreKeywords(resumeText);
  const overall = Math.min(ls + ss + fs + ks, 100);
  const suggestions = generateSuggestions(resumeText, skills, fs, ls);

  return {
    overallScore: overall,
    skillsScore: Math.min(Math.round((ss / 25) * 100), 100),
    formattingScore: Math.min(Math.round((fs / 25) * 100), 100),
    lengthScore: Math.min(Math.round((ls / 25) * 100), 100),
    suggestions,
    source: "rule-based",
  };
}

module.exports = { analyzeResume };
