import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { dashboard } from "../services/api";
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import ParticleField from "../components/ParticleField";
import AnimatedCounter from "../components/AnimatedCounter";
import StressGauge from "../components/StressGauge";

/* ─── Google Fonts (add to your index.html <head> if not already present) ───
   <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css" />
─────────────────────────────────────────────────────────────────────────────── */

// ─── Inline styles (no extra CSS file needed) ─────────────────────────────────
const S = {
  dash: {
    fontFamily: "'Sora', sans-serif",
    background: "linear-gradient(135deg, #0f0c29 0%, #1a1040 40%, #0d1b3e 100%)",
    minHeight: "100vh",
    padding: "2rem 1.5rem 3rem",
    color: "#e2dff5",
    position: "relative",
    overflow: "hidden",
  },
  orb1: {
    position: "absolute",
    top: -200, left: -200,
    width: 600, height: 600,
    background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
    pointerEvents: "none",
    animation: "pulseOrb 6s ease-in-out infinite alternate",
    borderRadius: "50%",
  },
  orb2: {
    position: "absolute",
    bottom: -150, right: -100,
    width: 500, height: 500,
    background: "radial-gradient(circle, rgba(56,189,248,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
    animation: "pulseOrb 8s ease-in-out infinite alternate-reverse",
    borderRadius: "50%",
  },
  content: { position: "relative", zIndex: 1 },

  // Header
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    marginBottom: "2.2rem",
    animation: "fadeDown 0.7s ease both",
  },
  greetingLabel: {
    fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase",
    color: "#a78bfa", fontWeight: 500, marginBottom: 4,
  },
  greetingName: { fontSize: 26, fontWeight: 700, color: "#f0eeff", lineHeight: 1.1 },
  greetingSub: { fontSize: 13, color: "#7c71b8", marginTop: 4, fontWeight: 300 },
  avatar: {
    width: 52, height: 52, borderRadius: "50%",
    background: "linear-gradient(135deg, #7c3aed, #38bdf8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 18, fontWeight: 700, color: "#fff",
    boxShadow: "0 0 0 3px rgba(124,58,237,0.3), 0 0 24px rgba(124,58,237,0.4)",
    flexShrink: 0,
    animation: "scaleIn 0.6s cubic-bezier(.34,1.56,.64,1) 0.2s both",
  },

  // Banner
  demoBanner: {
    background: "rgba(251,191,36,0.12)",
    border: "1px solid rgba(251,191,36,0.3)",
    borderRadius: 10,
    padding: "10px 16px",
    fontSize: 12,
    color: "#fbbf24",
    marginBottom: "1.8rem",
    display: "flex", alignItems: "center", gap: 8,
    animation: "fadeDown 0.7s ease 0.1s both",
  },
  demoDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#fbbf24", flexShrink: 0,
    animation: "blink 1.5s ease infinite",
  },

  // Metrics grid
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 14,
    marginBottom: "1.5rem",
  },
  metricCard: (accentColor, animDelay) => ({
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 18,
    padding: 20,
    position: "relative",
    overflow: "hidden",
    cursor: "default",
    transition: "transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease",
    animation: `fadeUp 0.6s ease ${animDelay}s both`,
  }),
  metricLabel: {
    fontSize: 11, textTransform: "uppercase", letterSpacing: "0.14em",
    color: "#6b63a0", fontWeight: 500, marginBottom: 12,
  },
  metricIcon: (bg) => ({
    width: 36, height: 36, borderRadius: 10,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 18, marginBottom: 12, background: bg,
  }),
  metricValue: (color) => ({
    fontFamily: "'DM Mono', monospace",
    fontSize: 32, fontWeight: 500,
    lineHeight: 1, color,
  }),
  metricSub: { fontSize: 12, color: "#5a5382", marginTop: 6 },
  metricBadge: (bg, color) => ({
    display: "inline-flex", alignItems: "center", gap: 4,
    fontSize: 11, padding: "2px 8px",
    borderRadius: 99, marginTop: 10,
    fontWeight: 500, background: bg, color,
  }),
  sparkWrap: { height: 44, marginTop: 14 },

  // Chart row
  chartRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
    marginBottom: "1.5rem",
    animation: "fadeUp 0.7s ease 0.55s both",
  },
  panel: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 18,
    padding: 20,
    transition: "border-color 0.25s ease, box-shadow 0.25s ease",
  },
  panelTitle: {
    fontSize: 13, fontWeight: 600, color: "#c4b5fd",
    letterSpacing: "0.04em", marginBottom: 16,
    display: "flex", alignItems: "center", gap: 8,
  },
  panelDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#a78bfa", boxShadow: "0 0 6px #a78bfa",
  },

  // Bar history
  barGroup: { display: "flex", flexDirection: "column", gap: 10, marginTop: 4 },
  barRow: { display: "flex", alignItems: "center", gap: 10, fontSize: 12 },
  barLabel: { color: "#6b63a0", minWidth: 28, textAlign: "right", fontFamily: "'DM Mono', monospace" },
  barTrack: {
    flex: 1, height: 6, background: "rgba(255,255,255,0.07)",
    borderRadius: 99, overflow: "hidden",
  },
  barFill: (pct, delay) => ({
    height: "100%", borderRadius: 99,
    background: "linear-gradient(90deg, #7c3aed, #38bdf8)",
    width: `${pct}%`,
    animation: `growBar 1.2s cubic-bezier(.23,1,.32,1) ${delay}s both`,
  }),
  barVal: {
    color: "#a78bfa", minWidth: 28,
    fontFamily: "'DM Mono', monospace", fontSize: 11,
  },

  // User info
  infoPanel: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 18,
    padding: "22px 24px",
    animation: "fadeUp 0.7s ease 0.7s both",
    marginBottom: "1.5rem",
    transition: "border-color 0.25s ease",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 16,
    marginTop: 14,
  },
  infoKey: {
    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em",
    color: "#4e4673", marginBottom: 5,
  },
  infoVal: { fontSize: 14, color: "#d0caf0", fontWeight: 500 },
  divider: {
    height: 1,
    background: "linear-gradient(90deg, transparent, rgba(167,139,250,0.2), transparent)",
    margin: "18px 0",
  },

  // Loading / Error
  loadingWrap: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: 360, gap: 18,
  },
  spinner: {
    width: 44, height: 44,
    border: "3px solid rgba(124,58,237,0.2)",
    borderTopColor: "#7c3aed",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  retryBtn: {
    background: "linear-gradient(135deg, #7c3aed, #38bdf8)",
    color: "#fff", border: "none",
    padding: "10px 24px", borderRadius: 10,
    fontSize: 13, fontFamily: "'Sora', sans-serif",
    cursor: "pointer", fontWeight: 600,
    transition: "opacity 0.2s, transform 0.2s",
  },
};

