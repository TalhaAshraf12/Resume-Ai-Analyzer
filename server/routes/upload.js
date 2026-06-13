const express = require("express");
const router = express.Router();
const path = require("path");
const upload = require("../middleware/upload");
const { extractText, parseResume } = require("../controllers/parserController");

// POST /api/upload
router.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = req.file.path;
    const originalName = req.file.originalname;

    // Extract text from PDF/DOCX
    const extractedText = await extractText(filePath, originalName);
    const parsedData = parseResume(extractedText);

    res.json({
      success: true,
      fileName: req.file.filename,
      originalName,
      fileSize: req.file.size,
      extractedText,
      parsedData,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message || "Upload failed" });
  }
});

module.exports = router;
