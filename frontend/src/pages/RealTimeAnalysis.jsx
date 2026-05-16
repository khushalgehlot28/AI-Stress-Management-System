import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { realtime } from "../services/api";
import ParticleField from "../components/ParticleField";

/* ─── Add to index.html <head> ───────────────────────────────────────────────
   <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css" />
─────────────────────────────────────────────────────────────────────────────── */

// ─── Keyframe injection ────────────────────────────────────────────────────────
const KEYFRAMES = `
@keyframes pulseOrb {
  from { transform: scale(1) translate(0,0); opacity:0.7; }
  to   { transform: scale(1.15) translate(20px,20px); opacity:1; }
}
@keyframes fadeDown { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeUp   { from{opacity:0;transform:translateY(20px)}  to{opacity:1;transform:translateY(0)} }
@keyframes scaleIn  { from{opacity:0;transform:scale(0.8)} to{opacity:1;transform:scale(1)} }
@keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0.3} }
@keyframes spin     { to{transform:rotate(360deg)} }
@keyframes ripple   {
  0%   { transform:scale(1); opacity:0.6; }
  100% { transform:scale(2.2); opacity:0; }
}
@keyframes pulseGlow {
  0%,100% { box-shadow: 0 0 16px rgba(239,68,68,0.4); }
  50%      { box-shadow: 0 0 40px rgba(239,68,68,0.8), 0 0 60px rgba(239,68,68,0.3); }
}
@keyframes waveBar {
  0%,100% { transform: scaleY(0.4); }
  50%      { transform: scaleY(1); }
}
@keyframes scanline {
  0%   { transform: translateY(-100%); }
  100% { transform: translateY(200%); }
}
@keyframes countUp {
  from { opacity:0; transform:translateY(8px); }
  to   { opacity:1; transform:translateY(0); }
}
`;

function InjectKeyframes() {
  useEffect(() => {
    const id = "realtime-dash-keyframes";
    if (!document.getElementById(id)) {
      const el = document.createElement("style");
      el.id = id;
      el.textContent = KEYFRAMES;
      document.head.appendChild(el);
    }
  }, []);
  return null;
}

// ─── Stress colour map ─────────────────────────────────────────────────────────
function stressColor(level) {
  if (!level) return { fg: "#a78bfa", bg: "rgba(167,139,250,0.15)", label: "—" };
  const l = level.toLowerCase();
  if (l.includes("low"))  return { fg: "#34d399", bg: "rgba(52,211,153,0.15)",  label: "Low" };
  if (l.includes("high")) return { fg: "#f87171", bg: "rgba(248,113,113,0.15)", label: "High" };
  return { fg: "#fbbf24", bg: "rgba(251,191,36,0.15)", label: "Moderate" };
}

// ─── Audio visualiser bars ─────────────────────────────────────────────────────
function AudioBars({ active }) {
  const bars = Array.from({ length: 20 });
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 32 }}>
      {bars.map((_, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: active ? `${20 + Math.random() * 80}%` : "20%",
            borderRadius: 2,
            background: "linear-gradient(180deg, #a78bfa, #38bdf8)",
            animation: active ? `waveBar ${0.4 + (i % 5) * 0.1}s ease-in-out infinite` : "none",
            animationDelay: `${i * 0.05}s`,
            transformOrigin: "bottom",
            transition: "height 0.15s ease",
          }}
        />
      ))}
    </div>
  );
}

// ─── Confidence arc ────────────────────────────────────────────────────────────
function ConfidenceArc({ value = 0 }) {
  const pct = Math.round(value * 100);
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width="90" height="90" viewBox="0 0 90 90" role="img" aria-label={`Confidence ${pct}%`}>
      <defs>
        <linearGradient id="confGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
      <circle
        cx="45" cy="45" r={r}
        fill="none"
        stroke="url(#confGrad)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transformOrigin: "center", transform: "rotate(-90deg)", transition: "stroke-dashoffset 0.8s ease" }}
      />
      <text x="45" y="41" textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "'DM Mono',monospace", fontSize: 15, fontWeight: 500, fill: "#c4b5fd" }}>
        {pct}%
      </text>
      <text x="45" y="55" textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily: "'Sora',sans-serif", fontSize: 8, fill: "#6b63a0" }}>
        CONF
      </text>
    </svg>
  );
}

