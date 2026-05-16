import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import faceImg from "../assets/face-scan.png.png";

/* ── Animated counter ── */
function Counter({ end, suffix = "", duration = 2000 }) {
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

/* ── Floating particle ── */
function Particle({ x, y, size, delay, dur }) {
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      width: size, height: size, borderRadius: "50%",
      background: "radial-gradient(circle, rgba(167,139,250,0.85), rgba(124,58,237,0.2))",
      animation: `pfloat ${dur}s ${delay}s ease-in-out infinite alternate`,
      pointerEvents: "none",
    }} />
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [scanY, setScanY] = useState(0);
  const [glowPhase, setGlowPhase] = useState(0);
  const [particles] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: 2 + Math.random() * 5, delay: Math.random() * 5, dur: 4 + Math.random() * 7,
    }))
  );
  const [activeFeature, setActiveFeature] = useState(null);

  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  /* scan line */
  useEffect(() => {
    let dir = 1, y = 0;
    const id = setInterval(() => {
      y += dir * 1.1;
      if (y >= 100) dir = -1;
      if (y <= 0) dir = 1;
      setScanY(y);
    }, 14);
    return () => clearInterval(id);
  }, []);

  /* glow phase */
  useEffect(() => {
    const id = setInterval(() => setGlowPhase(p => (p + 1) % 3), 2200);
    return () => clearInterval(id);
  }, []);

  const features = [
    {
      icon: "🧠", title: "AI Facial Analysis",
      desc: "Deep learning models analyse micro-expressions and facial landmarks in real time to detect stress patterns with clinical-grade accuracy.",
      color: "#7c3aed", glow: "rgba(124,58,237,0.18)",
    },
    {
      icon: "🎙️", title: "Voice Stress Detection",
      desc: "Librosa-powered audio pipeline extracts pitch variance, MFCCs, and speech tempo to identify vocal stress markers instantly.",
      color: "#ec4899", glow: "rgba(236,72,153,0.16)",
    },
    {
      icon: "📊", title: "Real-Time Dashboard",
      desc: "Interactive stress score gauges, 30-day trend charts, and emotion breakdowns give you a full picture of your mental wellness.",
      color: "#0ea5e9", glow: "rgba(14,165,233,0.16)",
    },
    {
      icon: "🤖", title: "AI Chat Buddy",
      desc: "Your always-on empathetic AI companion provides personalised coping strategies and breathing exercises based on your current state.",
      color: "#10b981", glow: "rgba(16,185,129,0.16)",
    },
    {
      icon: "📅", title: "Consultant Booking",
      desc: "Browse verified mental health professionals and book appointments directly from the platform with instant confirmation.",
      color: "#f59e0b", glow: "rgba(245,158,11,0.16)",
    },
    {
      icon: "🔐", title: "Privacy First",
      desc: "End-to-end encrypted sessions. HIPAA-ready infrastructure. Your biometric data never leaves your device without consent.",
      color: "#6366f1", glow: "rgba(99,102,241,0.16)",
    },
  ];

  const glowColors = [
    "radial-gradient(circle, rgba(124,58,237,0.38) 0%, transparent 65%)",
    "radial-gradient(circle, rgba(168,85,247,0.30) 0%, transparent 65%)",
    "radial-gradient(circle, rgba(236,72,153,0.22) 0%, transparent 65%)",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --plum: #5B2D8E; --violet: #7C3AED; --orchid: #A855F7;
          --pink: #EC4899; --fog: #F3E8FF;
          --glass: rgba(255,255,255,0.60);
          --shadow: 0 24px 64px rgba(91,45,142,0.18);
        }
        body { font-family: 'DM Sans', sans-serif; overflow-x: hidden; }

        @keyframes pfloat {
          from { transform: translateY(0) rotate(0deg); opacity: 0.4; }
          to   { transform: translateY(-28px) rotate(200deg); opacity: 0.9; }
        }
        @keyframes spinRing {
          from { transform: rotate(0deg); } to { transform: rotate(360deg); }
        }
        @keyframes blink {
          0%,100% { opacity:1; } 50% { opacity:0.35; }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(40px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity:0; } to { opacity:1; }
        }
        @keyframes wave {
          0%,100% { transform:scaleY(0.4); opacity:0.5; }
          50%      { transform:scaleY(1);   opacity:1; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes floatCard {
          0%,100% { transform: translateY(0px) rotate(-1deg); }
          50%      { transform: translateY(-12px) rotate(1deg); }
        }
        @keyframes orbDrift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(24px,32px) scale(1.1); }
        }
        @keyframes navSlide {
          from { opacity:0; transform:translateY(-20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes featureIn {
          from { opacity:0; transform:translateY(30px) scale(0.96); }
          to   { opacity:1; transform:translateY(0)  scale(1); }
        }

        .land-root {
          min-height: 100vh;
          background: #f8f4ff;
          font-family: 'DM Sans', sans-serif;
          overflow-x: hidden;
        }

        /* ── NAV ── */
        .land-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(248,244,255,0.85);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          border-bottom: 1px solid rgba(124,58,237,0.1);
          animation: navSlide 0.6s ease both;
        }
        .land-nav-inner {
          max-width: 1180px; margin: 0 auto;
          padding: 0 40px;
          height: 68px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .land-logo {
          display: flex; align-items: center; gap: 10px;
        }
        .land-logo-dot {
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--orchid);
          box-shadow: 0 0 14px var(--orchid);
          animation: blink 2s ease-in-out infinite;
        }
        .land-logo-text {
          font-family: 'Syne', sans-serif;
          font-weight: 800; font-size: 1.15rem;
          letter-spacing: 0.1em; text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid), var(--pink));
          background-size: 200% auto;
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .land-nav-links {
          display: flex; gap: 36px; list-style: none;
        }
        .land-nav-links a {
          font-size: 0.88rem; font-weight: 500; color: #555;
          text-decoration: none; letter-spacing: 0.02em;
          position: relative; transition: color 0.2s;
        }
        .land-nav-links a::after {
          content: '';
          position: absolute; bottom: -3px; left: 0; right: 0;
          height: 1.5px; background: var(--violet);
          transform: scaleX(0); transition: transform 0.25s ease;
          border-radius: 2px;
        }
        .land-nav-links a:hover { color: var(--violet); }
        .land-nav-links a:hover::after { transform: scaleX(1); }
        .land-nav-cta {
          padding: 9px 22px; border-radius: 50px;
          background: linear-gradient(135deg, var(--violet), var(--orchid));
          color: #fff; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem; font-weight: 600;
          letter-spacing: 0.03em;
          box-shadow: 0 6px 20px rgba(124,58,237,0.35);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .land-nav-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(124,58,237,0.45);
        }

        /* ── HERO ── */
        .land-hero {
          min-height: calc(100vh - 68px);
          max-width: 1180px; margin: 0 auto;
          padding: 80px 40px 60px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px; align-items: center;
          position: relative;
        }
        @media (max-width: 860px) {
          .land-hero { grid-template-columns: 1fr; }
          .land-hero-right { display: none !important; }
        }

        /* Left */
        .land-hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 6px 16px; border-radius: 50px;
          background: rgba(124,58,237,0.08);
          border: 1px solid rgba(124,58,237,0.2);
          font-size: 0.75rem; font-weight: 600;
          color: var(--violet); letter-spacing: 0.08em;
          text-transform: uppercase; margin-bottom: 24px;
        }
        .land-hero-badge-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--violet); animation: blink 1.5s infinite;
        }
        .land-headline {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2.4rem, 4.5vw, 3.8rem);
          font-weight: 800; line-height: 1.1;
          color: #0f0720; margin-bottom: 24px;
        }
        .land-headline-accent {
          background: linear-gradient(135deg, var(--violet), var(--pink));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .land-sub {
          font-size: 1.05rem; color: #6b7280; line-height: 1.7;
          max-width: 460px; margin-bottom: 40px;
          font-weight: 400; font-style: italic;
        }
        .land-btns {
          display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 56px;
        }
        .land-btn-primary {
          padding: 14px 32px; border-radius: 14px; border: none;
          background: linear-gradient(135deg, var(--plum) 0%, var(--violet) 50%, var(--orchid) 100%);
          color: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem; font-weight: 600; cursor: pointer;
          box-shadow: 0 10px 32px rgba(91,45,142,0.38);
          position: relative; overflow: hidden;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          letter-spacing: 0.02em;
        }
        .land-btn-primary::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%);
          pointer-events: none;
        }
        .land-btn-primary:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 16px 40px rgba(91,45,142,0.45);
        }
        .land-btn-secondary {
          padding: 13px 28px; border-radius: 14px;
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(8px);
          border: 1.5px solid rgba(124,58,237,0.3);
          color: var(--violet); font-family: 'DM Sans', sans-serif;
          font-size: 0.93rem; font-weight: 500; cursor: pointer;
          transition: all 0.18s ease;
        }
        .land-btn-secondary:hover {
          background: rgba(124,58,237,0.06);
          border-color: var(--violet);
          transform: translateY(-2px);
        }

        /* Stats */
        .land-stats {
          display: flex; gap: 40px;
          padding-top: 32px;
          border-top: 1px solid rgba(124,58,237,0.1);
        }
        .land-stat-val {
          font-family: 'Syne', sans-serif;
          font-size: 2rem; font-weight: 800;
          background: linear-gradient(135deg, var(--plum), var(--orchid));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .land-stat-label { font-size: 0.75rem; color: #9ca3af; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; margin-top: 2px; }

        /* ── RIGHT VISUAL ── */
        .land-hero-right {
          position: relative; height: 560px;
          display: flex; align-items: center; justify-content: center;
        }
        .land-ring {
          position: absolute; border-radius: 50%;
          border: 1px solid rgba(124,58,237,0.12);
          top: 50%; left: 50%;
          animation: orbDrift ease-in-out infinite alternate;
        }
        .land-glow {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%,-50%);
          width: 360px; height: 360px; border-radius: 50%;
          pointer-events: none; z-index: 0;
          transition: background 2s ease;
        }
        .land-scan-wrap {
          position: relative; width: 288px; height: 288px; z-index: 2;
        }
        .land-spin-ring {
          position: absolute; inset: -7px; border-radius: 50%;
          background: conic-gradient(from 0deg, transparent 0%, rgba(124,58,237,0.7) 25%, rgba(236,72,153,1) 50%, rgba(168,85,247,0.6) 75%, transparent 100%);
          animation: spinRing 2.8s linear infinite;
          padding: 3px;
        }
        .land-spin-ring-inner {
          width: 100%; height: 100%;
          background: linear-gradient(135deg, #ede9ff, #fce7f3);
          border-radius: 50%;
        }
        .land-scan-img {
          position: absolute; inset: 0;
          width: 100%; height: 100%;
          object-fit: cover; border-radius: 50%; z-index: 1;
        }
        .land-scanline {
          position: absolute; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent 0%, rgba(124,58,237,0.4) 15%, rgba(167,139,250,1) 50%, rgba(124,58,237,0.4) 85%, transparent 100%);
          box-shadow: 0 0 14px 4px rgba(124,58,237,0.6);
          z-index: 3; border-radius: 1px; pointer-events: none;
        }
        .land-bracket {
          position: absolute; width: 24px; height: 24px; z-index: 4; pointer-events: none;
        }
        .land-bracket::before, .land-bracket::after {
          content: ''; position: absolute;
          background: var(--orchid);
          box-shadow: 0 0 8px rgba(168,85,247,0.8);
          border-radius: 2px;
        }
        .land-bracket.tl::before { top:0;left:0;width:100%;height:3px; }
        .land-bracket.tl::after  { top:0;left:0;width:3px;height:100%; }
        .land-bracket.tl { top:0;left:0; }
        .land-bracket.tr::before { top:0;right:0;width:100%;height:3px; }
        .land-bracket.tr::after  { top:0;right:0;width:3px;height:100%; }
        .land-bracket.tr { top:0;right:0; }
        .land-bracket.bl::before { bottom:0;left:0;width:100%;height:3px; }
        .land-bracket.bl::after  { bottom:0;left:0;width:3px;height:100%; }
        .land-bracket.bl { bottom:0;left:0; }
        .land-bracket.br::before { bottom:0;right:0;width:100%;height:3px; }
        .land-bracket.br::after  { bottom:0;right:0;width:3px;height:100%; }
        .land-bracket.br { bottom:0;right:0; }

        /* Floating pills */
        .land-pill {
          position: absolute; z-index: 5;
          background: rgba(255,255,255,0.88);
          backdrop-filter: blur(14px);
          border: 1px solid rgba(124,58,237,0.16);
          border-radius: 50px; padding: 9px 18px;
          display: flex; align-items: center; gap: 9px;
          font-size: 0.8rem; font-weight: 600; color: #1e1035;
          box-shadow: 0 10px 30px rgba(91,45,142,0.15);
          animation: floatCard 4s ease-in-out infinite;
          white-space: nowrap;
        }
        .land-pill-dot { width: 8px; height: 8px; border-radius: 50%; animation: blink 1.4s infinite; }

        .land-ai-label {
          position: absolute; bottom: -56px; left: 50%; transform: translateX(-50%);
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.75); backdrop-filter: blur(14px);
          border: 1px solid rgba(124,58,237,0.18); border-radius: 50px;
          padding: 9px 22px; font-size: 0.8rem; font-weight: 600;
          color: var(--plum); letter-spacing: 0.04em; white-space: nowrap;
          box-shadow: 0 6px 20px rgba(91,45,142,0.12);
        }
        .wave-wrap { display: flex; align-items: center; gap: 2.5px; height: 16px; }
        .wave-wrap span {
          display: block; width: 2.5px; background: var(--orchid);
          border-radius: 2px; animation: wave 1s ease-in-out infinite;
        }
        .wave-wrap span:nth-child(1){height:4px;animation-delay:0s}
        .wave-wrap span:nth-child(2){height:11px;animation-delay:.12s}
        .wave-wrap span:nth-child(3){height:16px;animation-delay:.24s}
        .wave-wrap span:nth-child(4){height:11px;animation-delay:.36s}
        .wave-wrap span:nth-child(5){height:4px;animation-delay:.48s}

        /* ── FEATURES ── */
        .land-features {
          background: linear-gradient(180deg, #f8f4ff 0%, #fff 100%);
          padding: 100px 40px;
        }
        .land-section-head { text-align: center; margin-bottom: 64px; }
        .land-section-eyebrow {
          display: inline-block;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--orchid);
          margin-bottom: 14px;
        }
        .land-section-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.9rem, 3.5vw, 2.8rem);
          font-weight: 800; color: #0f0720; line-height: 1.15;
          margin-bottom: 12px;
        }
        .land-section-sub {
          font-size: 0.97rem; color: #6b7280; font-style: italic;
          max-width: 500px; margin: 0 auto; line-height: 1.65;
        }
        .land-features-grid {
          max-width: 1180px; margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 900px) { .land-features-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 600px) { .land-features-grid { grid-template-columns: 1fr; } }
        .land-feat-card {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(16px);
          border: 1.5px solid rgba(124,58,237,0.1);
          border-radius: 22px; padding: 34px 28px;
          cursor: pointer;
          transition: transform 0.24s cubic-bezier(.4,0,.2,1),
                      box-shadow 0.24s ease,
                      border-color 0.24s ease;
          position: relative; overflow: hidden;
          animation: featureIn 0.5s ease both;
        }
        .land-feat-card:hover {
          transform: translateY(-6px) scale(1.01);
          box-shadow: 0 24px 56px rgba(91,45,142,0.16);
        }
        .land-feat-card::before {
          content: '';
          position: absolute; top: -60px; right: -60px;
          width: 160px; height: 160px; border-radius: 50%;
          opacity: 0.5; transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .land-feat-card:hover::before { opacity: 1; }
        .land-feat-icon-wrap {
          width: 56px; height: 56px; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.6rem; margin-bottom: 20px;
          position: relative;
        }
        .land-feat-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.05rem; font-weight: 700;
          color: #0f0720; margin-bottom: 10px;
        }
        .land-feat-desc {
          font-size: 0.875rem; color: #6b7280; line-height: 1.7;
        }
        .land-feat-arrow {
          margin-top: 18px; font-size: 0.82rem; font-weight: 600;
          opacity: 0; transform: translateX(-8px);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .land-feat-card:hover .land-feat-arrow { opacity: 1; transform: translateX(0); }

        /* ── HOW IT WORKS ── */
        .land-how {
          padding: 100px 40px;
          background: linear-gradient(135deg, #0f0720 0%, #1e0a3c 50%, #0f0720 100%);
          position: relative; overflow: hidden;
        }
        .land-how::before {
          content: '';
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(124,58,237,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.06) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .land-how-inner { max-width: 1180px; margin: 0 auto; position: relative; z-index: 1; }
        .land-how .land-section-title { color: #fff; }
        .land-how .land-section-sub { color: rgba(255,255,255,0.55); }
        .land-steps {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 32px; margin-top: 56px;
        }
        @media (max-width: 860px) { .land-steps { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 500px) { .land-steps { grid-template-columns: 1fr; } }
        .land-step {
          text-align: center; position: relative;
        }
        .land-step-num {
          width: 64px; height: 64px; border-radius: 50%;
          background: linear-gradient(135deg, rgba(124,58,237,0.3), rgba(168,85,247,0.2));
          border: 1.5px solid rgba(168,85,247,0.4);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          font-family: 'Syne', sans-serif;
          font-size: 1.4rem; font-weight: 800;
          color: var(--orchid);
          box-shadow: 0 0 24px rgba(124,58,237,0.25);
        }
        .land-step-icon { font-size: 1.6rem; margin-bottom: 14px; }
        .land-step-title {
          font-family: 'Syne', sans-serif;
          font-size: 0.95rem; font-weight: 700; color: #fff; margin-bottom: 8px;
        }
        .land-step-desc { font-size: 0.82rem; color: rgba(255,255,255,0.5); line-height: 1.65; }
        .land-step-connector {
          position: absolute; top: 32px; left: calc(50% + 40px);
          right: calc(-50% + 40px); height: 1px;
          background: linear-gradient(90deg, rgba(168,85,247,0.5), rgba(236,72,153,0.3));
        }

        /* ── CTA ── */
        .land-cta {
          padding: 100px 40px;
          background: #f8f4ff;
        }
        .land-cta-card {
          max-width: 900px; margin: 0 auto;
          background: linear-gradient(135deg, #5B2D8E 0%, #7C3AED 40%, #A855F7 70%, #EC4899 100%);
          border-radius: 32px; padding: 72px 60px;
          text-align: center;
          position: relative; overflow: hidden;
          box-shadow: 0 32px 80px rgba(91,45,142,0.38);
        }
        .land-cta-card::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 80% 60% at 20% 30%, rgba(255,255,255,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .land-cta-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.8rem, 3.5vw, 2.6rem);
          font-weight: 800; color: #fff; margin-bottom: 16px; line-height: 1.2;
        }
        .land-cta-sub {
          font-size: 1rem; color: rgba(255,255,255,0.8); margin-bottom: 40px;
          line-height: 1.65; max-width: 500px; margin-left: auto; margin-right: auto;
          font-style: italic;
        }
        .land-cta-btns { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
        .land-cta-btn-white {
          padding: 15px 36px; border-radius: 14px; border: none;
          background: #fff; color: #5B2D8E;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.97rem; font-weight: 700; cursor: pointer;
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
          transition: all 0.18s ease;
        }
        .land-cta-btn-white:hover { transform: translateY(-3px); box-shadow: 0 14px 32px rgba(0,0,0,0.28); }
        .land-cta-btn-ghost {
          padding: 14px 32px; border-radius: 14px;
          border: 2px solid rgba(255,255,255,0.5);
          background: transparent; color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem; font-weight: 600; cursor: pointer;
          transition: all 0.18s ease;
        }
        .land-cta-btn-ghost:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.8);
          transform: translateY(-2px);
        }

        /* ── FOOTER ── */
        .land-footer {
          background: #0f0720;
          border-top: 1px solid rgba(124,58,237,0.15);
          padding: 40px 40px;
        }
        .land-footer-inner {
          max-width: 1180px; margin: 0 auto;
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
        }
        .land-footer-copy { font-size: 0.8rem; color: rgba(255,255,255,0.35); }
        .land-footer-links { display: flex; gap: 24px; }
        .land-footer-links a {
          font-size: 0.8rem; color: rgba(255,255,255,0.4);
          text-decoration: none; transition: color 0.2s;
        }
        .land-footer-links a:hover { color: var(--orchid); }

        /* ── Mounted transitions ── */
        .hero-left  { opacity:0; transform: translateX(-36px); transition: opacity 0.8s ease, transform 0.8s ease; }
        .hero-left.mounted  { opacity:1; transform: translateX(0); }
        .hero-right-wrap { opacity:0; transform: translateX(36px); transition: opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s; }
        .hero-right-wrap.mounted { opacity:1; transform: translateX(0); }
      `}</style>

      <div className="land-root">

        {/* ── NAVBAR ── */}
        <nav className="land-nav">
          <div className="land-nav-inner">
            <div className="land-logo">
              <div className="land-logo-dot" />
              <span className="land-logo-text">NeuralCalm</span>
            </div>
            <ul className="land-nav-links">
              {["Home", "Features", "How it Works", "About"].map(l => (
                <li key={l}><a href="#">{l}</a></li>
              ))}
            </ul>
            <button className="land-nav-cta" onClick={() => navigate("/login")}>
              Get Started →
            </button>
          </div>
        </nav>

        {/* Particles */}
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
          {particles.map(p => <Particle key={p.id} {...p} />)}
        </div>

        {/* ── HERO ── */}
        <section className="land-hero">

          {/* Left */}
          <div className={`hero-left ${mounted ? "mounted" : ""}`}>
            <div className="land-hero-badge">
              <div className="land-hero-badge-dot" />
              AI-Powered Mental Wellness
            </div>

            <h1 className="land-headline">
              Know Your Stress<br />
              <span className="land-headline-accent">Before It Knows You</span>
            </h1>

            <p className="land-sub">
              Real-time facial expression & voice analysis for early stress detection —
              your always-on virtual wellness buddy, built for the generation that won't slow down.
            </p>

            <div className="land-btns">
              <button className="land-btn-primary" onClick={() => navigate("/Home")}>
                ✦ &nbsp;Start Free Analysis
              </button>
              <button className="land-btn-secondary" onClick={() => navigate("/signup")}>
                Create Account →
              </button>
            </div>

            <div className="land-stats">
              {[
                { end: 10, suffix: "K+", label: "Active Users" },
                { end: 98, suffix: "%",  label: "Accuracy" },
                { end: 24, suffix: "/7", label: "Monitoring" },
                { end: 2,  suffix: "s",  label: "Analysis Time" },
              ].map((s, i) => (
                <div key={i}>
                  <div className="land-stat-val">
                    <Counter end={s.end} suffix={s.suffix} />
                  </div>
                  <div className="land-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right visual */}
          <div className={`land-hero-right hero-right-wrap ${mounted ? "mounted" : ""}`}>

            {/* Rings */}
            {[420, 340, 260].map((sz, i) => (
              <div key={i} className="land-ring" style={{
                width: sz, height: sz,
                marginLeft: -sz/2, marginTop: -sz/2,
                animationDuration: `${5 + i*1.5}s`,
                animationDelay: `${i * 0.7}s`,
              }} />
            ))}

            {/* Glow */}
            <div className="land-glow" style={{ background: glowColors[glowPhase] }} />

            {/* Scan wrap */}
            <div className="land-scan-wrap">
              <div className="land-spin-ring">
                <div className="land-spin-ring-inner" />
              </div>
              <img src={faceImg} alt="AI Face Scan" className="land-scan-img" />
              <div className="land-scanline" style={{ top: `${scanY}%` }} />
              <div className="land-bracket tl" />
              <div className="land-bracket tr" />
              <div className="land-bracket bl" />
              <div className="land-bracket br" />
            </div>

            {/* Pills */}
            <div className="land-pill" style={{ top: "8%", right: "0%", animationDuration: "3.4s" }}>
              <div className="land-pill-dot" style={{ background: "#10b981" }} />
              Stress Level: Low
            </div>
            <div className="land-pill" style={{ bottom: "18%", left: "-4%", animationDuration: "4.2s", animationDelay: "0.9s" }}>
              <div className="land-pill-dot" style={{ background: "#a855f7" }} />
              Emotion: Calm
            </div>
            <div className="land-pill" style={{ top: "40%", right: "-6%", animationDuration: "3.8s", animationDelay: "1.6s" }}>
              <div className="land-pill-dot" style={{ background: "#f59e0b" }} />
              Confidence: 97.4%
            </div>

            {/* AI label */}
            <div className="land-ai-label">
              <div className="wave-wrap">
                {[0,1,2,3,4].map(i => <span key={i} />)}
              </div>
              AI Analysis Active
            </div>

          </div>
        </section>

        {/* ── FEATURES ── */}
        <section className="land-features">
          <div className="land-section-head">
            <span className="land-section-eyebrow">Why NeuralCalm</span>
            <h2 className="land-section-title">Everything Your Mind Needs</h2>
            <p className="land-section-sub">
              A complete mental wellness platform — detection, support, reporting, and professional care, all in one place.
            </p>
          </div>

          <div className="land-features-grid">
            {features.map((f, i) => (
              <div
                key={i}
                className="land-feat-card"
                style={{
                  animationDelay: `${i * 0.1}s`,
                  borderColor: activeFeature === i ? f.color + "55" : "rgba(124,58,237,0.1)",
                  boxShadow: activeFeature === i ? `0 24px 56px ${f.glow}` : "",
                }}
                onMouseEnter={() => setActiveFeature(i)}
                onMouseLeave={() => setActiveFeature(null)}
              >
                <div
                  className="land-feat-card"
                  style={{
                    position: "absolute", top: -60, right: -60,
                    width: 160, height: 160, borderRadius: "50%",
                    background: f.glow, pointerEvents: "none",
                  }}
                />
                <div className="land-feat-icon-wrap" style={{
                  background: f.color + "14",
                  border: `1.5px solid ${f.color}28`,
                }}>
                  {f.icon}
                </div>
                <div className="land-feat-title">{f.title}</div>
                <div className="land-feat-desc">{f.desc}</div>
                <div className="land-feat-arrow" style={{ color: f.color }}>
                  Learn more →
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="land-how">
          <div className="land-how-inner">
            <div className="land-section-head">
              <span className="land-section-eyebrow" style={{ color: "rgba(168,85,247,0.8)" }}>Simple Process</span>
              <h2 className="land-section-title">How It Works</h2>
              <p className="land-section-sub">
                From camera access to personalised coping plan in under 10 seconds.
              </p>
            </div>
            <div className="land-steps">
              {[
                { num: "01", icon: "📸", title: "Capture", desc: "Allow camera & mic access. A 5-second facial snapshot and voice clip are taken." },
                { num: "02", icon: "🧠", title: "Analyse", desc: "DeepFace + Librosa models process your facial emotion and voice stress markers in real time." },
                { num: "03", icon: "📊", title: "Score", desc: "A composite Stress Score (0–100) is generated with emotion breakdown and voice index." },
                { num: "04", icon: "💬", title: "Support", desc: "Personalised coping tips, breathing exercises, and your AI Chat Buddy are ready instantly." },
              ].map((s, i) => (
                <div key={i} className="land-step" style={{ animationDelay: `${i * 0.15}s` }}>
                  {i < 3 && <div className="land-step-connector" />}
                  <div className="land-step-num">{s.num}</div>
                  <div className="land-step-icon">{s.icon}</div>
                  <div className="land-step-title">{s.title}</div>
                  <div className="land-step-desc">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="land-cta">
          <div className="land-cta-card">
            <h2 className="land-cta-title">
              Your Mind Deserves<br />Better Than Silence
            </h2>
            <p className="land-cta-sub">
              Join thousands of users who've taken the first step toward understanding and managing their stress — for free, in seconds.
            </p>
            <div className="land-cta-btns">
              <button className="land-cta-btn-white" onClick={() => navigate("/signup")}>
                Create Free Account →
              </button>
              <button className="land-cta-btn-ghost" onClick={() => navigate("/Home")}>
                Try Demo First
              </button>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="land-footer">
          <div className="land-footer-inner">
            <div>
              <div className="land-logo" style={{ marginBottom: 6 }}>
                <div className="land-logo-dot" />
                <span className="land-logo-text">NeuralCalm</span>
              </div>
              <div className="land-footer-copy">© 2026 NeuralCalm. All rights reserved.</div>
            </div>
            <div className="land-footer-links">
              {["Privacy", "Terms", "Contact", "GitHub"].map(l => (
                <a key={l} href="#">{l}</a>
              ))}
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}