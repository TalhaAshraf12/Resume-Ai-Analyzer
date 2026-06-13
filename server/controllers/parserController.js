const fs = require("fs");
const path = require("path");

// Parse PDF using pdf-parse
async function extractFromPDF(filePath) {
  try {
    const pdfParse = require("pdf-parse");
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (err) {
    console.error("PDF parse error:", err.message);
    return "";
  }
}

// Parse DOCX using mammoth
async function extractFromDOCX(filePath) {
  try {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (err) {
    console.error("DOCX parse error:", err.message);
    return "";
  }
}

// Extract text based on file type
async function extractText(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  if (ext === ".pdf") return await extractFromPDF(filePath);
  if (ext === ".docx" || ext === ".doc") return await extractFromDOCX(filePath);
  return "";
}

// Parse name from text (look for patterns near the top)
function parseName(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 2);
  
  const forbiddenKeywords = [
    "resume", "curriculum", "vitae", "profile", "contact", "education", "skills", 
    "experience", "projects", "summary", "objective", "certifications", "languages", 
    "interests", "info", "portfolio", "university", "college", "school", "institute",
    "email", "phone", "mobile", "tel", "address", "linkedin", "github", "http", "www"
  ];
  
  const forbiddenStartWords = [
    "motivated", "seeking", "passionate", "student", "bachelor", "master", "phd", 
    "junior", "senior", "frontend", "backend", "software", "developer", "engineer", 
    "professional", "results-driven", "about", "with", "to", "apply", "opportunity"
  ];

  for (let i = 0; i < Math.min(35, lines.length); i++) {
    const line = lines[i];
    
    if (line.length < 3 || line.length > 40) continue;
    if (/\d/.test(line) || line.includes("@")) continue;
    
    const lower = line.toLowerCase();
    const normalized = lower.replace(/\s+/g, "");
    
    if (forbiddenKeywords.some(kw => normalized.includes(kw))) continue;
    
    const firstWord = lower.split(/[\s\-]+/)[0];
    if (forbiddenStartWords.some(w => firstWord.startsWith(w))) continue;
    
    const words = line.split(/[\s\-]+/);
    if (words.length < 2) continue; // Must be at least 2 words (e.g. First Last)
    
    const isTitleOrUpper = words.every(word => {
      if (word.length === 0) return true;
      if (["of", "and", "de", "di"].includes(word.toLowerCase())) return true;
      return /^[A-Z]/.test(word);
    });
    
    if (isTitleOrUpper) {
      return line;
    }
  }
  return "Not found";
}

// Parse email
function parseEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : "Not found";
}

// Parse phone
function parsePhone(text) {
  const match = text.match(/(\+?\d[\d\s\-().]{7,15}\d)/);
  return match ? match[0].trim() : "Not found";
}

// Extract skills using keyword list
const COMMON_SKILLS = [
  // Programming Languages
  "javascript","python","java","c++","c#","php","ruby","swift","kotlin","go","rust","typescript","scala","r","matlab",
  // Web
  "html","css","react","angular","vue","node.js","nodejs","express","django","flask","spring","laravel","nextjs","next.js",
  // Database
  "mongodb","mysql","postgresql","sqlite","redis","oracle","firebase","dynamodb","cassandra",
  // Cloud & DevOps
  "aws","azure","gcp","docker","kubernetes","jenkins","git","github","gitlab","ci/cd","linux","bash",
  // Data & AI
  "machine learning","deep learning","tensorflow","pytorch","keras","pandas","numpy","scikit-learn","nlp","computer vision","data analysis","tableau","power bi",
  // Mobile
  "android","ios","react native","flutter","xamarin",
  // Other
  "rest api","graphql","microservices","agile","scrum","jira","figma","photoshop","excel","word","communication","leadership","teamwork","problem solving",
  // Networking
  "networking","tcp/ip","cybersecurity","ethical hacking","penetration testing",
];

