const express = require("express");
const router = express.Router();
const { analyzeResume } = require("../controllers/analyzeController");
const Resume = require("../models/Resume");

// POST /api/analyze
router.post("/analyze", async (req, res) => {
  try {
    const { resumeText, parsedData, fileName, originalName } = req.body;
    if (!resumeText) return res.status(400).json({ error: "Resume text is required" });

    const analysis = await analyzeResume(resumeText, parsedData || {});

    // Save to MongoDB if connected
    try {
      const resume = new Resume({
        fileName: fileName || "unknown",
        originalName: originalName || "resume",
        extractedText: resumeText,
        parsedData: parsedData || {},
        analysis,
      });
      await resume.save();
    } catch (dbErr) {
      // MongoDB not connected — that's ok
    }

    res.json({ success: true, analysis });
  } catch (err) {
    console.error("Analyze error:", err);
    res.status(500).json({ error: err.message || "Analysis failed" });
  }
});

module.exports = router;
