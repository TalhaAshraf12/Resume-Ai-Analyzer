const express = require("express");
const router = express.Router();
const Resume = require("../models/Resume");

// GET /api/history
router.get("/history", async (req, res) => {
  try {
    const resumes = await Resume.find({}, "-extractedText")
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, resumes });
  } catch (err) {
    res.json({ success: true, resumes: [], message: "MongoDB not connected" });
  }
});

// DELETE /api/history/:id
router.delete("/history/:id", async (req, res) => {
  try {
    await Resume.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

module.exports = router;