function parseSkills(text) {
  const lower = text.toLowerCase();
  const found = COMMON_SKILLS.filter((skill) => {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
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

// Extract education lines
function parseEducation(text) {
  const educationKeywords = ["bachelor","master","phd","b.sc","m.sc","b.e","m.e","b.tech","m.tech","mba","diploma","degree","university","college","institute","school","education","gpa","cgpa"];
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 5);
  const eduLines = [];
  for (const line of lines) {
    const lower = line.toLowerCase();
    const hasKeyword = educationKeywords.some((kw) => {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      return regex.test(lower);
    });
    if (hasKeyword) {
      eduLines.push(line);
      if (eduLines.length >= 5) break;
    }
  }
  return eduLines;
}

// Extract experience lines
function parseExperience(text) {
  const expKeywords = ["experience","worked","internship","company","position","role","job","employed","engineer","developer","manager","analyst","consultant","designed","developed","built","implemented","led","managed"];
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 5);
  const expLines = [];
  for (const line of lines) {
    const lower = line.toLowerCase();
    const hasKeyword = expKeywords.some((kw) => {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      return regex.test(lower);
    });
    if (hasKeyword) {
      expLines.push(line);
      if (expLines.length >= 8) break;
    }
  }
  return expLines;
}

// Helper function to reconstruct wrapped/truncated lines
function reconstructText(text) {
  const lines = text.split("\n").map(l => l.trim());
  const mergedLines = [];
  let currentLine = "";
  
  const continuationWords = new Set(["using", "and", "or", "in", "on", "at", "of", "to", "for", "with", "by", "the", "a", "an", "is", "are", "was", "were", "be", "been", "has", "have", "had", "from"]);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) {
      if (currentLine) {
        mergedLines.push(currentLine);
        currentLine = "";
      }
      continue;
    }

    if (!currentLine) {
      currentLine = line;
      continue;
    }

    const lastWordMatch = /[a-zA-Z]+$/.exec(currentLine);
    const endsWithContinuation = lastWordMatch && continuationWords.has(lastWordMatch[0].toLowerCase());

    const endsWithSentencePunct = /[.!?:]$/.test(currentLine);
    const startsWithBullet = /^([•\-\*\+\▪\◦]|\d+\.|\([a-zA-Z0-9]\)|[a-zA-Z0-9]\))/i.test(line);
    
    // Treat year ranges/dates (e.g. 2017-2019, 2021) as sentence-ending boundaries
    const endsWithYear = /\b(19|20)\d{2}\s*([–\-]\s*(present|continue|\b(19|20)\d{2}))?\s*$/i.test(currentLine);

    // Clean spaces/hyphens when checking if a line is a header
    const cleanCurrent = currentLine.replace(/[\s\-]+/g, "");
    const cleanLine = line.replace(/[\s\-]+/g, "");
    const isCurrentHeader = cleanCurrent.length < 25 && cleanCurrent === cleanCurrent.toUpperCase() && /[A-Z]/.test(cleanCurrent);
    const isLineHeader = cleanLine.length < 25 && cleanLine === cleanLine.toUpperCase() && /[A-Z]/.test(cleanLine);

    if ((endsWithSentencePunct || startsWithBullet || isCurrentHeader || isLineHeader || endsWithYear) && !endsWithContinuation) {
      mergedLines.push(currentLine);
      currentLine = line;
    } else {
      if (currentLine.endsWith("-")) {
        currentLine = currentLine.slice(0, -1) + line;
      } else {
        currentLine = currentLine + " " + line;
      }
    }
  }
  
  if (currentLine) {
    mergedLines.push(currentLine);
  }

  return mergedLines.join("\n");
}

function parseResume(text) {
  const reconstructed = reconstructText(text);
  return {
    name: parseName(text),
    email: parseEmail(text),
    phone: parsePhone(text),
    skills: parseSkills(text),
    education: parseEducation(reconstructed),
    experience: parseExperience(reconstructed),
  };
}

module.exports = { extractText, parseResume, parseSkills, COMMON_SKILLS };
