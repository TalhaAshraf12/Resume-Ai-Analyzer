const { COMMON_SKILLS } = require("./parserController");

// Extract skills from text
function extractSkillsFromText(text) {
  const lower = text.toLowerCase();
  const found = COMMON_SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "g");
    
    let match;
    let hasValidMatch = false;
    
    while ((match = regex.exec(lower)) !== null) {
      if (skill.length === 1) {
        const idx = match.index;
        const isLetter = (c) => c && /[a-z]/i.test(c);
        const prevIsSpaced = (idx >= 2 && lower[idx - 1] === ' ' && isLetter(lower[idx - 2]));
        const nextIsSpaced = (idx + 2 < lower.length && lower[idx + 1] === ' ' && isLetter(lower[idx + 2]));
        if (prevIsSpaced || nextIsSpaced) {
          continue;
        }
      }
      hasValidMatch = true;
      break;
    }
    
    return hasValidMatch;
  });
  return [...new Set(found)];
}

// Extract key bullet points or summary points from Job Description
function extractKeyPoints(jobDescription) {
  const lines = jobDescription
    .split("\n")
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const keyPoints = [];
  const headers = new Set(["responsibilities", "qualifications", "requirements", "skills", "about", "role", "description", "experience"]);

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (headers.has(lower) || (lower.endsWith(":") && lower.length < 20)) {
      continue;
    }

    if (line.includes(".") && line.length > 100) {
      const sentences = line
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim())
        .filter(s => s.length > 10);
      for (const sentence of sentences) {
        keyPoints.push(sentence);
      }
    } else {
      keyPoints.push(line);
    }
  }

  return keyPoints.slice(0, 10); // Limit to top 10 bullet points
}

function matchResumeWithJob(resumeText, jobDescription) {
  if (!resumeText || !jobDescription) {
    return { matchPercentage: 0, matchingSkills: [], missingSkills: [], requiredSkills: [], keyPoints: [] };
  }

  const resumeSkills = extractSkillsFromText(resumeText);
  const requiredSkills = extractSkillsFromText(jobDescription);

  const matchingSkills = requiredSkills.filter(s => resumeSkills.includes(s));
  const missingSkills = requiredSkills.filter(s => !resumeSkills.includes(s));
  const keyPoints = extractKeyPoints(jobDescription);

  const matchPercentage = requiredSkills.length > 0
    ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
    : 0;

  return {
    matchPercentage,
    matchingSkills,
    missingSkills,
    requiredSkills,
    keyPoints,
  };
}

module.exports = { matchResumeWithJob };