// ─── Keyframe injection ────────────────────────────────────────────────────────
const KEYFRAMES = `
@keyframes pulseOrb {
  from { transform: scale(1) translate(0,0); opacity: 0.7; }
  to   { transform: scale(1.15) translate(20px,20px); opacity: 1; }
}
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
@keyframes fadeDown { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeUp   { from{opacity:0;transform:translateY(20px)}  to{opacity:1;transform:translateY(0)} }
@keyframes scaleIn  { from{opacity:0;transform:scale(0.7)} to{opacity:1;transform:scale(1)} }
@keyframes growBar  { from{transform:scaleX(0)} to{transform:scaleX(1)} }
@keyframes spin     { to{transform:rotate(360deg)} }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────

function InjectKeyframes() {
  useEffect(() => {
    const id = "wellness-dash-keyframes";
    if (!document.getElementById(id)) {
      const el = document.createElement("style");
      el.id = id;
      el.textContent = KEYFRAMES;
      document.head.appendChild(el);
    }
  }, []);
  return null;
}

function StressRing({ score = 6 }) {
  const pct = Math.round((score / 10) * 100);
  const circumference = 2 * Math.PI * 40; // r=40
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", paddingTop: 4 }}>
      <svg width="110" height="110" viewBox="0 0 100 100" role="img" aria-label={`Stress score ${pct} percent`}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" />
        <circle
          cx="50" cy="50" r="40"
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transformOrigin: "center",
            transform: "rotate(-90deg)",
            transition: "stroke-dashoffset 1.5s cubic-bezier(.23,1,.32,1)",
          }}
        />
        <text x="50" y="46" textAnchor="middle" dominantBaseline="middle"
          style={{ fontFamily: "'DM Mono',monospace", fontSize: 22, fontWeight: 500, fill: "#c4b5fd" }}>
          {pct}%
        </text>
        <text x="50" y="60" textAnchor="middle" dominantBaseline="middle"
          style={{ fontSize: 10, fill: "#6b63a0", fontFamily: "'Sora',sans-serif" }}>
          STRESS
        </text>
      </svg>
      <div style={{ fontSize: 13, color: "#7c71b8", marginTop: 10, textAlign: "center" }}>Current Level</div>
      <div style={{
        marginTop: 10, fontSize: 11, fontWeight: 600,
        background: "rgba(251,146,60,0.15)", color: "#fb923c",
        borderRadius: 99, padding: "4px 14px",
      }}>
        Moderate
      </div>
    </div>
  );
}

function HistoryBars({ sessions = [] }) {
  const defaults = [
    { label: "S1", value: 7.0 },
    { label: "S2", value: 5.5 },
    { label: "S3", value: 8.0 },
    { label: "S4", value: 6.5 },
    { label: "S5", value: 6.0 },
  ];
  const data = sessions.length ? sessions : defaults;

  return (
    <div style={S.barGroup}>
      {data.map((s, i) => (
        <div key={s.label} style={S.barRow}>
          <span style={S.barLabel}>{s.label}</span>
          <div style={S.barTrack}>
            <div style={{ ...S.barFill((s.value / 10) * 100, 0.7 + i * 0.15), transformOrigin: "left" }} />
          </div>
          <span style={S.barVal}>{s.value.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
function PatientDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboard.getDashboard();
      if (!data) throw new Error("No dashboard data received");
      setDashboardData(data);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
      setDashboardData({
        user: {
          name: user?.name || "Demo User",
          email: user?.email || "demo@test.com",
          stress_score: 6,
          age: 21,
          gender: "Male",
          created_at: new Date().toISOString(),
        },
        statistics: {
          total_analyses: 5,
          current_stress_level: "Moderate",
          average_stress: 6.5,
        },
      });
      setError("Using demo data — API not available.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);

  const userData = dashboardData?.user ?? { name: user?.name || "User", stress_score: 0 };
  const stats = dashboardData?.statistics ?? {
    total_analyses: 0, current_stress_level: "Unknown",
    last_analysis: null, average_stress: 0,
  };

  const sparkData = [
    { value: 4 }, { value: 5.5 }, { value: 4.8 },
    { value: 6.2 }, { value: 5.8 },
    { value: Number(userData.stress_score) || 0 },
  ];

  const initials = (userData.name || "U")
    .split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  // ─── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <InjectKeyframes />
        <div style={S.dash}>
          <div style={S.orb1} />
          <div style={S.orb2} />
          <div style={{ ...S.content, ...S.loadingWrap }}>
            <div style={S.spinner} />
            <p style={{ color: "#7c71b8", fontSize: 14 }}>Loading dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  // ─── Fatal error (no fallback data) ─────────────────────────────────────────
  if (error && !dashboardData) {
    return (
      <>
        <InjectKeyframes />
        <div style={S.dash}>
          <div style={S.orb1} />
          <div style={S.orb2} />
          <div style={{ ...S.content, ...S.loadingWrap }}>
            <p style={{ color: "#f87171", marginBottom: 16 }}>{error}</p>
            <button style={S.retryBtn} onClick={fetchDashboardData}>Retry</button>
          </div>
        </div>
      </>
    );
  }

  // ─── Dashboard ──────────────────────────────────────────────────────────────
  return (
    <>
      <InjectKeyframes />
      <div style={S.dash}>
        <div style={S.orb1} />
        <div style={S.orb2} />
        <div style={S.content}>

          {/* HEADER */}
          <div style={S.header}>
            <div>
              <div style={S.greetingLabel}>Wellness Dashboard</div>
              <h2 style={S.greetingName}>Welcome back, {userData.name}</h2>
              <p style={S.greetingSub}>Track and manage your wellness data</p>
            </div>
            <div style={S.avatar}>{initials}</div>
          </div>

          {/* DEMO BANNER */}
          {error && (
            <div style={S.demoBanner}>
              <span style={S.demoDot} />
              {error} Connect your backend to see live stats.
            </div>
          )}

          {/* METRIC CARDS */}
          <div style={S.metricsGrid}>

            {/* Stress Level */}
            <div style={S.metricCard("#a78bfa", 0.2)}>
              <div style={S.metricLabel}>Stress Level</div>
              <div style={S.metricIcon("rgba(167,139,250,0.15)")}>
                <i className="ti ti-brain" aria-hidden="true" style={{ color: "#a78bfa" }} />
              </div>
              <div style={S.metricValue("#c4b5fd")}>
                <AnimatedCounter value={Math.round((Number(userData.stress_score) || 0))} suffix="/10" />
              </div>
              <span style={S.metricBadge("rgba(251,146,60,0.15)", "#fb923c")}>
                ⬆ {stats.current_stress_level}
              </span>
              <div style={S.sparkWrap}>
                <ResponsiveContainer width="100%" height={44}>
                  <LineChart data={sparkData}>
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#a78bfa"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Total Analyses */}
            <div style={S.metricCard("#38bdf8", 0.35)}>
              <div style={S.metricLabel}>Total Analyses</div>
              <div style={S.metricIcon("rgba(56,189,248,0.15)")}>
                <i className="ti ti-chart-dots" aria-hidden="true" style={{ color: "#38bdf8" }} />
              </div>
              <div style={S.metricValue("#7dd3fc")}>
                <AnimatedCounter value={stats.total_analyses || 0} />
              </div>
              <div style={S.metricSub}>Completed assessments</div>
              <span style={{ ...S.metricBadge("rgba(52,211,153,0.15)", "#34d399"), marginTop: 14 }}>
                ✓ Active
              </span>
            </div>

            {/* Average Stress */}
            <div style={S.metricCard("#34d399", 0.5)}>
              <div style={S.metricLabel}>Average Stress</div>
              <div style={S.metricIcon("rgba(52,211,153,0.15)")}>
                <i className="ti ti-activity" aria-hidden="true" style={{ color: "#34d399" }} />
              </div>
              <div style={S.metricValue("#6ee7b7")}>
                <AnimatedCounter value={Math.round((stats.average_stress || 0) * 10)} suffix="/10" />
              </div>
              <div style={S.metricSub}>Over all analyses</div>
            </div>

          </div>

          {/* CHART ROW */}
          <div style={S.chartRow}>
            <div style={S.panel}>
              <div style={S.panelTitle}>
                <span style={S.panelDot} />
                Session History
              </div>
              <HistoryBars />
            </div>

            <div style={{ ...S.panel, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <StressGauge value={(Number(userData.stress_score) || 0) * 10} />
            </div>
          </div>

          {/* USER INFO */}
          <div style={S.infoPanel}>
            <div style={S.panelTitle}>
              <span style={S.panelDot} />
              User Information
            </div>
            <div style={S.divider} />
            <div style={S.infoGrid}>
              <div>
                <div style={S.infoKey}>Email</div>
                <div style={S.infoVal}>{userData.email || "N/A"}</div>
              </div>
              <div>
                <div style={S.infoKey}>Age</div>
                <div style={S.infoVal}>{userData.age || "Not specified"}</div>
              </div>
              <div>
                <div style={S.infoKey}>Gender</div>
                <div style={S.infoVal}>{userData.gender || "Not specified"}</div>
              </div>
              <div>
                <div style={S.infoKey}>Member Since</div>
                <div style={S.infoVal}>
                  {userData.created_at
                    ? new Date(userData.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                    : "N/A"}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default PatientDashboard;