// ─── Record pulse button ───────────────────────────────────────────────────────
function RecordButton({ isAnalyzing, onClick }) {
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {isAnalyzing && (
        <>
          <div style={{
            position: "absolute", width: 72, height: 72, borderRadius: "50%",
            border: "2px solid rgba(239,68,68,0.5)",
            animation: "ripple 1.4s ease-out infinite",
          }} />
          <div style={{
            position: "absolute", width: 72, height: 72, borderRadius: "50%",
            border: "2px solid rgba(239,68,68,0.3)",
            animation: "ripple 1.4s ease-out 0.5s infinite",
          }} />
        </>
      )}
      <button
        onClick={onClick}
        style={{
          width: 64, height: 64, borderRadius: "50%",
          border: "none", cursor: "pointer",
          background: isAnalyzing
            ? "linear-gradient(135deg, #ef4444, #b91c1c)"
            : "linear-gradient(135deg, #7c3aed, #38bdf8)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22,
          animation: isAnalyzing ? "pulseGlow 2s ease-in-out infinite" : "none",
          transition: "background 0.3s ease, transform 0.15s ease",
          position: "relative", zIndex: 1,
        }}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.07)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
        aria-label={isAnalyzing ? "Stop analysis" : "Start analysis"}
      >
        {isAnalyzing
          ? <i className="ti ti-square-filled" style={{ color: "#fff", fontSize: 22 }} aria-hidden="true" />
          : <i className="ti ti-video" style={{ color: "#fff", fontSize: 22 }} aria-hidden="true" />
        }
      </button>
    </div>
  );
}

