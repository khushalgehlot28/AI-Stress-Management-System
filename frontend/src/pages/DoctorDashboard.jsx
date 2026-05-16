import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* ── Animated counter ── */
function Counter({ end, suffix = "", duration = 1600 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let v = 0;
      const step = end / (duration / 16);
      const id = setInterval(() => {
        v = Math.min(v + step, end);
        setVal(Math.floor(v));
        if (v >= end) clearInterval(id);
      }, 16);
    });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ── Stress bar ── */
function StressBar({ level, animate }) {
  const [w, setW] = useState(0);
  useEffect(() => { if (animate) setTimeout(() => setW(level), 300); }, [animate, level]);
  const color = level < 30 ? "linear-gradient(90deg,#34d399,#10b981)"
    : level < 60 ? "linear-gradient(90deg,#fbbf24,#f59e0b)"
    : "linear-gradient(90deg,#f87171,#ef4444)";
  return (
    <div style={{ height: 6, background: "rgba(124,58,237,0.1)", borderRadius: 6, overflow: "hidden", marginTop: 8 }}>
      <div style={{ height: "100%", width: `${w}%`, background: color, borderRadius: 6, transition: "width 0.9s cubic-bezier(0.16,1,0.3,1)", boxShadow: `0 0 10px ${level < 30 ? "rgba(52,211,153,0.5)" : level < 60 ? "rgba(251,191,36,0.5)" : "rgba(248,113,113,0.5)"}` }} />
    </div>
  );
}

const patients = [
  { id: 1, name: "John Doe",       initials: "JD", stress: 28, condition: "Moderate", lastVisit: "07 Feb 2026", status: "Stable",   sessions: 12, trend: "↓", trendDir: "down" },
  { id: 2, name: "Jane Smith",     initials: "JS", stress: 65, condition: "High",     lastVisit: "06 Feb 2026", status: "At Risk",  sessions: 8,  trend: "↑", trendDir: "up" },
  { id: 3, name: "Mike Johnson",   initials: "MJ", stress: 15, condition: "Low",      lastVisit: "05 Feb 2026", status: "Good",     sessions: 16, trend: "↓", trendDir: "down" },
  { id: 4, name: "Sarah Williams", initials: "SW", stress: 45, condition: "Moderate", lastVisit: "04 Feb 2026", status: "Monitor",  sessions: 6,  trend: "→", trendDir: "stable" },
  { id: 5, name: "David Brown",    initials: "DB", stress: 72, condition: "Critical", lastVisit: "08 Feb 2026", status: "Critical", sessions: 3,  trend: "↑", trendDir: "up" },
];

