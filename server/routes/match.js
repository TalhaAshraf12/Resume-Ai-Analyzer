const express = require("express");
const router = express.Router();
const { matchResumeWithJob } = require("../controllers/matchController");
const Resume = require("../models/Resume");

// POST /api/match
router.post("/match", async (req, res) => {
  try {
    const { resumeText, jobDescription, fileName } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Resume text and job description are required" });
    }

    const matchResult = matchResumeWithJob(resumeText, jobDescription);

    // Update MongoDB record if connected
    try {
      if (fileName) {
        await Resume.findOneAndUpdate(
          { fileName },
          { jobMatch: { jobDescription, ...matchResult } },
          { upsert: false }
        );
      }
    } catch (dbErr) {
      // MongoDB not connected — ok
    }

    res.json({ success: true, ...matchResult });
  } catch (err) {
    console.error("Match error:", err);
    res.status(500).json({ error: err.message || "Match failed" });
  }
});

module.exports = router;