// ─── Trend mini-stat ───────────────────────────────────────────────────────────
function TrendStat({ icon, label, value, color }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 14,
      padding: "14px 16px",
      display: "flex", flexDirection: "column", gap: 6,
      animation: "fadeUp 0.6s ease both",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <i className={`ti ${icon}`} aria-hidden="true" style={{ color, fontSize: 16 }} />
        <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.14em", color: "#4e4673" }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 20, fontWeight: 500, color }}>
        {value ?? "—"}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
function RealTimeAnalysis() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isAnalyzing, setIsAnalyzing]     = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [trends, setTrends]               = useState(null);
  const [error, setError]                 = useState(null);
  const [analysisMode, setAnalysisMode]   = useState("full");
  const [elapsed, setElapsed]             = useState(0);

  const videoRef          = useRef(null);
  const canvasRef         = useRef(null);
  const streamRef         = useRef(null);
  const audioContextRef   = useRef(null);
  const analyserRef       = useRef(null);
  const statusIntervalRef = useRef(null);
  const trendsIntervalRef = useRef(null);
  const timerRef          = useRef(null);
  const isRunningRef      = useRef(false);
  const isStoppingRef     = useRef(false);

  useEffect(() => { return () => stopAnalysis(); }, []);

  // ─── Timer ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isAnalyzing) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isAnalyzing]);

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // ─── Start ───────────────────────────────────────────────────────────────────
  const startAnalysis = async () => {
    if (isRunningRef.current) return;
    try {
      isRunningRef.current = true;
      setError(null);

      let stream;
      let videoAllowed = true;

      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } catch {
        videoAllowed = false;
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      streamRef.current = stream;

      if (videoAllowed && videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      await initAudio(stream);
      await realtime.startAnalysis({ enable_video: videoAllowed, enable_audio: true });

      setIsAnalyzing(true);
      setAnalysisMode(videoAllowed ? "full" : "audio-only");

      statusIntervalRef.current = setInterval(fetchStatus, 2000);
      trendsIntervalRef.current = setInterval(fetchTrends, 30000);

      if (videoAllowed) startVideo();
    } catch {
      isRunningRef.current = false;
      setError("Camera / Mic access failed. Please allow permissions and retry.");
    }
  };

  // ─── Stop ────────────────────────────────────────────────────────────────────
  const stopAnalysis = async () => {
    if (isStoppingRef.current) return;
    isStoppingRef.current = true;
    try {
      isRunningRef.current = false;
      clearInterval(statusIntervalRef.current);
      clearInterval(trendsIntervalRef.current);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current) {
        await audioContextRef.current.close();
        audioContextRef.current = null;
      }
      try { await realtime.stopAnalysis(); } catch {}

      setIsAnalyzing(false);
      setCurrentResult(null);
    } finally {
      isStoppingRef.current = false;
    }
  };

  // ─── Audio ───────────────────────────────────────────────────────────────────
  const initAudio = async (stream) => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioContextRef.current = ctx;
    const analyser = ctx.createAnalyser();
    analyserRef.current = analyser;
    ctx.createMediaStreamSource(stream).connect(analyser);
    analyser.fftSize = 1024;
    processAudio();
  };

  const processAudio = async () => {
    if (!isRunningRef.current) return;
    try {
      const analyser = analyserRef.current;
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      await realtime.processAudioChunk({
        audio_data: Array.from(data).map(v => v / 255),
        sample_rate: audioContextRef.current.sampleRate,
      });
    } catch {}
    setTimeout(processAudio, 200);
  };

  // ─── Video ───────────────────────────────────────────────────────────────────
  const startVideo = () => {
    const processFrame = async () => {
      if (!isRunningRef.current) return;
      try {
        const canvas = canvasRef.current;
        const video  = videoRef.current;
        if (!canvas || !video) return;
        const ctx = canvas.getContext("2d");
        canvas.width  = video.videoWidth  || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0);
        await realtime.processVideoFrame({ frame_data: canvas.toDataURL("image/jpeg", 0.6) });
      } catch {}
      requestAnimationFrame(processFrame);
    };
    requestAnimationFrame(processFrame);
  };

  // ─── Fetch ───────────────────────────────────────────────────────────────────
  const fetchStatus = async () => {
    try {
      const res = await realtime.getStatus();
      if (res?.latest_result) setCurrentResult(res.latest_result);
    } catch {}
  };

  const fetchTrends = async () => {
    try {
      const res = await realtime.getTrends(1);
      setTrends(res);
    } catch {}
  };

  const sc = stressColor(currentResult?.stress_level);

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      <InjectKeyframes />

      <div style={{
        fontFamily: "'Sora', sans-serif",
        background: "linear-gradient(135deg, #0f0c29 0%, #1a1040 40%, #0d1b3e 100%)",
        minHeight: "100vh",
        padding: "2rem 1.5rem 3rem",
        color: "#e2dff5",
        position: "relative",
        overflow: "hidden",
      }}>

        {/* Particle background */}
        <ParticleField count={20} />

        {/* Ambient orbs */}
        <div style={{
          position: "absolute", top: -200, left: -200,
          width: 600, height: 600, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "pulseOrb 6s ease-in-out infinite alternate",
        }} />
        <div style={{
          position: "absolute", bottom: -150, right: -100,
          width: 500, height: 500, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "pulseOrb 8s ease-in-out infinite alternate-reverse",
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 960, margin: "0 auto" }}>

          {/* HEADER */}
          <div style={{ marginBottom: "2rem", animation: "fadeDown 0.7s ease both" }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 10, padding: "6px 14px",
                color: "#a78bfa", fontSize: 13, cursor: "pointer",
                display: "inline-flex", alignItems: "center", gap: 6,
                marginBottom: 20, transition: "background 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
            >
              <i className="ti ti-arrow-left" aria-hidden="true" /> Back
            </button>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#a78bfa", marginBottom: 4 }}>
                  Live Session
                </div>
                <h1 style={{ fontSize: 26, fontWeight: 700, color: "#f0eeff", lineHeight: 1.1, margin: 0 }}>
                  Real-Time Stress Analysis
                </h1>
                <p style={{ fontSize: 13, color: "#7c71b8", marginTop: 4, fontWeight: 300 }}>
                  Multimodal biometric monitoring
                </p>
              </div>

              {/* Mode badge */}
              <div style={{
                background: isAnalyzing ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${isAnalyzing ? "rgba(52,211,153,0.3)" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 99, padding: "6px 16px",
                fontSize: 11, fontWeight: 600, letterSpacing: "0.1em",
                color: isAnalyzing ? "#34d399" : "#4e4673",
                display: "flex", alignItems: "center", gap: 6,
                textTransform: "uppercase",
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: isAnalyzing ? "#34d399" : "#4e4673",
                  animation: isAnalyzing ? "blink 1s ease infinite" : "none",
                }} />
                {isAnalyzing ? analysisMode : "Idle"}
              </div>
            </div>
          </div>

          {/* MAIN GRID */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16, marginBottom: 16 }}>

            {/* VIDEO PANEL */}
            <div style={{
              background: "rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, overflow: "hidden",
              position: "relative",
              animation: "scaleIn 0.5s ease 0.2s both",
            }}>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                style={{ width: "100%", height: 320, objectFit: "cover", display: "block" }}
              />
              <canvas ref={canvasRef} style={{ display: "none" }} />

              {/* Scanline overlay when active */}
              {isAnalyzing && (
                <div style={{
                  position: "absolute", inset: 0, pointerEvents: "none",
                  background: "linear-gradient(180deg, transparent 0%, rgba(124,58,237,0.04) 50%, transparent 100%)",
                  animation: "scanline 3s linear infinite",
                }} />
              )}

              {/* Corner brackets */}
              {["topLeft","topRight","bottomLeft","bottomRight"].map(pos => (
                <div key={pos} style={{
                  position: "absolute",
                  top:    pos.includes("top")    ? 12 : "auto",
                  bottom: pos.includes("bottom") ? 12 : "auto",
                  left:   pos.includes("Left")   ? 12 : "auto",
                  right:  pos.includes("Right")  ? 12 : "auto",
                  width: 16, height: 16,
                  borderTop:    pos.includes("top")    ? "2px solid rgba(167,139,250,0.6)" : "none",
                  borderBottom: pos.includes("bottom") ? "2px solid rgba(167,139,250,0.6)" : "none",
                  borderLeft:   pos.includes("Left")   ? "2px solid rgba(167,139,250,0.6)" : "none",
                  borderRight:  pos.includes("Right")  ? "2px solid rgba(167,139,250,0.6)" : "none",
                }} />
              ))}

              {/* Timer overlay */}
              {isAnalyzing && (
                <div style={{
                  position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)",
                  background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8, padding: "4px 14px",
                  fontFamily: "'DM Mono',monospace", fontSize: 13, color: "#a78bfa",
                }}>
                  {formatTime(elapsed)}
                </div>
              )}

              {/* No camera placeholder */}
              {!isAnalyzing && (
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  background: "rgba(15,12,41,0.7)",
                }}>
                  <i className="ti ti-video-off" aria-hidden="true" style={{ fontSize: 40, color: "#3d3460", marginBottom: 10 }} />
                  <p style={{ color: "#4e4673", fontSize: 13 }}>Camera inactive</p>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* CONTROL PANEL */}
              <div style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.09)",
                borderRadius: 18, padding: 22,
                display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
                animation: "fadeUp 0.6s ease 0.3s both",
              }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.14em", color: "#4e4673" }}>
                  {isAnalyzing ? "Recording" : "Ready"}
                </div>

                <RecordButton isAnalyzing={isAnalyzing} onClick={isAnalyzing ? stopAnalysis : startAnalysis} />

                <div style={{ fontSize: 12, color: "#5a5382", textAlign: "center" }}>
                  {isAnalyzing ? "Click to stop session" : "Click to begin analysis"}
                </div>

                {/* Audio visualiser */}
                <div style={{
                  background: "rgba(0,0,0,0.2)", borderRadius: 10,
                  padding: "10px 14px", width: "100%",
                  display: "flex", flexDirection: "column", gap: 6,
                }}>
                  <div style={{ fontSize: 10, color: "#4e4673", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    Audio Input
                  </div>
                  <AudioBars active={isAnalyzing} />
                </div>

                {error && (
                  <div style={{
                    background: "rgba(248,113,113,0.1)",
                    border: "1px solid rgba(248,113,113,0.25)",
                    borderRadius: 10, padding: "10px 14px",
                    fontSize: 12, color: "#f87171", width: "100%",
                    display: "flex", alignItems: "flex-start", gap: 8,
                  }}>
                    <i className="ti ti-alert-circle" aria-hidden="true" style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }} />
                    {error}
                  </div>
                )}
              </div>

              {/* RESULT PANEL */}
              <div style={{
                background: "rgba(255,255,255,0.04)",
                border: `1px solid ${currentResult ? sc.bg : "rgba(255,255,255,0.09)"}`,
                borderRadius: 18, padding: 20, flex: 1,
                animation: "fadeUp 0.6s ease 0.45s both",
                transition: "border-color 0.4s ease",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: isAnalyzing ? "#a78bfa" : "#3d3460",
                    boxShadow: isAnalyzing ? "0 0 6px #a78bfa" : "none",
                    animation: isAnalyzing ? "blink 1.5s ease infinite" : "none",
                  }} />
                  <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.14em", color: "#4e4673" }}>
                    Live Result
                  </span>
                </div>

                {currentResult ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                    <ConfidenceArc value={currentResult.confidence_score} />

                    <div style={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 28, fontWeight: 500,
                      color: sc.fg,
                      animation: "countUp 0.4s ease",
                    }}>
                      {sc.label}
                    </div>

                    <div style={{
                      background: sc.bg,
                      border: `1px solid ${sc.fg}33`,
                      borderRadius: 99,
                      padding: "4px 16px",
                      fontSize: 11, fontWeight: 600,
                      color: sc.fg, letterSpacing: "0.08em",
                    }}>
                      {currentResult.stress_level}
                    </div>

                    {currentResult.stress_score !== undefined && (
                      <div style={{ fontSize: 12, color: "#5a5382", marginTop: 4 }}>
                        Score:{" "}
                        <span style={{ fontFamily: "'DM Mono',monospace", color: "#a78bfa" }}>
                          {Number(currentResult.stress_score).toFixed(1)}/10
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{
                    display: "flex", flexDirection: "column", alignItems: "center",
                    justifyContent: "center", height: 140, gap: 10,
                  }}>
                    {isAnalyzing ? (
                      <>
                        <div style={{
                          width: 28, height: 28,
                          border: "2px solid rgba(124,58,237,0.2)",
                          borderTopColor: "#7c3aed",
                          borderRadius: "50%",
                          animation: "spin 0.8s linear infinite",
                        }} />
                        <p style={{ color: "#4e4673", fontSize: 13 }}>Analysing...</p>
                      </>
                    ) : (
                      <>
                        <i className="ti ti-chart-scatter" aria-hidden="true" style={{ fontSize: 32, color: "#3d3460" }} />
                        <p style={{ color: "#4e4673", fontSize: 13 }}>Start to see results</p>
                      </>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* TREND STATS ROW */}
          {trends && (
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12,
              animation: "fadeUp 0.6s ease both",
            }}>
              <TrendStat icon="ti-trending-up"  label="Avg Stress"  value={trends.average_stress?.toFixed(1)} color="#a78bfa" />
              <TrendStat icon="ti-flame"         label="Peak"        value={trends.peak_stress?.toFixed(1)}    color="#f87171" />
              <TrendStat icon="ti-leaf"          label="Low"         value={trends.min_stress?.toFixed(1)}     color="#34d399" />
              <TrendStat icon="ti-clock"         label="Sessions"    value={trends.session_count}               color="#38bdf8" />
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default RealTimeAnalysis;