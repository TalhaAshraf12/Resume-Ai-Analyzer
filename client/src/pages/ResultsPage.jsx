import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useResume } from "../utils/ResumeContext";
import ScoreRing from "../components/ScoreRing";
import ProgressBar from "../components/ProgressBar";

export default function ResultsPage() {
  const navigate = useNavigate();
  const { resumeData, analysis, matchData } = useResume();

  useEffect(() => {
    if (!resumeData || !analysis) navigate("/");
  }, [resumeData, analysis]);

  if (!resumeData || !analysis) return null;

  const { parsedData, originalFile } = resumeData;

  const getLabel = (score) => {
    if (score >= 80) return { text: "Excellent", color: "#a0f040" };
    if (score >= 65) return { text: "Good", color: "#60c030" };
    if (score >= 45) return { text: "Average", color: "#fbbf24" };
    return { text: "Needs Work", color: "#ff6b9d" };
  };
  const label = getLabel(analysis.overallScore);

  return (
    <div style={{ minHeight: "calc(100vh - 65px)", padding: "48px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom: 40, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5050a0", marginBottom: 8, letterSpacing: "0.1em" }}>
              ANALYSIS COMPLETE
            </div>
            <h1 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 32, color: "#e0e0f0", lineHeight: 1.1 }}>
              Resume Results
            </h1>
            <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#4848a0", marginTop: 6 }}>
              {originalFile}
            </div>
          </div>
          <button
            className="btn-secondary"
            onClick={() => navigate("/")}
            style={{ padding: "10px 20px", fontSize: 14 }}
          >
            ← Analyze Another
          </button>
        </div>

        {/* Score Overview */}
        <div className="card fade-up-1" style={{ padding: 32, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 40, flexWrap: "wrap" }}>
            <div>
              <ScoreRing score={analysis.overallScore} size={140} label="Overall Score" />
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span
                  style={{
                    fontFamily: "Syne, sans-serif",
                    fontWeight: 800,
                    fontSize: 28,
                    color: label.color,
                  }}
                >
                  {label.text}
                </span>
                <span
                  style={{
                    background: `${label.color}20`,
                    border: `1px solid ${label.color}40`,
                    color: label.color,
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: 10,
                    padding: "3px 10px",
                    borderRadius: 6,
                  }}
                >
                  {analysis.source === "openai" ? "AI POWERED" : "RULE-BASED"}
                </span>
              </div>
              <p style={{ color: "#6060a0", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
                Your resume scored <strong style={{ color: "#a0f040" }}>{analysis.overallScore}/100</strong>.{" "}
                {analysis.overallScore >= 75
                  ? "Great job! Minor tweaks can push it to the top."
                  : analysis.overallScore >= 50
                  ? "Solid foundation. Apply the suggestions below to significantly improve."
                  : "Several improvements are needed. Follow the tips below to boost your score."}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {[
                  { label: "Skills", value: analysis.skillsScore },
                  { label: "Format", value: analysis.formattingScore },
                  { label: "Length", value: analysis.lengthScore },
                ].map(({ label: l, value }) => (
                  <div
                    key={l}
                    style={{
                      background: "rgba(10,10,46,0.6)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      borderRadius: 10,
                      padding: "12px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 22, color: value >= 75 ? "#a0f040" : value >= 50 ? "#fbbf24" : "#ff6b9d" }}>
                      {value}
                    </div>
                    <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "#4040a0", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {l}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          {/* Parsed Info */}
          <div className="card fade-up-2" style={{ padding: 24 }}>
            <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 16, color: "#e0e0f0", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <span>👤</span> Parsed Information
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { label: "Name", value: parsedData?.name },
                { label: "Email", value: parsedData?.email },
                { label: "Phone", value: parsedData?.phone },
              ].map(({ label: l, value }) => (
                <div key={l} style={{ display: "flex", gap: 12 }}>
                  <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#4040a0", width: 50, flexShrink: 0, paddingTop: 2 }}>{l}</span>
                  <span style={{ fontFamily: "DM Sans, sans-serif", fontSize: 14, color: value && value !== "Not found" ? "#c0c0e0" : "#303060" }}>
                    {value || "Not found"}
                  </span>
                </div>
              ))}
            </div>

            {/* Skills */}
            {parsedData?.skills?.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#4040a0", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Detected Skills ({parsedData.skills.length})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {parsedData.skills.map((s) => (
                    <span key={s} className="tag tag-skill">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Score Breakdown */}
          <div className="card fade-up-2" style={{ padding: 24 }}>
            <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 16, color: "#e0e0f0", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <span>📊</span> Score Breakdown
            </h2>
            <ProgressBar value={analysis.overallScore} label="Overall Score" />
            <ProgressBar value={analysis.skillsScore} label="Skills Coverage" />
            <ProgressBar value={analysis.formattingScore} label="Formatting" />
            <ProgressBar value={analysis.lengthScore} label="Content Length" />
            {matchData && <ProgressBar value={matchData.matchPercentage} label="Job Match" />}
          </div>
        </div>

        {/* Job Match Section */}
        {matchData && (
          <div className="card fade-up-3" style={{ padding: 24, marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 16, color: "#e0e0f0", display: "flex", alignItems: "center", gap: 8 }}>
                <span>🎯</span> Job Description Match
              </h2>
              <div
                style={{
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 800,
                  fontSize: 28,
                  color: matchData.matchPercentage >= 60 ? "#a0f040" : matchData.matchPercentage >= 35 ? "#fbbf24" : "#ff6b9d",
                }}
              >
                {matchData.matchPercentage}% Match
              </div>
            </div>

            {/* Extracted JD Key Requirements */}
            {matchData.keyPoints && matchData.keyPoints.length > 0 && (
              <div style={{ marginBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 20 }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#a0a0f0", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                  📋 Key Job Requirements
                </div>
                <ul style={{ paddingLeft: 18, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                  {matchData.keyPoints.map((point, index) => (
                    <li key={index} style={{ fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#9090c0", lineHeight: 1.5 }}>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#34d399", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                  ✓ Skills You Have ({(matchData.matchingSkills || matchData.matchingKeywords)?.length || 0})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(matchData.matchingSkills || matchData.matchingKeywords)?.map((k) => (
                    <span key={k} className="tag tag-match">{k}</span>
                  ))}
                  {!(matchData.matchingSkills || matchData.matchingKeywords)?.length && (
                    <span style={{ color: "#3030a0", fontSize: 13 }}>No matching skills found</span>
                  )}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#ff6b9d", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                  ✗ Missing Required Skills ({(matchData.missingSkills || matchData.missingKeywords)?.length || 0})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(matchData.missingSkills || matchData.missingKeywords)?.slice(0, 15).map((k) => (
                    <span key={k} className="tag tag-missing">{k}</span>
                  ))}
                  {!(matchData.missingSkills || matchData.missingKeywords)?.length && (
                    <span style={{ color: "#3030a0", fontSize: 13 }}>No missing skills</span>
                  )}
                </div>
              </div>
            </div>

            {matchData.requiredSkills && matchData.requiredSkills.length > 0 && (
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                  ⚙️ Skills They Require ({matchData.requiredSkills.length})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {matchData.requiredSkills.map((k) => (
                    <span key={k} className="tag tag-skill" style={{ background: "rgba(96,165,250,0.1)", border: "1px solid rgba(96,165,250,0.15)", color: "#60a5fa" }}>{k}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Education & Experience */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          {parsedData?.education?.length > 0 && (
            <div className="card fade-up-3" style={{ padding: 24 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 16, color: "#e0e0f0", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <span>🎓</span> Education
              </h2>
              {parsedData.education.map((e, i) => (
                <div key={i} style={{ fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#8080b0", lineHeight: 1.6, marginBottom: 8, paddingLeft: 12, borderLeft: "2px solid rgba(160,240,64,0.2)" }}>
                  {e}
                </div>
              ))}
            </div>
          )}

          {parsedData?.experience?.length > 0 && (
            <div className="card fade-up-3" style={{ padding: 24 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 16, color: "#e0e0f0", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <span>💼</span> Experience
              </h2>
              {parsedData.experience.slice(0, 5).map((e, i) => (
                <div key={i} style={{ fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#8080b0", lineHeight: 1.6, marginBottom: 8, paddingLeft: 12, borderLeft: "2px solid rgba(160,240,64,0.2)" }}>
                  {e}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Suggestions */}
        <div className="card fade-up-4" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 18, color: "#e0e0f0", marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
            <span>💡</span> Improvement Suggestions
            <span
              style={{
                background: "rgba(160,240,64,0.15)",
                color: "#a0f040",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 10,
                padding: "3px 10px",
                borderRadius: 6,
                marginLeft: "auto",
              }}
            >
              {analysis.suggestions?.length || 0} TIPS
            </span>
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {analysis.suggestions?.map((s, i) => (
              <div
                key={i}
                className="card-hover"
                style={{
                  background: "rgba(10,10,46,0.5)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  borderRadius: 10,
                  padding: "14px 16px",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  transition: "all 0.2s ease",
                }}
              >
                <span
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: 10,
                    color: "#3030a0",
                    background: "rgba(30,30,86,0.8)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 6,
                    padding: "3px 8px",
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ fontFamily: "DM Sans, sans-serif", fontSize: 14, color: "#9090c0", lineHeight: 1.6 }}>
                  {s}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
