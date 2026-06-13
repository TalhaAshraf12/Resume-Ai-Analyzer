import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useResume } from "../utils/ResumeContext";
import { uploadResume, analyzeResume, matchResume } from "../utils/api";

const STEPS = ["Upload Resume", "Add Job Description", "Analyzing..."];

export default function HomePage() {
  const navigate = useNavigate();
  const { setResumeData, setAnalysis, setMatchData, setLoading, setError } = useResume();
  const fileRef = useRef(null);

  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [step, setStep] = useState(0); // 0=upload, 1=job desc, 2=analyzing
  const [progress, setProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["pdf", "docx", "doc"].includes(ext)) {
      setLocalError("Only PDF and DOCX files are supported.");
      return;
    }
    setLocalError("");
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const runAnalysis = async () => {
    if (!file) return;
    setLocalError("");
    setStep(2);
    setLoading(true);
    setProgress(10);

    try {
      // 1. Upload
      const uploadRes = await uploadResume(file, setUploadProgress);
      const { extractedText, parsedData, fileName, originalName } = uploadRes.data;
      setProgress(35);
      setResumeData({ extractedText, parsedData, fileName, originalName, originalFile: file.name });

      // 2. Analyze
      const analyzeRes = await analyzeResume(extractedText, parsedData, fileName, originalName);
      setAnalysis(analyzeRes.data.analysis);
      setProgress(65);

      // 3. Match (if job desc provided)
      if (jobDesc.trim()) {
        const matchRes = await matchResume(extractedText, jobDesc, fileName);
        setMatchData(matchRes.data);
      }
      setProgress(100);

      setTimeout(() => navigate("/results"), 600);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Something went wrong";
      setLocalError(msg);
      setError(msg);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 65px)", padding: "60px 24px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        {/* Hero */}
        <div className="fade-up" style={{ textAlign: "center", marginBottom: 56 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(160, 240, 64, 0.1)",
              border: "1px solid rgba(160, 240, 64, 0.2)",
              borderRadius: 100,
              padding: "6px 16px",
              marginBottom: 24,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#a0f040", display: "block", animation: "pulse-acid 2s infinite" }} />
            <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#a0f040", letterSpacing: "0.1em" }}>
              AI-POWERED ANALYSIS
            </span>
          </div>

          <h1
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              fontSize: "clamp(36px, 5vw, 52px)",
              lineHeight: 1.1,
              marginBottom: 16,
              color: "#e8e8f8",
            }}
          >
            Get Your Resume{" "}
            <span className="shimmer-text">Score-Ready</span>
          </h1>
          <p style={{ color: "#6868a8", fontSize: 17, lineHeight: 1.7, maxWidth: 480, margin: "0 auto" }}>
            Upload your resume, paste a job description, and get instant AI-powered analysis with actionable improvement tips.
          </p>
        </div>

        {/* Upload Card */}
        <div className="card fade-up-1" style={{ padding: 8, marginBottom: 16 }}>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
            style={{
              border: `2px dashed ${dragging ? "#a0f040" : file ? "rgba(160,240,64,0.4)" : "rgba(255,255,255,0.08)"}`,
              borderRadius: 12,
              padding: "40px 24px",
              textAlign: "center",
              cursor: "pointer",
              transition: "all 0.2s ease",
              background: dragging ? "rgba(160,240,64,0.04)" : "transparent",
            }}
          >
            <input ref={fileRef} type="file" accept=".pdf,.docx,.doc" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />

            {file ? (
              <div>
                <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#a0f040", fontSize: 16, marginBottom: 4 }}>
                  {file.name}
                </div>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5050a0" }}>
                  {(file.size / 1024).toFixed(1)} KB · Click to change
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
                <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#c0c0e0", fontSize: 18, marginBottom: 8 }}>
                  Drop your resume here
                </div>
                <div style={{ color: "#4848a0", fontSize: 13 }}>
                  or click to browse · PDF or DOCX · Max 10MB
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Job Description */}
        <div className="card fade-up-2" style={{ padding: 24, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 18 }}>💼</span>
            <div>
              <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#e0e0f0", fontSize: 15 }}>
                Job Description
              </div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#5050a0" }}>
                OPTIONAL · improves match analysis
              </div>
            </div>
          </div>
          <textarea
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            placeholder="Paste the job description here to see how well your resume matches the role...&#10;&#10;Example: We are looking for a Software Engineer with experience in React, Node.js, and MongoDB..."
            rows={6}
            style={{
              width: "100%",
              background: "rgba(10, 10, 46, 0.6)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 10,
              color: "#c0c0e0",
              fontFamily: "DM Sans, sans-serif",
              fontSize: 14,
              lineHeight: 1.6,
              padding: "14px 16px",
              resize: "vertical",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(160,240,64,0.3)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.07)")}
          />
          {jobDesc && (
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#4040a0", marginTop: 8 }}>
              {jobDesc.split(/\s+/).filter(Boolean).length} words
            </div>
          )}
        </div>

        {/* Error */}
        {localError && (
          <div
            className="fade-up"
            style={{
              background: "rgba(255, 61, 113, 0.1)",
              border: "1px solid rgba(255, 61, 113, 0.3)",
              borderRadius: 10,
              padding: "12px 16px",
              marginBottom: 16,
              color: "#ff6b9d",
              fontFamily: "DM Sans, sans-serif",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            ⚠️ {localError}
          </div>
        )}

        {/* Analyze Button */}
        {step < 2 ? (
          <button
            className="btn-primary fade-up-3"
            onClick={runAnalysis}
            disabled={!file}
            style={{ width: "100%", padding: "16px 24px", fontSize: 16, letterSpacing: "0.02em" }}
          >
            {file ? "🚀 Analyze My Resume" : "📄 Upload a Resume First"}
          </button>
        ) : (
          <div className="card fade-up" style={{ padding: 24, textAlign: "center" }}>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#a0f040", fontSize: 16, marginBottom: 16 }}>
              Analyzing your resume...
            </div>
            <div className="progress-bar-track" style={{ height: 6, marginBottom: 8 }}>
              <div
                className="progress-bar-fill"
                style={{ width: `${progress}%`, background: "linear-gradient(90deg, #a0f040, #60b010)" }}
              />
            </div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5050a0" }}>
              {progress < 35 ? "Extracting text..." : progress < 65 ? "Running AI analysis..." : progress < 90 ? "Matching keywords..." : "Almost done!"}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="fade-up-4" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 32 }}>
          {[
            { icon: "🎯", label: "Resume Score", desc: "0–100 quality score" },
            { icon: "🔍", label: "Skills Match", desc: "vs. job requirements" },
            { icon: "💡", label: "Smart Tips", desc: "ATS optimization" },
          ].map(({ icon, label, desc }) => (
            <div
              key={label}
              style={{
                background: "rgba(18,18,64,0.5)",
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: 12,
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 13, color: "#c0c0e0", marginBottom: 4 }}>{label}</div>
              <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 11, color: "#4848a0" }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
