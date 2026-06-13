import { useState, useEffect } from "react";
import { getHistory, deleteHistory } from "../utils/api";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noMongo, setNoMongo] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await getHistory();
      setHistory(res.data.resumes || []);
      if (res.data.message) setNoMongo(true);
    } catch {
      setNoMongo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistory(id);
      setHistory((prev) => prev.filter((r) => r._id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  const scoreColor = (s) => {
    if (!s) return "#4040a0";
    if (s >= 75) return "#a0f040";
    if (s >= 50) return "#fbbf24";
    return "#ff6b9d";
  };

  return (
    <div style={{ minHeight: "calc(100vh - 65px)", padding: "48px 24px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        <div className="fade-up" style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#4040a0", marginBottom: 8, letterSpacing: "0.1em" }}>
            ANALYSIS HISTORY
          </div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 32, color: "#e0e0f0", lineHeight: 1.1 }}>
            Previous Analyses
          </h1>
          <p style={{ fontFamily: "DM Sans, sans-serif", color: "#4848a0", fontSize: 14, marginTop: 8 }}>
            {noMongo ? "MongoDB is not connected — history requires MongoDB running locally." : "All your analyzed resumes are stored here."}
          </p>
        </div>

        {noMongo && (
          <div
            className="card fade-up"
            style={{ padding: 24, marginBottom: 24, borderColor: "rgba(251,191,36,0.2)", textAlign: "center" }}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗄️</div>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#fbbf24", fontSize: 16, marginBottom: 8 }}>
              MongoDB Not Connected
            </div>
            <p style={{ fontFamily: "DM Sans, sans-serif", color: "#6060a0", fontSize: 14, lineHeight: 1.7, maxWidth: 400, margin: "0 auto" }}>
              History requires MongoDB. Install and start MongoDB locally, then set <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: 4 }}>MONGODB_URI</code> in your <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: 4 }}>.env</code> file. The rest of the app works without it.
            </p>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#3030a0" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 600 }}>Loading history...</div>
          </div>
        ) : history.length === 0 && !noMongo ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📂</div>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#4040a0", fontSize: 18 }}>No analyses yet</div>
            <p style={{ color: "#3030a0", fontSize: 14, marginTop: 8 }}>Upload and analyze a resume to see history here.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {history.map((r, i) => (
              <div
                key={r._id}
                className="card card-hover fade-up"
                style={{ padding: 20, display: "flex", alignItems: "center", gap: 20, animationDelay: `${i * 0.06}s` }}
              >
                {/* Score */}
                <div style={{ textAlign: "center", minWidth: 56 }}>
                  <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 26, color: scoreColor(r.analysis?.overallScore), lineHeight: 1 }}>
                    {r.analysis?.overallScore ?? "—"}
                  </div>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "#3030a0", textTransform: "uppercase" }}>score</div>
                </div>

                {/* Divider */}
                <div style={{ width: 1, height: 48, background: "rgba(255,255,255,0.05)" }} />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#c0c0e0", fontSize: 15, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.originalName}
                  </div>
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#3030a0" }}>
                      {r.parsedData?.name || "Unknown"}
                    </span>
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#3030a0" }}>
                      {r.parsedData?.skills?.length || 0} skills
                    </span>
                    {r.jobMatch?.matchPercentage != null && (
                      <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#a0f040" }}>
                        {r.jobMatch.matchPercentage}% job match
                      </span>
                    )}
                    <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#2020a0" }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(r._id)}
                  style={{
                    background: "rgba(255,61,113,0.1)",
                    border: "1px solid rgba(255,61,113,0.2)",
                    color: "#ff6b9d",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: 11,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => { e.target.style.background = "rgba(255,61,113,0.2)"; }}
                  onMouseLeave={(e) => { e.target.style.background = "rgba(255,61,113,0.1)"; }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
