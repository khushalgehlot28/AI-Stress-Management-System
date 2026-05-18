// PatientDashboard_Enhanced.jsx — Premium Light Theme
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dashboard } from "../services/api";
import { LineChart, Line, ResponsiveContainer } from "recharts";

/* ─── Animated counter ─────────────────────────────────────────────────────── */
function Counter({ value, suffix = "" }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let cur = 0;
      const step = value / 40;
      const id = setInterval(() => {
        cur = Math.min(cur + step, value);
        setV(Math.round(cur));
        if (cur >= value) clearInterval(id);
      }, 20);
    });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/* ─── Session history bars ─────────────────────────────────────────────────── */
function HistoryBars() {
  const bars = [
    { label:"Mon", pct:42 }, { label:"Tue", pct:67 }, { label:"Wed", pct:55 },
    { label:"Thu", pct:80 }, { label:"Fri", pct:58 }, { label:"Sat", pct:30 }, { label:"Sun", pct:45 },
  ];
  return (
    <div style={{ display:"flex",alignItems:"flex-end",gap:8,height:80,marginTop:4 }}>
      {bars.map((b, i) => (
        <div key={i} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:5 }}>
          <div style={{ width:"100%",display:"flex",flexDirection:"column",justifyContent:"flex-end",height:60,position:"relative" }}>
            <div style={{
              width:"100%", borderRadius:"4px 4px 0 0",
              background: b.pct > 70 ? "#fca5a5" : b.pct > 50 ? "#fde68a" : "#a7f3d0",
              height:`${b.pct}%`,
              animation:`pdBarGrow .8s cubic-bezier(.34,1.56,.64,1) ${i*0.08}s both`,
            }} />
          </div>
          <span style={{ fontSize:10,color:"#9ca3af",fontWeight:500 }}>{b.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Stress gauge SVG ─────────────────────────────────────────────────────── */
function StressGauge({ value }) {
  // value 0-100
  const angle = -150 + (value / 100) * 300;
  const radians = (angle * Math.PI) / 180;
  const needleX = 90 + 58 * Math.cos(radians);
  const needleY = 90 + 58 * Math.sin(radians);
  return (
    <svg viewBox="0 0 180 110" width="180" height="110" aria-label={`Stress gauge: ${value}%`}>
      <defs>
        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#22c55e" />
          <stop offset="50%"  stopColor="#eab308" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      {/* Background arc */}
      <path d="M 22 90 A 68 68 0 1 1 158 90" fill="none" stroke="#f3f4f6" strokeWidth="14" strokeLinecap="round" />
      {/* Coloured arc */}
      <path d="M 22 90 A 68 68 0 1 1 158 90" fill="none" stroke="url(#gaugeGrad)" strokeWidth="14" strokeLinecap="round"
        strokeDasharray={`${(value / 100) * 213.6} 213.6`} style={{ transition:"stroke-dasharray .8s ease" }} />
      {/* Needle */}
      <line x1="90" y1="90" x2={needleX} y2={needleY} stroke="#374151" strokeWidth="2.5" strokeLinecap="round"
        style={{ transition:"x2 .6s ease,y2 .6s ease" }} />
      <circle cx="90" cy="90" r="5" fill="#374151" />
      {/* Label */}
      <text x="90" y="106" textAnchor="middle" fontSize="12" fontWeight="600" fill="#6b7280" fontFamily="inherit">
        {value}% Stress
      </text>
    </svg>
  );
}

/* ─── Global CSS ───────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.pd-root{
  min-height:100vh;
  background:#f8f7f4;
  font-family:'DM Sans',sans-serif;
  position:relative;overflow:hidden;
}
.pd-blob{
  position:fixed;border-radius:50%;pointer-events:none;z-index:0;
  filter:blur(90px);
  animation:pdBlobFloat ease-in-out infinite alternate;
}
@keyframes pdBlobFloat{from{transform:translate(0,0)}to{transform:translate(18px,28px)}}
.pd-noise{
  position:fixed;inset:0;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
  pointer-events:none;z-index:0;
}

/* NAV */
.pd-nav{
  position:sticky;top:0;z-index:100;
  background:rgba(248,247,244,.88);
  backdrop-filter:blur(20px) saturate(160%);
  border-bottom:1px solid rgba(0,0,0,.06);
  box-shadow:0 1px 0 rgba(0,0,0,.04);
}
.pd-nav-inner{
  max-width:960px;margin:0 auto;padding:0 24px;
  height:60px;display:flex;align-items:center;justify-content:space-between;
}
.pd-nav-brand{display:flex;align-items:center;gap:10px}
.pd-nav-dot{
  width:32px;height:32px;border-radius:10px;
  background:linear-gradient(135deg,#4f46e5,#7c3aed);
  display:flex;align-items:center;justify-content:center;
  color:#fff;font-size:14px;font-weight:700;
}
.pd-nav-title{font-size:15px;font-weight:600;color:#111827;letter-spacing:-.01em}
.pd-nav-right{display:flex;align-items:center;gap:12px}
.pd-nav-badge{
  font-size:11px;padding:4px 10px;border-radius:99px;
  background:#ede9fe;color:#5b21b6;font-weight:600;
}
.pd-avatar{
  width:36px;height:36px;border-radius:50%;
  background:linear-gradient(135deg,#4f46e5,#7c3aed);
  display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;color:#fff;
  box-shadow:0 0 0 2px rgba(79,70,229,.2);
}

/* WRAP */
.pd-wrap{max-width:960px;margin:0 auto;padding:36px 24px 60px;position:relative;z-index:1}

/* HEADER */
.pd-header{
  display:flex;align-items:flex-start;justify-content:space-between;
  margin-bottom:32px;
  animation:pdFadeDown .6s ease both;
}
@keyframes pdFadeDown{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}
.pd-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#9ca3af;font-weight:500;margin-bottom:6px}
.pd-greeting{font-family:'Instrument Serif',serif;font-size:clamp(26px,4vw,36px);color:#111827;line-height:1.1;margin-bottom:5px}
.pd-sub{font-size:14px;color:#6b7280}

/* DEMO BANNER */
.pd-banner{
  display:flex;align-items:center;gap:10px;
  padding:10px 16px;border-radius:10px;
  background:#fffbeb;border:1px solid #fde68a;
  color:#92400e;font-size:12px;margin-bottom:24px;
  animation:pdFadeDown .5s ease .1s both;
}
.pd-banner-dot{width:6px;height:6px;border-radius:50%;background:#d97706;flex-shrink:0;animation:pdBlink 1.5s ease infinite}
@keyframes pdBlink{0%,100%{opacity:1}50%{opacity:.2}}

/* METRIC GRID */
.pd-metrics{
  display:grid;grid-template-columns:repeat(3,1fr);gap:14px;
  margin-bottom:16px;
}
.pd-metric{
  background:#fff;border:1px solid #e5e7eb;border-radius:16px;
  padding:20px;position:relative;overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  transition:box-shadow .2s,border-color .2s,transform .2s;
  cursor:default;
}
.pd-metric:hover{box-shadow:0 4px 16px rgba(0,0,0,.07);border-color:#d1d5db;transform:translateY(-1px)}
@keyframes pdFadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.pd-metric-label{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#9ca3af;font-weight:500;margin-bottom:10px}
.pd-metric-icon{
  width:34px;height:34px;border-radius:9px;
  display:flex;align-items:center;justify-content:center;
  font-size:16px;margin-bottom:10px;
}
.pd-metric-value{font-family:'DM Mono',monospace;font-size:30px;font-weight:500;line-height:1}
.pd-metric-sub{font-size:11px;color:#9ca3af;margin-top:6px}
.pd-metric-badge{
  display:inline-flex;align-items:center;gap:5px;
  font-size:11px;padding:3px 10px;border-radius:99px;margin-top:10px;font-weight:600;
}
.pd-spark{height:42px;margin-top:14px}

/* CHART ROW */
.pd-charts{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px}
.pd-panel{
  background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  transition:box-shadow .2s;
}
.pd-panel:hover{box-shadow:0 4px 16px rgba(0,0,0,.06)}
.pd-panel-title{
  font-size:13px;font-weight:600;color:#374151;
  margin-bottom:14px;display:flex;align-items:center;gap:8px;
}
.pd-panel-dot{width:7px;height:7px;border-radius:50%;background:#4f46e5;flex-shrink:0}

/* INFO PANEL */
.pd-info{
  background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:22px 24px;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  animation:pdFadeUp .7s ease .7s both;
}
.pd-info-grid{
  display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:14px;
}
.pd-info-key{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#9ca3af;margin-bottom:5px;font-weight:500}
.pd-info-val{font-size:14px;color:#111827;font-weight:500}
.pd-divider{height:1px;background:#f3f4f6;margin:16px 0}

@keyframes pdBarGrow{from{transform:scaleY(0);transform-origin:bottom}to{transform:scaleY(1);transform-origin:bottom}}

/* Loading / Error */
.pd-loading{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:360px;gap:16px}
.pd-spinner{
  width:40px;height:40px;border-radius:50%;
  border:3px solid #e5e7eb;border-top-color:#4f46e5;
  animation:pdSpin .7s linear infinite;
}
@keyframes pdSpin{to{transform:rotate(360deg)}}
.pd-retry{
  background:linear-gradient(135deg,#4f46e5,#7c3aed);
  color:#fff;border:none;padding:10px 24px;
  border-radius:10px;font-size:13px;cursor:pointer;font-weight:600;
  font-family:'DM Sans',sans-serif;
  transition:opacity .2s,transform .2s;
}
.pd-retry:hover{opacity:.9;transform:translateY(-1px)}

/* CTA row */
.pd-cta-row{display:flex;gap:12px;margin-top:16px}
.pd-cta{
  flex:1;padding:14px;border-radius:12px;font-size:14px;font-weight:600;
  font-family:'DM Sans',sans-serif;cursor:pointer;text-align:center;
  display:flex;align-items:center;justify-content:center;gap:7px;
  transition:transform .15s,box-shadow .15s;
}
.pd-cta-primary{
  background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border:none;
}
.pd-cta-primary:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(79,70,229,.3)}
.pd-cta-secondary{background:#fff;color:#374151;border:1.5px solid #e5e7eb}
.pd-cta-secondary:hover{border-color:#d1d5db;background:#f9fafb}
`;

/* ─── Main component ────────────────────────────────────────────────────────── */
function PatientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboard.getDashboard();
      if (!data) throw new Error("No data");
      setDashboardData(data);
    } catch (err) {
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

  const ud = dashboardData?.user ?? { name: user?.name || "User", stress_score: 0 };
  const stats = dashboardData?.statistics ?? { total_analyses: 0, current_stress_level: "Unknown", average_stress: 0 };
  const initials = (ud.name || "U").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const sparkData = [
    { v: 4 }, { v: 5.5 }, { v: 4.8 }, { v: 6.2 }, { v: 5.8 }, { v: Number(ud.stress_score) || 0 },
  ];

  const stressScore = Number(ud.stress_score) || 0;
  const stressColor = stressScore <= 3 ? "#16a34a" : stressScore <= 7 ? "#d97706" : "#dc2626";
  const stressBg    = stressScore <= 3 ? "#f0fdf4" : stressScore <= 7 ? "#fffbeb" : "#fef2f2";

  if (loading) return (
    <div className="pd-root"><style>{CSS}</style>
      <div className="pd-loading">
        <div className="pd-spinner" />
        <p style={{ color:"#9ca3af",fontSize:14 }}>Loading dashboard…</p>
      </div>
    </div>
  );

  if (error && !dashboardData) return (
    <div className="pd-root"><style>{CSS}</style>
      <div className="pd-loading">
        <p style={{ color:"#dc2626",marginBottom:16 }}>{error}</p>
        <button className="pd-retry" onClick={fetchDashboardData}>Retry</button>
      </div>
    </div>
  );

  return (
    <div className="pd-root">
      <style>{CSS}</style>

      {/* Blobs */}
      <div className="pd-blob" style={{ width:500,height:500,top:-180,left:-150,background:"#e0e7ff",opacity:.5,animationDuration:"11s" }} />
      <div className="pd-blob" style={{ width:400,height:400,bottom:-100,right:-120,background:"#fce7f3",opacity:.45,animationDuration:"14s",animationDelay:"3s" }} />
      <div className="pd-noise" />

      {/* NAV */}
      <nav className="pd-nav">
        <div className="pd-nav-inner">
          <div className="pd-nav-brand">
            <div className="pd-nav-dot">N</div>
            <span className="pd-nav-title">NeuroCalm</span>
          </div>
          <div className="pd-nav-right">
            <span className="pd-nav-badge">Patient</span>
            <div className="pd-avatar">{initials}</div>
          </div>
        </div>
      </nav>

      <div className="pd-wrap">

        {/* HEADER */}
        <div className="pd-header">
          <div>
            <p className="pd-eyebrow">Wellness Dashboard</p>
            <h1 className="pd-greeting">Welcome back, {ud.name.split(" ")[0]} 👋</h1>
            <p className="pd-sub">Here&apos;s how you&apos;re doing today.</p>
          </div>
        </div>

        {/* BANNER */}
        {error && (
          <div className="pd-banner">
            <span className="pd-banner-dot" />
            {error} Connect your backend to see live data.
          </div>
        )}

        {/* METRIC CARDS */}
        <div className="pd-metrics">

          {/* Stress Level */}
          <div className="pd-metric" style={{ animation:"pdFadeUp .6s ease .2s both" }}>
            <div className="pd-metric-label">Stress Level</div>
            <div className="pd-metric-icon" style={{ background:stressBg }}>
              <span style={{ fontSize:18 }}>🧠</span>
            </div>
            <div className="pd-metric-value" style={{ color:stressColor }}>
              <Counter value={Math.round(stressScore)} suffix="/10" />
            </div>
            <span className="pd-metric-badge" style={{ background:stressBg, color:stressColor, border:`1px solid ${stressColor}22` }}>
              ↑ {stats.current_stress_level}
            </span>
            <div className="pd-spark">
              <ResponsiveContainer width="100%" height={42}>
                <LineChart data={sparkData}>
                  <Line type="monotone" dataKey="v" stroke={stressColor} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Total Analyses */}
          <div className="pd-metric" style={{ animation:"pdFadeUp .6s ease .35s both" }}>
            <div className="pd-metric-label">Total Analyses</div>
            <div className="pd-metric-icon" style={{ background:"#eff6ff" }}>
              <span style={{ fontSize:18 }}>📊</span>
            </div>
            <div className="pd-metric-value" style={{ color:"#1d4ed8" }}>
              <Counter value={stats.total_analyses || 0} />
            </div>
            <div className="pd-metric-sub">Completed assessments</div>
            <span className="pd-metric-badge" style={{ background:"#f0fdf4",color:"#15803d",border:"1px solid #bbf7d0" }}>
              ✓ Active
            </span>
          </div>

          {/* Average Stress */}
          <div className="pd-metric" style={{ animation:"pdFadeUp .6s ease .5s both" }}>
            <div className="pd-metric-label">Average Stress</div>
            <div className="pd-metric-icon" style={{ background:"#f0fdf4" }}>
              <span style={{ fontSize:18 }}>📈</span>
            </div>
            <div className="pd-metric-value" style={{ color:"#15803d" }}>
              <Counter value={Number((stats.average_stress || 0).toFixed(1)) * 10} suffix="/10" />
            </div>
            <div className="pd-metric-sub">Over all sessions</div>
          </div>
        </div>

        {/* CHART ROW */}
        <div className="pd-charts" style={{ animation:"pdFadeUp .6s ease .55s both" }}>
          <div className="pd-panel">
            <div className="pd-panel-title">
              <span className="pd-panel-dot" />
              Session History
            </div>
            <HistoryBars />
          </div>
          <div className="pd-panel" style={{ display:"flex",alignItems:"center",justifyContent:"center" }}>
            <StressGauge value={(stressScore / 10) * 100} />
          </div>
        </div>

        {/* USER INFO */}
        <div className="pd-info">
          <div className="pd-panel-title">
            <span className="pd-panel-dot" />
            Your Profile
          </div>
          <div className="pd-divider" />
          <div className="pd-info-grid">
            <div>
              <div className="pd-info-key">Email</div>
              <div className="pd-info-val" style={{ fontSize:13 }}>{ud.email || "N/A"}</div>
            </div>
            <div>
              <div className="pd-info-key">Age</div>
              <div className="pd-info-val">{ud.age || "—"}</div>
            </div>
            <div>
              <div className="pd-info-key">Gender</div>
              <div className="pd-info-val">{ud.gender || "—"}</div>
            </div>
            <div>
              <div className="pd-info-key">Member Since</div>
              <div className="pd-info-val" style={{ fontSize:13 }}>
                {ud.created_at ? new Date(ud.created_at).toLocaleDateString("en-US",{month:"short",year:"numeric"}) : "N/A"}
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="pd-cta-row">
          <button
            className="pd-cta pd-cta-primary"
            onClick={() => navigate("/realtime-analysis")}
          >
            🔍 New Stress Analysis
          </button>
          <button
            className="pd-cta pd-cta-secondary"
            onClick={() => navigate("/consultation")}
          >
            📅 Book Session
          </button>
        </div>

      </div>
    </div>
  );
}

export default PatientDashboard;