const quickActions = [
  { icon: "💬", label: "Consultation Chat", desc: "Talk with patients directly", route: "/consultation", color: "#7C3AED" },
  { icon: "📈", label: "Generate Reports",  desc: "Monthly analytics & insights", route: "/monthly-report", color: "#EC4899" },
  { icon: "📅", label: "Schedule Session",  desc: "Book upcoming appointments", route: "/", color: "#10b981" },
  { icon: "⚙️", label: "Settings",          desc: "Manage your preferences", route: "/", color: "#f59e0b" },
];

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [barsReady, setBarsReady] = useState(false);
  const [particles] = useState(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: 2 + Math.random() * 4, delay: Math.random() * 5, dur: 5 + Math.random() * 7,
    }))
  );

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
    setTimeout(() => setBarsReady(true), 500);
  }, []);

  const stats = [
    { label: "Total Patients",     value: patients.length, suffix: "",   icon: "👥", color: "#7C3AED", sub: "+2 this month" },
    { label: "Assessments Done",   value: 48,              suffix: "",   icon: "📋", color: "#EC4899", sub: "↑ 8 this week" },
    { label: "Critical Cases",     value: patients.filter(p => p.stress > 70).length, suffix: "", icon: "🚨", color: "#f87171", sub: "Needs attention" },
    { label: "Monthly Reports",    value: 12,              suffix: "",   icon: "📊", color: "#10b981", sub: "All generated" },
  ];

  const stressColor = (l) => l < 30 ? "#34d399" : l < 60 ? "#fbbf24" : "#f87171";
  const stressBg    = (l) => l < 30 ? "rgba(52,211,153,0.1)"  : l < 60 ? "rgba(251,191,36,0.1)"  : "rgba(248,113,113,0.1)";
  const stressBorder= (l) => l < 30 ? "rgba(52,211,153,0.3)"  : l < 60 ? "rgba(251,191,36,0.3)"  : "rgba(248,113,113,0.3)";
  const statusLabel = (l) => l < 30 ? "Good"    : l < 60 ? "Monitor"  : "Critical";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --plum:   #5B2D8E;
          --violet: #7C3AED;
          --orchid: #A855F7;
          --pink:   #EC4899;
          --fog:    #F3E8FF;
          --glass:  rgba(255,255,255,0.62);
          --glass2: rgba(255,255,255,0.38);
          --border: rgba(124,58,237,0.13);
          --border2:rgba(124,58,237,0.28);
          --shadow: 0 20px 56px rgba(91,45,142,0.14);
          --text:   #1e1035;
          --text2:  #6b7280;
          --text3:  #9ca3af;
          --green:  #34d399;
          --amber:  #fbbf24;
          --red:    #f87171;
          --rad: 22px;
        }
        body { font-family: 'DM Sans', sans-serif; }

        /* ── ROOT ── */
        .dd-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #e9d5ff 0%, #fce7f3 35%, #ddd6fe 65%, #f3e8ff 100%);
          font-family: 'DM Sans', sans-serif;
          position: relative; overflow-x: hidden;
        }
        .dd-root::before {
          content: '';
          position: fixed; inset: 0;
          background:
            radial-gradient(ellipse 65% 55% at 18% 25%, rgba(167,139,250,0.32) 0%, transparent 65%),
            radial-gradient(ellipse 55% 50% at 82% 72%, rgba(249,168,212,0.26) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 58% 12%, rgba(124,58,237,0.15) 0%, transparent 58%);
          pointer-events: none; z-index: 0;
        }
        .dd-root::after {
          content: '';
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(124,58,237,0.042) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.042) 1px, transparent 1px);
          background-size: 52px 52px;
          pointer-events: none; z-index: 0;
        }

        /* Particles */
        .dd-particle {
          position: fixed; border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.85), rgba(124,58,237,0.2));
          pointer-events: none; z-index: 0;
          animation: ddFloat ease-in-out infinite alternate;
        }
        @keyframes ddFloat {
          from { transform: translateY(0) rotate(0deg); opacity:0.4; }
          to   { transform: translateY(-24px) rotate(180deg); opacity:0.85; }
        }

        /* ── NAV ── */
        .dd-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(248,244,255,0.82);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border-bottom: 1px solid rgba(124,58,237,0.12);
          box-shadow: 0 4px 24px rgba(91,45,142,0.08);
          opacity: 0; transform: translateY(-18px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .dd-nav.mounted { opacity:1; transform: translateY(0); }
        .dd-nav-inner {
          max-width: 1220px; margin: 0 auto;
          padding: 0 36px; height: 70px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 24px;
        }
        .dd-logo {
          display: flex; align-items: center; gap: 9px;
          font-family: 'Syne', sans-serif; font-weight: 800;
          font-size: 1.08rem; letter-spacing: 0.1em; text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid), var(--pink));
          background-size: 200% auto;
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .dd-nav-links {
          display: flex; align-items: center; gap: 10px;
          flex-wrap: wrap;
        }
        .dd-nav-link {
          font-size: 0.85rem; font-weight: 600;
          color: var(--text2); background: rgba(255,255,255,0.75);
          border: 1px solid rgba(124,58,237,0.12);
          border-radius: 999px; padding: 9px 16px;
          cursor: pointer; transition: all 0.2s ease;
        }
        .dd-nav-link:hover {
          color: var(--text);
          background: rgba(124,58,237,0.08);
          border-color: rgba(124,58,237,0.18);
        }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .dd-logo-dot {
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--orchid); flex-shrink: 0;
          box-shadow: 0 0 12px var(--orchid);
          animation: blink 2s ease-in-out infinite;
        }
        @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.35;} }
        .dd-nav-right { display: flex; align-items: center; gap: 14px; }
        .dd-doctor-pill {
          display: flex; align-items: center; gap: 10px;
          background: var(--glass); border: 1px solid var(--border2);
          border-radius: 50px; padding: 6px 16px 6px 6px;
          backdrop-filter: blur(12px);
        }
        .dd-doctor-av {
          width: 34px; height: 34px; border-radius: 50%;
          background: linear-gradient(135deg, var(--plum), var(--violet));
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.75rem; font-weight: 800; color: #fff;
          box-shadow: 0 4px 12px rgba(124,58,237,0.3);
        }
        .dd-doctor-name { font-size: 0.82rem; font-weight: 600; color: var(--text); }
        .dd-doctor-role { font-size: 0.68rem; color: var(--text3); }
        .dd-online-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 8px var(--green); animation: blink 1.5s infinite; }
        .btn-logout {
          padding: 9px 20px; border-radius: 12px;
          background: rgba(255,255,255,0.6); border: 1.5px solid var(--border2);
          color: var(--violet); font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; font-weight: 600; cursor: pointer;
          transition: all 0.2s ease; backdrop-filter: blur(8px);
        }
        .btn-logout:hover { background: rgba(124,58,237,0.08); transform: translateY(-1px); }

        /* ── CONTENT ── */
        .dd-content {
          width: min(100%, 1220px);
          max-width: 1220px; margin: 0 auto;
          padding: 40px 32px 60px;
          position: relative; z-index: 1;
        }

        @media(max-width: 1100px) {
          .dd-nav-inner {
            padding: 0 24px;
          }
          .dd-nav-links {
            gap: 10px;
          }
          .dd-nav-right {
            gap: 10px;
          }
          .dd-doctor-pill {
            flex: 1 1 auto;
            min-width: 200px;
          }
        }

        @media(max-width: 900px) {
          .dd-nav-inner {
            flex-direction: column;
            align-items: stretch;
            height: auto;
            padding: 18px 20px;
            gap: 14px;
          }
          .dd-nav-links {
            justify-content: center;
            gap: 8px;
          }
          .dd-nav-right {
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
          }
          .dd-banner {
            flex-direction: column;
            align-items: stretch;
            padding: 28px 20px;
          }
          .banner-right {
            width: 100%;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
          }
          .banner-left {
            width: 100%;
          }
          .btn-report,
          .btn-report-solid {
            width: 100%;
            text-align: center;
          }
          .patient-row {
            flex-wrap: wrap;
            justify-content: space-between;
          }
          .pat-info {
            min-width: 0;
            width: 100%;
          }
          .pat-right {
            width: 100%;
            text-align: left;
            margin-top: 10px;
          }
          .dd-actions {
            grid-template-columns: 1fr 1fr;
          }
          .dd-stats {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media(max-width: 600px) {
          .dd-content {
            padding: 24px 16px 40px;
          }
          .dd-nav-inner {
            padding: 12px 16px;
          }
          .dd-banner {
            padding: 22px 16px;
          }
          .dd-nav-links {
            gap: 6px;
          }
          .dd-nav-link {
            padding: 8px 12px;
            font-size: 0.78rem;
          }
          .dd-nav-right {
            gap: 8px;
          }
          .dd-banner {
            gap: 14px;
          }
          .dd-actions {
            grid-template-columns: 1fr;
          }
          .dd-stats {
            grid-template-columns: 1fr;
          }
          .patient-row {
            padding: 14px 18px;
          }
          .panel-header,
          .detail-header,
          .detail-body,
          .action-card,
          .stat-card {
            padding: 18px;
          }
        }

        /* ── WELCOME BANNER ── */
        .dd-banner {
          background: linear-gradient(135deg, #5B2D8E 0%, var(--violet) 40%, var(--orchid) 75%, var(--pink) 100%);
          border-radius: 26px; padding: 36px 40px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 32px;
          box-shadow: 0 20px 56px rgba(91,45,142,0.32);
          position: relative; overflow: hidden;
          opacity: 0; transform: translateY(28px);
          transition: opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s;
        }
        .dd-banner.mounted { opacity:1; transform: translateY(0); }
        .dd-banner::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 70% 60% at 15% 30%, rgba(255,255,255,0.14) 0%, transparent 60%);
          pointer-events: none;
        }
        .dd-banner::after {
          content: '';
          position: absolute; top: -60px; right: -60px;
          width: 240px; height: 240px; border-radius: 50%;
          background: rgba(255,255,255,0.06); pointer-events: none;
        }
        .banner-left { position: relative; z-index: 1; }
        .banner-eyebrow {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.25);
          border-radius: 50px; padding: 4px 14px;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em;
          color: rgba(255,255,255,0.9); text-transform: uppercase; margin-bottom: 14px;
        }
        .banner-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); box-shadow: 0 0 8px var(--green); animation: blink 1.5s infinite; }
        .banner-title {
          font-family: 'Syne', sans-serif; font-size: 1.9rem; font-weight: 800;
          color: #fff; margin-bottom: 6px; line-height: 1.2;
        }
        .banner-sub { font-size: 0.95rem; color: rgba(255,255,255,0.72); font-style: italic; }
        .banner-right { display: flex; gap: 12px; position: relative; z-index: 1; }
        .btn-report {
          padding: 12px 24px; border-radius: 14px; border: none; cursor: pointer;
          background: rgba(255,255,255,0.18); color: #fff;
          border: 1.5px solid rgba(255,255,255,0.32);
          font-family: 'DM Sans', sans-serif; font-size: 0.88rem; font-weight: 600;
          backdrop-filter: blur(10px);
          transition: all 0.2s ease; letter-spacing: 0.02em;
        }
        .btn-report:hover { background: rgba(255,255,255,0.28); transform: translateY(-2px); }
        .btn-report-solid {
          padding: 12px 24px; border-radius: 14px; border: none; cursor: pointer;
          background: #fff; color: var(--plum);
          font-family: 'DM Sans', sans-serif; font-size: 0.88rem; font-weight: 700;
          box-shadow: 0 8px 24px rgba(0,0,0,0.18);
          transition: all 0.2s ease;
        }
        .btn-report-solid:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,0.24); }

        /* ── STATS ── */
        .dd-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 18px; margin-bottom: 32px;
        }
        @media(max-width:900px){ .dd-stats{ grid-template-columns:1fr 1fr; } }
        .stat-card {
          background: var(--glass);
          backdrop-filter: blur(18px) saturate(180%);
          border: 1.5px solid rgba(255,255,255,0.75);
          border-radius: var(--rad); padding: 24px;
          box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.9);
          position: relative; overflow: hidden;
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.2s ease;
        }
        .stat-card.mounted { opacity:1; transform:translateY(0); }
        .stat-card:hover { box-shadow: 0 28px 64px rgba(91,45,142,0.2), inset 0 1px 0 rgba(255,255,255,0.9); transform: translateY(-3px); }
        .stat-card::before {
          content: ''; position: absolute; top: -50px; right: -50px;
          width: 130px; height: 130px; border-radius: 50%;
          pointer-events: none;
        }
        .stat-icon-wrap {
          width: 48px; height: 48px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.4rem; margin-bottom: 16px;
        }
        .stat-val {
          font-family: 'Syne', sans-serif; font-size: 2.2rem; font-weight: 800;
          line-height: 1; margin-bottom: 4px;
          background: linear-gradient(135deg, var(--plum), var(--orchid));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .stat-label { font-size: 0.78rem; color: var(--text2); font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; }
        .stat-sub-label { font-size: 0.7rem; color: var(--text3); margin-top: 6px; font-style: italic; }

        /* ── MAIN GRID ── */
        .dd-main-grid {
          display: grid; grid-template-columns: 1fr 340px;
          gap: 22px; margin-bottom: 28px;
        }
        @media(max-width:1000px){ .dd-main-grid{ grid-template-columns:1fr; } }

        /* ── PATIENT LIST ── */
        .patient-panel {
          background: var(--glass);
          backdrop-filter: blur(18px) saturate(180%);
          border: 1.5px solid rgba(255,255,255,0.75);
          border-radius: var(--rad);
          box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.9);
          overflow: hidden;
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s;
        }
        .patient-panel.mounted { opacity:1; transform:translateY(0); }
        .panel-header {
          padding: 20px 26px; border-bottom: 1px solid var(--border);
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,0.4);
        }
        .panel-title {
          font-family: 'Syne', sans-serif; font-size: 1rem; font-weight: 800;
          color: var(--text); display: flex; align-items: center; gap: 9px;
        }
        .panel-badge {
          background: rgba(124,58,237,0.1); border: 1px solid rgba(124,58,237,0.2);
          border-radius: 50px; padding: 2px 10px;
          font-size: 0.68rem; font-weight: 700; color: var(--violet);
          letter-spacing: 0.06em;
        }
        .patient-row {
          padding: 16px 26px; border-bottom: 1px solid rgba(124,58,237,0.07);
          cursor: pointer; transition: all 0.22s ease;
          display: flex; align-items: center; gap: 14px;
          position: relative;
        }
        .patient-row::before {
          content: ''; position: absolute; left: 0; top: 0; bottom: 0;
          width: 3px; border-radius: 0 3px 3px 0;
          background: transparent; transition: background 0.22s ease;
        }
        .patient-row:hover { background: rgba(124,58,237,0.04); }
        .patient-row:hover::before { background: var(--orchid); }
        .patient-row.active { background: rgba(124,58,237,0.07); }
        .patient-row.active::before { background: var(--violet); }
        .patient-row:last-child { border-bottom: none; }
        .pat-av {
          width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 0.82rem; font-weight: 800;
          color: #fff; box-shadow: 0 4px 12px rgba(91,45,142,0.25);
        }
        .pat-info { flex: 1; min-width: 0; }
        .pat-name { font-weight: 700; font-size: 0.9rem; color: var(--text); margin-bottom: 4px; }
        .pat-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .pat-date { font-size: 0.72rem; color: var(--text3); }
        .pat-cond {
          font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em;
          padding: 2px 10px; border-radius: 50px; border: 1px solid;
        }
        .pat-right { text-align: right; flex-shrink: 0; }
        .pat-stress-val {
          font-family: 'Syne', sans-serif; font-size: 1.4rem; font-weight: 800;
        }
        .pat-trend { font-size: 0.72rem; font-weight: 700; }

        /* ── DETAIL CARD ── */
        .detail-card {
          background: var(--glass);
          backdrop-filter: blur(18px) saturate(180%);
          border: 1.5px solid rgba(255,255,255,0.75);
          border-radius: var(--rad);
          box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.9);
          overflow: hidden;
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.7s ease 0.3s, transform 0.7s ease 0.3s;
        }
        .detail-card.mounted { opacity:1; transform:translateY(0); }
        .detail-header {
          padding: 20px 22px; border-bottom: 1px solid var(--border);
          background: rgba(255,255,255,0.4);
        }
        .detail-body { padding: 20px 22px; }
        .detail-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 60px 20px; text-align: center;
        }
        .detail-empty-icon { font-size: 2.8rem; margin-bottom: 14px; opacity: 0.4; }
        .detail-empty-text { font-size: 0.85rem; color: var(--text3); font-style: italic; }
        .detail-av-wrap {
          width: 64px; height: 64px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 1.2rem; font-weight: 800;
          color: #fff; margin-bottom: 14px;
          box-shadow: 0 8px 24px rgba(91,45,142,0.3);
        }
        .detail-name {
          font-family: 'Syne', sans-serif; font-size: 1.15rem; font-weight: 800; color: var(--text); margin-bottom: 4px;
        }
        .detail-id { font-size: 0.72rem; color: var(--text3); margin-bottom: 12px; }
        .detail-tag {
          display: inline-block; padding: 4px 14px; border-radius: 50px;
          font-size: 0.7rem; font-weight: 700; border: 1px solid; letter-spacing: 0.06em;
          margin-bottom: 20px;
        }
        .detail-row {
          background: rgba(124,58,237,0.05); border: 1px solid rgba(124,58,237,0.1);
          border-radius: 14px; padding: 14px; margin-bottom: 10px;
        }
        .detail-row-label { font-size: 0.68rem; color: var(--text3); text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; margin-bottom: 5px; }
        .detail-row-val { font-family: 'Syne', sans-serif; font-size: 1.05rem; font-weight: 800; color: var(--text); }
        .btn-full-report {
          width: 100%; padding: 13px; border-radius: 14px; border: none; cursor: pointer;
          background: linear-gradient(135deg, var(--plum), var(--violet), var(--orchid));
          color: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 0.88rem; font-weight: 700;
          box-shadow: 0 8px 24px rgba(91,45,142,0.35);
          transition: all 0.2s ease; position: relative; overflow: hidden; margin-top: 16px;
          letter-spacing: 0.02em;
        }
        .btn-full-report::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%);
          pointer-events: none;
        }
        .btn-full-report:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(91,45,142,0.45); }

        /* ── QUICK ACTIONS ── */
        .dd-actions {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.7s ease 0.4s, transform 0.7s ease 0.4s;
        }
        .dd-actions.mounted { opacity:1; transform:translateY(0); }
        @media(max-width:900px){ .dd-actions{ grid-template-columns:1fr 1fr; } }
        .action-card {
          background: var(--glass);
          backdrop-filter: blur(18px) saturate(180%);
          border: 1.5px solid rgba(255,255,255,0.75);
          border-radius: var(--rad); padding: 26px 22px;
          cursor: pointer; text-align: left;
          box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.9);
          transition: all 0.24s cubic-bezier(.4,0,.2,1);
          position: relative; overflow: hidden;
        }
        .action-card:hover {
          transform: translateY(-5px) scale(1.01);
          box-shadow: 0 28px 64px rgba(91,45,142,0.2), inset 0 1px 0 rgba(255,255,255,0.9);
        }
        .action-card::before {
          content: ''; position: absolute; top: -50px; right: -50px;
          width: 140px; height: 140px; border-radius: 50%;
          pointer-events: none; opacity: 0.5; transition: opacity 0.25s;
        }
        .action-card:hover::before { opacity: 1; }
        .action-icon-wrap {
          width: 50px; height: 50px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; margin-bottom: 16px;
        }
        .action-label {
          font-family: 'Syne', sans-serif; font-size: 0.9rem; font-weight: 800;
          color: var(--text); margin-bottom: 5px;
        }
        .action-desc { font-size: 0.78rem; color: var(--text2); line-height: 1.5; }
        .action-arrow {
          font-size: 0.78rem; font-weight: 700; margin-top: 14px;
          opacity: 0; transform: translateX(-6px);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .action-card:hover .action-arrow { opacity: 1; transform: translateX(0); }
      `}</style>

      <div className="dd-root">

        {/* Particles */}
        {particles.map(p => (
          <div key={p.id} className="dd-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: p.size, height: p.size,
            animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`,
          }} />
        ))}

        {/* ── NAV ── */}
        <nav className={`dd-nav ${mounted ? "mounted" : ""}`}>
          <div className="dd-nav-inner">
            <div className="dd-logo">
              <div className="dd-logo-dot" />
              NeuralCalm
            </div>

            <div className="dd-nav-links">
              <button className="dd-nav-link" onClick={() => document.getElementById("patients-section")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                Patients
              </button>
              <button className="dd-nav-link" onClick={() => navigate("/consultation")}>
                Consultations
              </button>
              <button className="dd-nav-link" onClick={() => navigate("/monthly-report")}>
                Reports
              </button>
            </div>

            <div className="dd-nav-right">
              <div className="dd-doctor-pill">
                <div className="dd-doctor-av">RS</div>
                <div>
                  <div className="dd-doctor-name">Dr. Robert Smith</div>
                  <div className="dd-doctor-role">Clinical Psychologist</div>
                </div>
                <div className="dd-online-dot" style={{ marginLeft: 6 }} />
              </div>
              <button className="btn-logout" onClick={() => navigate("/")}>
                Log Out
              </button>
            </div>
          </div>
        </nav>

        {/* ── CONTENT ── */}
        <div className="dd-content">

          {/* Banner */}
          <div className={`dd-banner ${mounted ? "mounted" : ""}`}>
            <div className="banner-left">
              <div className="banner-eyebrow">
                <div className="banner-dot" />
                Doctor Portal · Live Dashboard
              </div>
              <div className="banner-title">Welcome back, Dr. Smith! 👋</div>
              <div className="banner-sub">Stress Management & Mental Health · {patients.length} patients under care</div>
            </div>
            <div className="banner-right">
              <button className="btn-report" onClick={() => navigate("/monthly-report")}>
                📊 View Analytics
              </button>
              <button className="btn-report-solid" onClick={() => navigate("/monthly-report")}>
                ✦ Generate Report
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="dd-stats">
            {stats.map((s, i) => (
              <div key={i} className={`stat-card ${mounted ? "mounted" : ""}`}
                style={{ transitionDelay: `${0.15 + i * 0.08}s` }}>
                <div style={{ position: "absolute", top: -50, right: -50, width: 130, height: 130, borderRadius: "50%", background: s.color + "18", pointerEvents: "none" }} />
                <div className="stat-icon-wrap" style={{ background: s.color + "14", border: `1.5px solid ${s.color}28` }}>
                  {s.icon}
                </div>
                <div className="stat-val">
                  <Counter end={s.value} suffix={s.suffix} />
                </div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-sub-label">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div className="dd-main-grid">

            {/* Patient list */}
            <div id="patients-section" className={`patient-panel ${mounted ? "mounted" : ""}`}>
              <div className="panel-header">
                <div className="panel-title">
                  👥 Patient List
                  <span className="panel-badge">{patients.length} Active</span>
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text3)", fontStyle: "italic" }}>
                  Click a patient to view details →
                </div>
              </div>

              {patients.map((p) => {
                const color = stressColor(p.stress);
                const bg    = stressBg(p.stress);
                const bord  = stressBorder(p.stress);
                const avColors = [
                  "linear-gradient(135deg,#5B2D8E,#7C3AED)",
                  "linear-gradient(135deg,#be185d,#EC4899)",
                  "linear-gradient(135deg,#065f46,#10b981)",
                  "linear-gradient(135deg,#92400e,#f59e0b)",
                  "linear-gradient(135deg,#991b1b,#f87171)",
                ];
                return (
                  <div key={p.id} className={`patient-row ${selected?.id === p.id ? "active" : ""}`}
                    onClick={() => setSelected(p)}>
                    <div className="pat-av" style={{ background: avColors[(p.id - 1) % avColors.length] }}>
                      {p.initials}
                    </div>
                    <div className="pat-info">
                      <div className="pat-name">{p.name}</div>
                      <div className="pat-meta">
                        <span className="pat-date">📅 {p.lastVisit}</span>
                        <span className="pat-cond" style={{ background: bg, color, borderColor: bord }}>
                          {p.condition}
                        </span>
                        <span style={{ fontSize: "0.7rem", color: "var(--text3)" }}>
                          {p.sessions} sessions
                        </span>
                      </div>
                      <StressBar level={p.stress} animate={barsReady} />
                    </div>
                    <div className="pat-right">
                      <div className="pat-stress-val" style={{ color }}>{p.stress}%</div>
                      <div className="pat-trend" style={{ color: p.trendDir === "down" ? "#34d399" : p.trendDir === "up" ? "#f87171" : "#fbbf24" }}>
                        {p.trend} Stress
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detail card */}
            <div className={`detail-card ${mounted ? "mounted" : ""}`}>
              <div className="detail-header">
                <div className="panel-title">🔍 Patient Details</div>
              </div>

              {selected ? (() => {
                const color  = stressColor(selected.stress);
                const bg     = stressBg(selected.stress);
                const bord   = stressBorder(selected.stress);
                const avColors = [
                  "linear-gradient(135deg,#5B2D8E,#7C3AED)",
                  "linear-gradient(135deg,#be185d,#EC4899)",
                  "linear-gradient(135deg,#065f46,#10b981)",
                  "linear-gradient(135deg,#92400e,#f59e0b)",
                  "linear-gradient(135deg,#991b1b,#f87171)",
                ];
                return (
                  <div className="detail-body">
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: 20, borderBottom: "1px solid var(--border)", marginBottom: 16 }}>
                      <div className="detail-av-wrap" style={{ background: avColors[(selected.id - 1) % avColors.length] }}>
                        {selected.initials}
                      </div>
                      <div className="detail-name">{selected.name}</div>
                      <div className="detail-id">Patient #NC-200{selected.id}</div>
                      <div className="detail-tag" style={{ background: bg, color, borderColor: bord }}>
                        {selected.status}
                      </div>
                    </div>

                    <div className="detail-row">
                      <div className="detail-row-label">Stress Level</div>
                      <div className="detail-row-val" style={{ color }}>{selected.stress}%</div>
                      <StressBar level={selected.stress} animate={true} />
                    </div>
                    <div className="detail-row">
                      <div className="detail-row-label">Condition</div>
                      <div className="detail-row-val">{selected.condition}</div>
                    </div>
                    <div className="detail-row">
                      <div className="detail-row-label">Sessions Completed</div>
                      <div className="detail-row-val">{selected.sessions} sessions</div>
                    </div>
                    <div className="detail-row">
                      <div className="detail-row-label">Last Visit</div>
                      <div className="detail-row-val">{selected.lastVisit}</div>
                    </div>
                    <div className="detail-row">
                      <div className="detail-row-label">Trend</div>
                      <div className="detail-row-val" style={{
                        color: selected.trendDir === "down" ? "#34d399" : selected.trendDir === "up" ? "#f87171" : "#fbbf24"
                      }}>
                        {selected.trend} {selected.trendDir === "down" ? "Improving" : selected.trendDir === "up" ? "Worsening" : "Stable"}
                      </div>
                    </div>

                    <button className="btn-full-report" onClick={() => navigate("/consultation")}>
                      💬 Start Consultation
                    </button>
                  </div>
                );
              })() : (
                <div className="detail-empty">
                  <div className="detail-empty-icon">👆</div>
                  <div className="detail-empty-text">Select a patient from the list to view their detailed health profile</div>
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className={`dd-actions ${mounted ? "mounted" : ""}`}>
            {quickActions.map((a, i) => (
              <button key={i} className="action-card" onClick={() => navigate(a.route)}>
                <div style={{ position: "absolute", top: -50, right: -50, width: 140, height: 140, borderRadius: "50%", background: a.color + "16", pointerEvents: "none" }} />
                <div className="action-icon-wrap" style={{ background: a.color + "12", border: `1.5px solid ${a.color}24` }}>
                  {a.icon}
                </div>
                <div className="action-label">{a.label}</div>
                <div className="action-desc">{a.desc}</div>
                <div className="action-arrow" style={{ color: a.color }}>Go →</div>
              </button>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}