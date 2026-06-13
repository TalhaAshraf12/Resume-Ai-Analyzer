export default function ProgressBar({ value, label, sublabel }) {
  const getColor = (v) => {
    if (v >= 75) return "linear-gradient(90deg, #a0f040, #60b010)";
    if (v >= 50) return "linear-gradient(90deg, #fbbf24, #f59e0b)";
    return "linear-gradient(90deg, #ff6b9d, #ff3d71)";
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
        <div>
          <span style={{ fontFamily: "DM Sans, sans-serif", fontWeight: 500, color: "#c0c0e0", fontSize: 14 }}>
            {label}
          </span>
          {sublabel && (
            <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#5050a0", marginLeft: 8 }}>
              {sublabel}
            </span>
          )}
        </div>
        <span
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: value >= 75 ? "#a0f040" : value >= 50 ? "#fbbf24" : "#ff6b9d",
          }}
        >
          {value}%
        </span>
      </div>
      <div className="progress-bar-track" style={{ height: 8 }}>
        <div
          className="progress-bar-fill"
          style={{ width: `${value}%`, background: getColor(value) }}
        />
      </div>
    </div>
  );
}
