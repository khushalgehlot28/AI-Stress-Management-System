import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import faceImg from "../assets/face-scan.png.png";

/* ─── Floating Orb ─── */
function Orb({ style }) {
  return <div className="orb" style={style} />;
}

/* ─── Animated Counter ─── */
function Counter({ end, suffix = "", duration = 1800 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      let start = 0;
      const step = end / (duration / 16);
      const id = setInterval(() => {
        start = Math.min(start + step, end);
        setCount(Math.floor(start));
        if (start >= end) clearInterval(id);
      }, 16);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{count}{suffix}</span>;
}

export default function Home() {
  const navigate = useNavigate();
  const [isDoctor, setIsDoctor] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scanY, setScanY] = useState(0);
  const [glowPulse, setGlowPulse] = useState(false);
  const [particles, setParticles] = useState([]);

  /* Mount animation */
  useEffect(() => {
    setTimeout(() => setMounted(true), 60);
  }, []);

  /* Scan line animation */
  useEffect(() => {
    let dir = 1;
    let y = 0;
    const id = setInterval(() => {
      y += dir * 1.2;
      if (y >= 100) dir = -1;
      if (y <= 0) dir = 1;
      setScanY(y);
    }, 12);
    return () => clearInterval(id);
  }, []);

  /* Glow pulse */
  useEffect(() => {
    const id = setInterval(() => setGlowPulse(p => !p), 1800);
    return () => clearInterval(id);
  }, []);

  /* Floating particles */
  useEffect(() => {
    setParticles(
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 4,
        dur: 5 + Math.random() * 6,
      }))
    );
  }, []);

  const handleToggle = () => setIsDoctor(d => !d);

  const stats = [
    { value: 98, suffix: "%", label: "Accuracy" },
    { value: 50, suffix: "K+", label: "Users" },
    { value: 2, suffix: "s", label: "Analysis Time" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --plum:   #5B2D8E;
          --violet: #7C3AED;
          --orchid: #A855F7;
          --blush:  #F9A8D4;
          --fog:    #F3E8FF;
          --glass:  rgba(255,255,255,0.55);
          --glass2: rgba(255,255,255,0.22);
          --shadow: 0 32px 80px rgba(91,45,142,0.22);
          --rad: 28px;
        }

        body { font-family: 'DM Sans', sans-serif; }

        .nc-root {
          min-height: 100vh;
          background: linear-gradient(135deg,
            #e9d5ff 0%,
            #fce7f3 35%,
            #ddd6fe 65%,
            #f3e8ff 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 20px;
          position: relative;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── Mesh background ── */
        .nc-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 20% 30%, rgba(167,139,250,0.35) 0%, transparent 70%),
            radial-gradient(ellipse 50% 60% at 80% 70%, rgba(249,168,212,0.30) 0%, transparent 70%),
            radial-gradient(ellipse 40% 40% at 60% 10%, rgba(124,58,237,0.18) 0%, transparent 60%);
          pointer-events: none;
        }

        /* ── Grid overlay ── */
        .nc-root::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
        }

        /* ── Orbs ── */
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          pointer-events: none;
          animation: orbDrift linear infinite alternate;
        }
        @keyframes orbDrift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(20px,30px) scale(1.08); }
        }

        /* ── Particles ── */
        .particle {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.9), rgba(124,58,237,0.3));
          animation: particleFloat ease-in-out infinite alternate;
          pointer-events: none;
        }
        @keyframes particleFloat {
          from { transform: translateY(0) rotate(0deg); opacity: 0.5; }
          to   { transform: translateY(-22px) rotate(180deg); opacity: 1; }
        }

        /* ── Layout ── */
        .nc-grid {
          max-width: 1120px;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: center;
          position: relative;
          z-index: 1;
        }
        @media (max-width: 860px) {
          .nc-grid { grid-template-columns: 1fr; gap: 32px; }
          .nc-right { display: none !important; }
        }

        /* ── Card ── */
        .nc-card {
          background: var(--glass);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border-radius: var(--rad);
          border: 1.5px solid rgba(255,255,255,0.75);
          box-shadow: var(--shadow),
                      inset 0 1px 0 rgba(255,255,255,0.9);
          padding: 44px 40px 40px;
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .nc-card.mounted {
          opacity: 1;
          transform: translateY(0);
        }
        .nc-card::before {
          content: '';
          position: absolute;
          top: -80px; right: -80px;
          width: 220px; height: 220px;
          background: radial-gradient(circle, rgba(167,139,250,0.25), transparent 65%);
          border-radius: 50%;
          pointer-events: none;
        }

        /* ── Brand ── */
        .nc-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 32px;
        }
        .nc-brand-dot {
          width: 10px; height: 10px;
          background: var(--orchid);
          border-radius: 50%;
          box-shadow: 0 0 12px var(--orchid);
          animation: blink 2s ease-in-out infinite;
        }
        @keyframes blink {
          0%,100% { opacity: 1; box-shadow: 0 0 12px var(--orchid); }
          50%      { opacity: 0.4; box-shadow: 0 0 4px var(--orchid); }
        }
        .nc-brand-name {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Toggle ── */
        .nc-toggle-wrap {
          display: inline-flex;
          background: rgba(91,45,142,0.08);
          border: 1px solid rgba(124,58,237,0.15);
          border-radius: 50px;
          padding: 4px;
          margin-bottom: 36px;
          gap: 2px;
        }
        .nc-toggle-btn {
          padding: 8px 22px;
          border-radius: 50px;
          border: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.28s cubic-bezier(.4,0,.2,1);
          background: transparent;
          color: #888;
        }
        .nc-toggle-btn.active-patient {
          background: linear-gradient(135deg, var(--violet), var(--orchid));
          color: #fff;
          box-shadow: 0 4px 16px rgba(124,58,237,0.38);
        }
        .nc-toggle-btn.active-doctor {
          background: linear-gradient(135deg, #10b981, #34d399);
          color: #fff;
          box-shadow: 0 4px 16px rgba(16,185,129,0.38);
        }

        /* ── Role badge ── */
        .nc-role-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 14px;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 14px;
          transition: all 0.35s ease;
        }
        .nc-role-badge.patient {
          background: rgba(124,58,237,0.1);
          color: var(--violet);
          border: 1px solid rgba(124,58,237,0.2);
        }
        .nc-role-badge.doctor {
          background: rgba(16,185,129,0.1);
          color: #059669;
          border: 1px solid rgba(16,185,129,0.25);
        }
        .nc-role-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          animation: blink 1.5s ease-in-out infinite;
        }
        .patient .nc-role-dot { background: var(--violet); }
        .doctor  .nc-role-dot { background: #10b981; }

        /* ── Headline ── */
        .nc-headline {
          font-family: 'Syne', sans-serif;
          font-size: 2.15rem;
          font-weight: 800;
          line-height: 1.15;
          color: #1e1035;
          margin-bottom: 12px;
          transition: all 0.35s ease;
        }
        .nc-sub {
          font-size: 0.95rem;
          color: #6b7280;
          line-height: 1.6;
          margin-bottom: 34px;
          font-weight: 400;
          font-style: italic;
        }

        /* ── Buttons ── */
        .nc-btn-primary {
          width: 100%;
          padding: 15px 0;
          border-radius: 16px;
          border: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.97rem;
          font-weight: 600;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          margin-bottom: 12px;
          letter-spacing: 0.02em;
        }
        .nc-btn-primary.patient-btn {
          background: linear-gradient(135deg, #5B2D8E 0%, #7C3AED 50%, #A855F7 100%);
          color: #fff;
          box-shadow: 0 8px 28px rgba(91,45,142,0.38);
        }
        .nc-btn-primary.doctor-btn {
          background: linear-gradient(135deg, #065f46 0%, #10b981 50%, #34d399 100%);
          color: #fff;
          box-shadow: 0 8px 28px rgba(16,185,129,0.38);
        }
        .nc-btn-primary:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 14px 36px rgba(91,45,142,0.45);
        }
        .nc-btn-primary:active { transform: translateY(0) scale(0.99); }
        .nc-btn-primary::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%);
          pointer-events: none;
        }

        .nc-btn-secondary {
          width: 100%;
          padding: 14px 0;
          border-radius: 16px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.18s ease;
          background: rgba(255,255,255,0.5);
          backdrop-filter: blur(8px);
          letter-spacing: 0.02em;
        }
        .nc-btn-secondary.patient-outline {
          border: 1.5px solid rgba(124,58,237,0.4);
          color: var(--violet);
        }
        .nc-btn-secondary.patient-outline:hover {
          background: rgba(124,58,237,0.08);
          border-color: var(--violet);
          transform: translateY(-1px);
        }
        .nc-btn-secondary.doctor-outline {
          border: 1.5px solid rgba(16,185,129,0.4);
          color: #059669;
        }
        .nc-btn-secondary.doctor-outline:hover {
          background: rgba(16,185,129,0.07);
          border-color: #10b981;
          transform: translateY(-1px);
        }

        /* ── Stats bar ── */
        .nc-stats {
          display: flex;
          justify-content: space-around;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid rgba(124,58,237,0.12);
        }
        .nc-stat {
          text-align: center;
        }
        .nc-stat-val {
          font-family: 'Syne', sans-serif;
          font-size: 1.45rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--plum), var(--orchid));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .nc-stat-label {
          font-size: 0.72rem;
          color: #9ca3af;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-top: 2px;
        }
        .nc-stat-divider {
          width: 1px;
          background: rgba(124,58,237,0.12);
          align-self: stretch;
        }

        /* ── RIGHT panel ── */
        .nc-right {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          height: 520px;
          opacity: 0;
          transform: translateX(32px);
          transition: opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s;
        }
        .nc-right.mounted { opacity: 1; transform: translateX(0); }

        /* Background rings */
        .nc-ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(124,58,237,0.15);
          animation: ringPulse ease-in-out infinite;
        }
        @keyframes ringPulse {
          0%,100% { transform: translate(-50%,-50%) scale(1); opacity: 0.6; }
          50%      { transform: translate(-50%,-50%) scale(1.04); opacity: 1; }
        }

        /* Scan circle */
        .nc-scan-wrap {
          position: relative;
          width: 280px;
          height: 280px;
          z-index: 2;
        }

        /* Rotating border */
        .nc-scan-ring {
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          background: conic-gradient(
            from 0deg,
            transparent 0%,
            rgba(124,58,237,0.7) 25%,
            rgba(168,85,247,1) 50%,
            rgba(249,168,212,0.8) 75%,
            transparent 100%
          );
          animation: spinRing 3s linear infinite;
          padding: 3px;
        }
        @keyframes spinRing {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .nc-scan-ring-inner {
          width: 100%; height: 100%;
          background: linear-gradient(135deg, #e9d5ff, #f3e8ff);
          border-radius: 50%;
        }

        /* Image */
        .nc-scan-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          z-index: 1;
        }

        /* Scan line */
        .nc-scanline {
          position: absolute;
          left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg,
            transparent 0%,
            rgba(124,58,237,0.4) 15%,
            rgba(167,139,250,0.95) 50%,
            rgba(124,58,237,0.4) 85%,
            transparent 100%);
          box-shadow: 0 0 12px 3px rgba(124,58,237,0.55);
          z-index: 3;
          pointer-events: none;
          border-radius: 1px;
        }

        /* Corner brackets */
        .nc-bracket {
          position: absolute;
          width: 22px;
          height: 22px;
          z-index: 4;
          pointer-events: none;
        }
        .nc-bracket::before,
        .nc-bracket::after {
          content: '';
          position: absolute;
          background: var(--orchid);
          box-shadow: 0 0 8px rgba(168,85,247,0.7);
        }
        .nc-bracket.tl { top: 0; left: 0; }
        .nc-bracket.tl::before { top:0; left:0; width:100%; height:3px; border-radius:2px 0 0 0; }
        .nc-bracket.tl::after  { top:0; left:0; width:3px; height:100%; border-radius:2px 0 0 0; }
        .nc-bracket.tr { top: 0; right: 0; }
        .nc-bracket.tr::before { top:0; right:0; width:100%; height:3px; border-radius:0 2px 0 0; }
        .nc-bracket.tr::after  { top:0; right:0; width:3px; height:100%; border-radius:0 2px 0 0; }
        .nc-bracket.bl { bottom: 0; left: 0; }
        .nc-bracket.bl::before { bottom:0; left:0; width:100%; height:3px; border-radius:0 0 0 2px; }
        .nc-bracket.bl::after  { bottom:0; left:0; width:3px; height:100%; border-radius:0 0 0 2px; }
        .nc-bracket.br { bottom: 0; right: 0; }
        .nc-bracket.br::before { bottom:0; right:0; width:100%; height:3px; border-radius:0 0 2px 0; }
        .nc-bracket.br::after  { bottom:0; right:0; width:3px; height:100%; border-radius:0 0 2px 0; }

        /* Floating data pills */
        .nc-pill {
          position: absolute;
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(124,58,237,0.18);
          border-radius: 50px;
          padding: 8px 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          color: #1e1035;
          box-shadow: 0 8px 24px rgba(91,45,142,0.15);
          z-index: 5;
          animation: pillFloat ease-in-out infinite alternate;
          white-space: nowrap;
        }
        @keyframes pillFloat {
          from { transform: translateY(0); }
          to   { transform: translateY(-8px); }
        }
        .nc-pill-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          animation: blink 1.5s ease-in-out infinite;
        }

        /* AI label */
        .nc-ai-label {
          position: absolute;
          bottom: -52px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(124,58,237,0.2);
          border-radius: 50px;
          padding: 8px 20px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--plum);
          letter-spacing: 0.04em;
          white-space: nowrap;
          box-shadow: 0 4px 16px rgba(91,45,142,0.12);
        }
        .nc-ai-wave {
          display: flex;
          align-items: center;
          gap: 2px;
          height: 14px;
        }
        .nc-ai-wave span {
          display: block;
          width: 2px;
          background: var(--orchid);
          border-radius: 2px;
          animation: wave 1s ease-in-out infinite;
        }
        .nc-ai-wave span:nth-child(1) { height: 4px;  animation-delay: 0s; }
        .nc-ai-wave span:nth-child(2) { height: 10px; animation-delay: 0.15s; }
        .nc-ai-wave span:nth-child(3) { height: 14px; animation-delay: 0.3s; }
        .nc-ai-wave span:nth-child(4) { height: 10px; animation-delay: 0.45s; }
        .nc-ai-wave span:nth-child(5) { height: 4px;  animation-delay: 0.6s; }
        @keyframes wave {
          0%,100% { transform: scaleY(0.5); opacity: 0.5; }
          50%      { transform: scaleY(1);   opacity: 1; }
        }

        /* Glow behind circle */
        .nc-glow {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%,-50%);
          width: 340px; height: 340px;
          border-radius: 50%;
          transition: all 1.8s ease;
          pointer-events: none;
          z-index: 0;
        }

        /* Divider */
        .nc-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px 0;
        }
        .nc-divider-line {
          flex: 1;
          height: 1px;
          background: rgba(124,58,237,0.15);
        }
        .nc-divider-text {
          font-size: 0.72rem;
          color: #c4b5fd;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Trust row */
        .nc-trust {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 0.72rem;
          color: #9ca3af;
          margin-top: 8px;
          font-style: italic;
        }
        .nc-trust-icon {
          width: 14px; height: 14px;
          color: #a855f7;
        }
      `}</style>

      <div className="nc-root">

        {/* Orbs */}
        <Orb style={{ width: 400, height: 400, top: "-10%", left: "-8%", background: "rgba(167,139,250,0.28)", animationDuration: "9s" }} />
        <Orb style={{ width: 320, height: 320, bottom: "-8%", right: "-6%", background: "rgba(249,168,212,0.25)", animationDuration: "11s", animationDelay: "2s" }} />
        <Orb style={{ width: 200, height: 200, top: "55%", left: "40%", background: "rgba(124,58,237,0.15)", animationDuration: "7s", animationDelay: "1s" }} />

        {/* Particles */}
        {particles.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

        <div className="nc-grid">

          {/* ── LEFT CARD ── */}
          <div className={`nc-card ${mounted ? "mounted" : ""}`}>

            {/* Brand */}
            <div className="nc-brand">
              <div className="nc-brand-dot" />
              <span className="nc-brand-name">NeuralCalm</span>
            </div>

            {/* Toggle */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
              <div className="nc-toggle-wrap">
                <button
                  className={`nc-toggle-btn ${!isDoctor ? "active-patient" : ""}`}
                  onClick={() => setIsDoctor(false)}
                >
                  🧑‍💼 Patient
                </button>
                <button
                  className={`nc-toggle-btn ${isDoctor ? "active-doctor" : ""}`}
                  onClick={() => setIsDoctor(true)}
                >
                  🩺 Doctor
                </button>
              </div>
            </div>

            {/* Role badge */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
              <div className={`nc-role-badge ${isDoctor ? "doctor" : "patient"}`}>
                <div className="nc-role-dot" />
                {isDoctor ? "Doctor Portal" : "Patient Access"}
              </div>
            </div>

            {/* Headline */}
            <h1 className="nc-headline" style={{ textAlign: "center" }}>
              {isDoctor
                ? <>Deliver Care,<br />Powered by AI</>
                : <>Understand Your<br />Mind in Seconds</>}
            </h1>

            <p className="nc-sub" style={{ textAlign: "center" }}>
              {isDoctor
                ? "Monitor patients, track stress analytics, and deliver AI-assisted care — all from one dashboard."
                : "Real-time facial & voice analysis for early stress detection. Your virtual wellness buddy, always on."}
            </p>

            {/* Buttons */}
            <button
              className={`nc-btn-primary ${isDoctor ? "doctor-btn" : "patient-btn"}`}
              onClick={() => navigate(isDoctor ? "/doctor-login" : "/login")}
            >
              {isDoctor ? "🩺  Sign in as Doctor" : "✦  Log In"}
            </button>

            <div className="nc-divider">
              <div className="nc-divider-line" />
              <span className="nc-divider-text">or</span>
              <div className="nc-divider-line" />
            </div>

            <button
              className={`nc-btn-secondary ${isDoctor ? "doctor-outline" : "patient-outline"}`}
              onClick={() => navigate(isDoctor ? "/doctor-signup" : "/signup")}
            >
              {isDoctor ? "Register as Doctor →" : "Create Free Account →"}
            </button>

            {/* Trust */}
            <div className="nc-trust">
              <svg className="nc-trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              End-to-end encrypted · HIPAA-ready · No data stored
            </div>

            {/* Stats */}
            <div className="nc-stats">
              {stats.map((s, i) => (
                <div key={i} style={{ display: "contents" }}>
                  <div className="nc-stat">
                    <div className="nc-stat-val">
                      <Counter end={s.value} suffix={s.suffix} />
                    </div>
                    <div className="nc-stat-label">{s.label}</div>
                  </div>
                  {i < stats.length - 1 && <div className="nc-stat-divider" />}
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className={`nc-right ${mounted ? "mounted" : ""}`}>

            {/* Background rings */}
            {[380, 310, 240].map((size, i) => (
              <div
                key={i}
                className="nc-ring"
                style={{
                  width: size,
                  height: size,
                  top: "50%",
                  left: "50%",
                  animationDuration: `${4 + i}s`,
                  animationDelay: `${i * 0.6}s`,
                }}
              />
            ))}

            {/* Glow */}
            <div
              className="nc-glow"
              style={{
                background: glowPulse
                  ? "radial-gradient(circle, rgba(124,58,237,0.32) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(168,85,247,0.22) 0%, transparent 70%)",
              }}
            />

            {/* Scan circle */}
            <div className="nc-scan-wrap">

              {/* Rotating conic ring */}
              <div className="nc-scan-ring">
                <div className="nc-scan-ring-inner" />
              </div>

              {/* Image */}
              <img src={faceImg} alt="AI Face Analysis" className="nc-scan-img" />

              {/* Scan line */}
              <div
                className="nc-scanline"
                style={{ top: `${scanY}%` }}
              />

              {/* Corner brackets */}
              <div className="nc-bracket tl" />
              <div className="nc-bracket tr" />
              <div className="nc-bracket bl" />
              <div className="nc-bracket br" />

            </div>

            {/* Floating pills */}
            <div className="nc-pill" style={{ top: "12%", right: "2%", animationDuration: "3.2s" }}>
              <div className="nc-pill-dot" style={{ background: "#10b981" }} />
              Stress: Low
            </div>

            <div className="nc-pill" style={{ bottom: "22%", left: "0%", animationDuration: "4s", animationDelay: "0.8s" }}>
              <div className="nc-pill-dot" style={{ background: "#a855f7" }} />
              Emotion: Calm
            </div>

            <div className="nc-pill" style={{ top: "38%", right: "-4%", animationDuration: "3.6s", animationDelay: "1.4s" }}>
              <div className="nc-pill-dot" style={{ background: "#f59e0b" }} />
              Confidence: 97%
            </div>

            {/* AI label */}
            <div className="nc-ai-label">
              <div className="nc-ai-wave">
                {[0,1,2,3,4].map(i => <span key={i} />)}
              </div>
              AI Analysis Active
            </div>

          </div>
        </div>
      </div>
    </>
  );
}