import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  const links = [
    { to: "/", label: "Analyze" },
    { to: "/results", label: "Results" },
    { to: "/history", label: "History" },
  ];

  return (
    <nav
      style={{
        background: "rgba(6, 6, 32, 0.85)",
        borderBottom: "1px solid rgba(160, 240, 64, 0.1)",
        backdropFilter: "blur(20px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div
            style={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg, #a0f040, #60b010)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            📄
          </div>
          <div>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 16, color: "#e0e0f0", lineHeight: 1 }}>
              ResumeAI
            </div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#a0f040", lineHeight: 1.4 }}>
              ANALYZER
            </div>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          {links.map(({ to, label }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                style={{
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  padding: "6px 16px",
                  borderRadius: 8,
                  color: active ? "#060620" : "#a0a0c0",
                  background: active ? "#a0f040" : "transparent",
                  transition: "all 0.2s ease",
                  textDecoration: "none",
                }}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
