const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    extractedText: { type: String, default: "" },
    parsedData: {
      name: String,
      email: String,
      phone: String,
      skills: [String],
      education: [String],
      experience: [String],
    },
    analysis: {
      overallScore: Number,
      skillsScore: Number,
      formattingScore: Number,
      lengthScore: Number,
      suggestions: [String],
    },
    jobMatch: {
      jobDescription: String,
      matchPercentage: Number,
      matchingKeywords: [String],
      missingKeywords: [String],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
