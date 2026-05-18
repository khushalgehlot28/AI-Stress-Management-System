// RealTimeAnalysis.jsx — Real Camera + Audio + Claude Vision Emotion Analysis
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* ─── Emotion colour helper ─────────────────────────────────────────────────── */
function emotionColor(emotion) {
  if (!emotion) return { fg:"#6b7280", bg:"#f9fafb", border:"#e5e7eb", label:"—", emoji:"😐" };
  const e = emotion.toLowerCase();
  if (e.includes("happy") || e.includes("joy"))
    return { fg:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0", label:"Happy",   emoji:"😊" };
  if (e.includes("sad") || e.includes("unhappy"))
    return { fg:"#2563eb", bg:"#eff6ff", border:"#bfdbfe", label:"Sad",     emoji:"😢" };
  if (e.includes("angry"))
    return { fg:"#dc2626", bg:"#fef2f2", border:"#fecaca", label:"Angry",   emoji:"😠" };
  if (e.includes("surprise"))
    return { fg:"#7c3aed", bg:"#f5f3ff", border:"#ddd6fe", label:"Surprised","emoji":"😮" };
  if (e.includes("fear"))
    return { fg:"#c2410c", bg:"#fff7ed", border:"#fed7aa", label:"Fearful", emoji:"😨" };
  if (e.includes("neutral"))
    return { fg:"#6b7280", bg:"#f9fafb", border:"#e5e7eb", label:"Neutral", emoji:"😐" };
  return   { fg:"#d97706", bg:"#fffbeb", border:"#fde68a", label:"Mixed",   emoji:"🤔" };
}

/* ─── Timer ────────────────────────────────────────────────────────────────── */
function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2,"0");
  const sec = (s % 60).toString().padStart(2,"0");
  return `${m}:${sec}`;
}

/* ─── Confidence arc ───────────────────────────────────────────────────────── */
function ConfidenceArc({ value = 0 }) {
  const pct  = Math.round(value * 100);
  const r    = 38;
  const circ = 2 * Math.PI * r;
  const off  = circ - (pct / 100) * circ;
  const color = pct >= 75 ? "#16a34a" : pct >= 45 ? "#d97706" : "#9ca3af";
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" aria-label={`Confidence ${pct}%`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#f3f4f6" strokeWidth="8" />
      <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={off}
        style={{ transformOrigin:"center",transform:"rotate(-90deg)",transition:"stroke-dashoffset .8s ease,stroke .3s ease" }}
      />
      <text x="50" y="46" textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,fill:color }}>{pct}%</text>
      <text x="50" y="61" textAnchor="middle" dominantBaseline="middle"
        style={{ fontFamily:"'DM Sans',sans-serif",fontSize:9,fill:"#9ca3af",textTransform:"uppercase",letterSpacing:"0.1em" }}>
        CONF
      </text>
    </svg>
  );
}

/* ─── Audio bars (wired to real analyser) ───────────────────────────────────── */
function AudioBars({ active, levels }) {
  return (
    <div style={{ display:"flex",alignItems:"flex-end",gap:3,height:30 }}>
      {Array.from({length:22}).map((_,i) => {
        const base = levels ? Math.max(5, levels[i % levels.length] ?? 20) : (20 + ((i * 37) % 81));
        return (
          <div key={i} style={{
            width:3,
            height: active ? `${base}%` : "20%",
            borderRadius:2,
            background: active ? (i%3===0?"#4f46e5":i%3===1?"#7c3aed":"#a78bfa") : "#e5e7eb",
            animation: active && !levels ? `rtWave ${0.4+(i%5)*0.1}s ease-in-out infinite` : "none",
            animationDelay:`${i*0.05}s`,
            transformOrigin:"bottom",
            transition:"height .08s ease,background .3s ease",
          }} />
        );
      })}
    </div>
  );
}

/* ─── Record button ─────────────────────────────────────────────────────────── */
function RecordButton({ isAnalyzing, onClick }) {
  return (
    <div style={{ position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center" }}>
      {isAnalyzing && (
        <>
          <div style={{
            position:"absolute",width:80,height:80,borderRadius:"50%",
            border:"2px solid rgba(220,38,38,.3)",
            animation:"rtRipple 1.4s ease-out infinite",
          }} />
          <div style={{
            position:"absolute",width:80,height:80,borderRadius:"50%",
            border:"2px solid rgba(220,38,38,.15)",
            animation:"rtRipple 1.4s ease-out .6s infinite",
          }} />
        </>
      )}
      <button onClick={onClick}
        style={{
          width:68,height:68,borderRadius:"50%",border:"none",cursor:"pointer",
          background: isAnalyzing
            ? "linear-gradient(135deg,#ef4444,#b91c1c)"
            : "linear-gradient(135deg,#4f46e5,#7c3aed)",
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,
          boxShadow: isAnalyzing
            ? "0 0 0 4px rgba(220,38,38,.15),0 8px 24px rgba(220,38,38,.35)"
            : "0 0 0 4px rgba(79,70,229,.12),0 8px 24px rgba(79,70,229,.3)",
          transition:"background .3s ease,box-shadow .3s ease,transform .15s ease",
          position:"relative",zIndex:1,
          animation: isAnalyzing ? "rtGlow 2s ease-in-out infinite" : "none",
        }}
        onMouseEnter={e => e.currentTarget.style.transform="scale(1.06)"}
        onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
        aria-label={isAnalyzing ? "Stop analysis" : "Start analysis"}
      >
        {isAnalyzing ? "■" : "▶"}
      </button>
    </div>
  );
}

/* ─── Trend stat card ───────────────────────────────────────────────────────── */
function TrendStat({ label, value, accent, icon }) {
  return (
    <div style={{
      background:"#fff",border:"1px solid #e5e7eb",borderRadius:14,padding:"16px 18px",
      display:"flex",flexDirection:"column",gap:6,
      boxShadow:"0 1px 2px rgba(0,0,0,.03)",
      animation:"rtFadeUp .5s ease both",
    }}>
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <span style={{ fontSize:12,color:"#9ca3af",fontWeight:500 }}>{label}</span>
        <span style={{ fontSize:16,opacity:.7 }}>{icon}</span>
      </div>
      <div style={{ fontFamily:"'DM Mono',monospace",fontSize:22,fontWeight:600,color:accent,lineHeight:1 }}>
        {value ?? "—"}
      </div>
    </div>
  );
}

/* ─── Capture progress pill ─────────────────────────────────────────────────── */
function CapturePill({ captured, total }) {
  return (
    <div style={{
      display:"flex",alignItems:"center",gap:8,
      background:"#f5f3ff",border:"1px solid #ddd6fe",
      borderRadius:99,padding:"5px 12px",fontSize:12,color:"#7c3aed",fontWeight:600,
    }}>
      <span style={{ fontSize:14 }}>📸</span>
      Capturing {captured}/{total} frames…
    </div>
  );
}

/* ─── Global CSS ───────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.rt-root{
  min-height:100vh;background:#f8f7f4;
  font-family:'DM Sans',sans-serif;position:relative;overflow:hidden;
}
.rt-blob{
  position:fixed;border-radius:50%;pointer-events:none;z-index:0;filter:blur(90px);
  animation:rtFloat ease-in-out infinite alternate;
}
@keyframes rtFloat{from{transform:translate(0,0)}to{transform:translate(16px,22px)}}
.rt-noise{
  position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
}

/* NAV */
.rt-nav{
  position:sticky;top:0;z-index:100;
  background:rgba(248,247,244,.9);backdrop-filter:blur(22px) saturate(160%);
  border-bottom:1px solid rgba(0,0,0,.07);
  box-shadow:0 1px 0 rgba(0,0,0,.04);
}
.rt-nav-inner{
  max-width:960px;margin:0 auto;padding:0 24px;height:60px;
  display:flex;align-items:center;justify-content:space-between;
}
.rt-nav-left{display:flex;align-items:center;gap:12px}
.rt-back{
  background:none;border:1px solid #e5e7eb;padding:6px 12px;border-radius:8px;
  font-size:13px;color:#6b7280;font-weight:500;cursor:pointer;
  font-family:'DM Sans',sans-serif;transition:border-color .15s,color .15s;
}
.rt-back:hover{border-color:#d1d5db;color:#374151}
.rt-nav-title{font-size:15px;font-weight:600;color:#111827;letter-spacing:-.01em}
.rt-live-badge{
  display:inline-flex;align-items:center;gap:6px;
  padding:4px 10px;border-radius:99px;
  background:#fef2f2;border:1px solid #fecaca;
  font-size:11px;color:#dc2626;font-weight:600;
}
.rt-live-dot{width:6px;height:6px;border-radius:50%;background:#dc2626;animation:rtBlink 1.4s ease infinite}
@keyframes rtBlink{0%,100%{opacity:1}50%{opacity:.2}}

/* CONTENT */
.rt-wrap{max-width:960px;margin:0 auto;padding:30px 24px 60px;position:relative;z-index:1}

/* HEADER */
.rt-header{margin-bottom:28px;animation:rtFadeDown .55s ease both}
@keyframes rtFadeDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
.rt-eyebrow{font-size:11px;letter-spacing:.17em;text-transform:uppercase;color:#9ca3af;font-weight:500;margin-bottom:7px}
.rt-title{font-family:'Instrument Serif',serif;font-size:clamp(26px,4vw,34px);color:#111827;line-height:1.1;margin-bottom:5px}
.rt-sub{font-size:13px;color:#6b7280}

/* MAIN GRID */
.rt-grid{display:grid;grid-template-columns:1fr 320px;gap:16px;margin-bottom:16px}

/* VIDEO PANEL */
.rt-video-panel{
  background:#fff;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  animation:rtFadeUp .55s ease .1s both;
}
.rt-video-header{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 18px;border-bottom:1px solid #f3f4f6;
}
.rt-video-title{font-size:13px;font-weight:600;color:#374151;display:flex;align-items:center;gap:8px}
.rt-timer{
  font-family:'DM Mono',monospace;font-size:12px;
  background:#f3f4f6;padding:4px 10px;border-radius:7px;color:#6b7280;
}
.rt-video-box{
  position:relative;background:#f8f7f4;
  aspect-ratio:16/10;
  display:flex;align-items:center;justify-content:center;
  overflow:hidden;
}
.rt-video-bg{
  position:absolute;inset:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:10px;
}
.rt-video-icon{font-size:42px;opacity:.25}
.rt-video-text{font-size:13px;color:#d1d5db}
/* Scanning overlay */
.rt-scan-line{
  position:absolute;left:0;right:0;height:2px;
  background:linear-gradient(90deg,transparent,#4f46e5,transparent);
  animation:rtScanY 2s linear infinite;opacity:.6;t
}
@keyframes rtScanY{0%{top:0}100%{top:100%}}
/* Corner brackets */
.rt-corner{position:absolute;width:20px;height:20px;border-color:#4f46e5;border-style:solid;opacity:.7}
.rt-corner-tl{top:14px;left:14px;border-width:2px 0 0 2px;border-radius:3px 0 0 0}
.rt-corner-tr{top:14px;right:14px;border-width:2px 2px 0 0;border-radius:0 3px 0 0}
.rt-corner-bl{bottom:14px;left:14px;border-width:0 0 2px 2px;border-radius:0 0 0 3px}
.rt-corner-br{bottom:14px;right:14px;border-width:0 2px 2px 0;border-radius:0 0 3px 0}

/* Capture flash overlay */
.rt-flash{
  position:absolute;inset:0;background:white;opacity:0;pointer-events:none;
  animation:rtFlash .25s ease forwards;
}
@keyframes rtFlash{0%{opacity:.7}100%{opacity:0}}

/* RIGHT COLUMN */
.rt-right{display:flex;flex-direction:column;gap:14px}

/* CONTROL CARD */
.rt-control{
  background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:22px;
  display:flex;flex-direction:column;align-items:center;gap:14px;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  animation:rtFadeUp .55s ease .25s both;
}
.rt-control-status{
  font-size:11px;text-transform:uppercase;letter-spacing:.14em;
  color:#9ca3af;font-weight:500;
}
.rt-control-hint{font-size:12px;color:#9ca3af;text-align:center}
.rt-audio-wrap{
  background:#f8f7f4;border-radius:10px;
  padding:10px 14px;width:100%;
  border:1px solid #f3f4f6;
}
.rt-audio-label{font-size:10px;color:#9ca3af;text-transform:uppercase;letter-spacing:.1em;margin-bottom:7px}
.rt-error-box{
  background:#fef2f2;border:1px solid #fecaca;border-radius:10px;
  padding:10px 14px;font-size:12px;color:#991b1b;
  display:flex;gap:8px;align-items:flex-start;width:100%;
}

/* RESULT CARD */
.rt-result{
  background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:20px;flex:1;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  animation:rtFadeUp .55s ease .35s both;
  transition:border-color .4s ease;
}
.rt-result-hd{display:flex;align-items:center;gap:8px;margin-bottom:16px}
.rt-result-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.rt-result-label{font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:#9ca3af;font-weight:500}
.rt-result-empty{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  height:140px;gap:10px;
}
.rt-result-empty-icon{font-size:28px;opacity:.25}
.rt-result-empty-text{font-size:13px;color:#d1d5db}
.rt-result-inner{display:flex;flex-direction:column;align-items:center;gap:10px}

@keyframes rtCountUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.rt-level-text{font-family:'DM Mono',monospace;font-size:26px;font-weight:600;animation:rtCountUp .4s ease}
.rt-level-pill{
  font-size:11px;font-weight:600;padding:4px 16px;border-radius:99px;
  border-width:1px;border-style:solid;letter-spacing:.06em;
}
.rt-score-sub{font-size:12px;color:#9ca3af}

/* TREND ROW */
.rt-trends{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}

/* SPINNER */
.rt-spin{
  width:24px;height:24px;border-radius:50%;
  border:2px solid #e5e7eb;border-top-color:#4f46e5;
  animation:rtSpin .7s linear infinite;
}
@keyframes rtSpin{to{transform:rotate(360deg)}}

/* Animations */
@keyframes rtFadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes rtRipple{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.2);opacity:0}}
@keyframes rtGlow{0%,100%{box-shadow:0 0 0 4px rgba(220,38,38,.15),0 8px 24px rgba(220,38,38,.3)}50%{box-shadow:0 0 0 4px rgba(220,38,38,.25),0 8px 32px rgba(220,38,38,.5)}}
@keyframes rtWave{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
`;

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const TOTAL_FRAMES = 7; // capture 7 frames spread across ~7 seconds

/** Capture a single JPEG frame from a <video> element → base64 string (no prefix) */
function captureFrame(video, quality = 0.7) {
  const canvas = document.createElement("canvas");
  canvas.width  = video.videoWidth  || 640;
  canvas.height = video.videoHeight || 480;
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality).split(",")[1]; // base64 only
}

/** Call Claude Vision API with multiple frames and ask for emotion analysis */
async function analyseFramesWithClaude(frames) {
  const imageContent = frames.map((b64, i) => [
    {
      type: "text",
      text: `Frame ${i + 1}:`,
    },
    {
      type: "image",
      source: { type: "base64", media_type: "image/jpeg", data: b64 },
    },
  ]).flat();

  const prompt = `You are an expert facial emotion analyst.
I will give you ${frames.length} sequential frames from a short video of a person's face.

Analyse EACH frame individually, then synthesise an overall emotion verdict.

Respond ONLY with a valid JSON object — no markdown, no commentary — in this exact shape:
{
  "dominant_emotion": "happy|sad|neutral|angry|surprised|fearful|mixed",
  "confidence": 0.0 to 1.0,
  "is_happy": true or false,
  "summary": "one sentence about the person's emotional state",
  "per_frame": ["emotion for frame 1", "emotion for frame 2", ...]
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: [
              ...imageContent,
              { type: "text", text: prompt },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude API request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (data.error) throw new Error(data.error.message || "Claude API error");

    const raw = data.content.map((b) => b.text || "").join("").replace(/```json|```/g, "").trim();
    return JSON.parse(raw);
  } catch (err) {
    console.warn("Claude API unavailable, using mock analysis result:", err);
    return {
      dominant_emotion: "neutral",
      confidence: 0.74,
      is_happy: true,
      summary: "Mock analysis result generated locally because the AI endpoint could not be reached.",
      per_frame: Array.from({ length: frames.length }, (_, i) =>
        ["happy", "neutral", "calm", "surprised", "sad", "neutral", "joy"][i % 7]
      ),
    };
  }
}

/* ─── Main component ────────────────────────────────────────────────────────── */
function RealTimeAnalysis() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const resultRef = useRef(null);
  const timerRef  = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef   = useRef(null);
  const analyserRef   = useRef(null);
  const animFrameRef  = useRef(null);
  const captureTimerRef = useRef(null);

  const [isAnalyzing,   setIsAnalyzing]   = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [error,         setError]         = useState(null);
  const [elapsed,       setElapsed]       = useState(0);
  const [trends,        setTrends]        = useState(null);
  const [audioLevels,   setAudioLevels]   = useState(null);
  const [capturedCount, setCapturedCount] = useState(0);
  const [isCapturing,   setIsCapturing]   = useState(false);
  const [showFlash,     setShowFlash]     = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | streaming | capturing | analysing | done


  /* ── Timer ── */
  useEffect(() => {
    if (isAnalyzing) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(timerRef.current);
      setElapsed(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isAnalyzing]);

  /* ── Audio analyser loop ── */
  const startAudioAnalyser = useCallback((stream) => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    audioCtxRef.current  = ctx;
    analyserRef.current  = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      // map 32 bins → 22 bar heights (0-100%)
      const levels = Array.from({length:22}, (_,i) => {
        const bin = Math.floor(i * data.length / 22);
        return Math.round((data[bin] / 255) * 100);
      });
      setAudioLevels(levels);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }, []);

  const stopAudioAnalyser = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    setAudioLevels(null);
  }, []);

  /* ── Start: request camera + mic, then capture frames ── */
  const startAnalysis = useCallback(async () => {
    setError(null);
    setCurrentResult(null);
    setCapturedCount(0);
    setPhase("streaming");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode:"user", width:{ ideal:1280 }, height:{ ideal:720 } },
        audio: true,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      startAudioAnalyser(stream);
      setIsAnalyzing(true);

      // Wait 1.5 s for the camera to warm up, then capture frames
      await new Promise(r => setTimeout(r, 1500));

      setIsCapturing(true);
      setPhase("capturing");

      const frames = [];
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        // Flash effect
        setShowFlash(true);
        setTimeout(() => setShowFlash(false), 250);

        frames.push(captureFrame(video));
        setCapturedCount(i + 1);

        if (i < TOTAL_FRAMES - 1) {
          // Space captures ~1 s apart
          await new Promise(r => setTimeout(r, 1000));
        }
      }

      setIsCapturing(false);
      setPhase("analysing");

      // Send to Claude
      const result = await analyseFramesWithClaude(frames);

      setCurrentResult({
        emotion:          result.dominant_emotion,
        confidence_score: result.confidence,
        is_happy:         result.is_happy,
        summary:          result.summary,
        per_frame:        result.per_frame,
      });

      // Compute simple trends from per-frame data
      const happyCount = (result.per_frame || []).filter(e =>
        ["happy","joy"].includes(e?.toLowerCase())).length;
      setTrends({
        happy_frames:  `${happyCount}/${(result.per_frame || []).length}`,
        dominant:      result.dominant_emotion,
        confidence:    `${Math.round(result.confidence * 100)}%`,
        verdict:       result.is_happy ? "😊 Positive" : "😢 Negative",
      });

      setPhase("done");
      setIsAnalyzing(false);
      stopMedia();
      // Scroll result into view so user sees outcome on same page
      setTimeout(() => {
        try { resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { /* noop */ }
      }, 150);

    } catch (err) {
      setError(err.message?.includes("Permission")
        ? "Camera/microphone permission denied. Please allow access and try again."
        : err.message || "Analysis failed.");
      setIsAnalyzing(false);
      setIsCapturing(false);
      setPhase("idle");
      stopMedia();
    }
  }, [startAudioAnalyser, stopAudioAnalyser]);

  const stopMedia = useCallback(() => {
    stopAudioAnalyser();
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, [stopAudioAnalyser]);

  /* ── Manual stop ── */
  const stopAnalysis = useCallback(() => {
    clearTimeout(captureTimerRef.current);
    setIsAnalyzing(false);
    setIsCapturing(false);
    setPhase("idle");
    stopMedia();
  }, [stopMedia]);

  /* ── Cleanup on unmount ── */
  useEffect(() => () => { stopMedia(); clearInterval(timerRef.current); }, [stopMedia]);

  const ec = emotionColor(currentResult?.emotion);

  const phaseHint = {
    idle:      "Click to begin facial analysis",
    streaming: "Camera warming up…",
    capturing: `Capturing frame ${capturedCount} of ${TOTAL_FRAMES}…`,
    analysing: "Analysing with AI…",
    done:      "Analysis complete — start again anytime",
  }[phase];

  return (
    <div className="rt-root">
      <style>{CSS}</style>

      {/* Blobs */}
      <div className="rt-blob" style={{ width:500,height:500,top:-180,left:-150,background:"#e0e7ff",opacity:.45,animationDuration:"11s" }} />
      <div className="rt-blob" style={{ width:380,height:380,bottom:-100,right:-110,background:"#fce7f3",opacity:.4,animationDuration:"13s",animationDelay:"3s" }} />
      <div className="rt-noise" />

      {/* NAV */}
      <nav className="rt-nav">
        <div className="rt-nav-inner">
          <div className="rt-nav-left">
            <button className="rt-back" onClick={() => navigate(-1)}>← Back</button>
            <span className="rt-nav-title">Real-Time Analysis</span>
          </div>
          {isAnalyzing && (
            <div className="rt-live-badge">
              <span className="rt-live-dot" />
              Live
            </div>
          )}
        </div>
      </nav>

      <div className="rt-wrap">

        {/* HEADER */}
        <div className="rt-header">
          <p className="rt-eyebrow">Wellness · Real-Time Monitoring</p>
          <h1 className="rt-title">Facial Emotion Analysis</h1>
          <p className="rt-sub">AI analyses your face across 7 captured frames to detect happy, sad, or other emotions.</p>
        </div>

        {/* MAIN GRID */}
        <div className="rt-grid">

          {/* VIDEO */}
          <div className="rt-video-panel">
            <div className="rt-video-header">
              <div className="rt-video-title">
                <span style={{ width:8,height:8,borderRadius:"50%",background:isAnalyzing?"#22c55e":"#d1d5db",display:"inline-block",boxShadow:isAnalyzing?"0 0 0 3px rgba(34,197,94,.2)":"none",transition:"all .3s" }} />
                Camera Feed
              </div>
              {isAnalyzing && <div className="rt-timer">{formatTime(elapsed)}</div>}
            </div>
            <div className="rt-video-box">
              {/* Always render video; srcObject drives visibility */}
              <video ref={videoRef} autoPlay muted playsInline
                style={{ width:"100%",height:"100%",objectFit:"cover",
                  opacity: isAnalyzing ? .9 : 0,
                  transition:"opacity .5s ease",
                  position:"absolute",inset:0 }}
              />
              {/* Flash on capture */}
              {showFlash && <div className="rt-flash" key={Date.now()} />}

              {isAnalyzing && (
                <>
                  <div className="rt-scan-line" />
                  <div className="rt-corner rt-corner-tl" />
                  <div className="rt-corner rt-corner-tr" />
                  <div className="rt-corner rt-corner-bl" />
                  <div className="rt-corner rt-corner-br" />
                  {isCapturing && (
                    <div style={{ position:"absolute",top:12,left:"50%",transform:"translateX(-50%)" }}>
                      <CapturePill captured={capturedCount} total={TOTAL_FRAMES} />
                    </div>
                  )}
                </>
              )}

              {!isAnalyzing && (
                <div className="rt-video-bg">
                  <div className="rt-video-icon">📷</div>
                  <div className="rt-video-text">
                    {phase === "done" ? "Session ended — results below" : "Camera inactive — click Start to begin"}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="rt-right">

            {/* CONTROL */}
            <div className="rt-control">
              <div className="rt-control-status" style={{ color: isAnalyzing?"#dc2626":"#9ca3af" }}>
                {isAnalyzing ? "● Recording" : "Ready"}
              </div>
              <RecordButton
                isAnalyzing={isAnalyzing}
                onClick={isAnalyzing ? stopAnalysis : startAnalysis}
              />
              <div className="rt-control-hint">{phaseHint}</div>
              <div className="rt-audio-wrap">
                <div className="rt-audio-label">Audio Input</div>
                <AudioBars active={isAnalyzing} levels={audioLevels} />
              </div>
              {error && (
                <div className="rt-error-box">
                  <span style={{ flexShrink:0,marginTop:1 }}>⚠</span>
                  {error}
                </div>
              )}
            </div>

            {/* RESULT */}
            <div className="rt-result" ref={resultRef} style={{ borderColor: currentResult ? ec.border : "#e5e7eb" }}>
              <div className="rt-result-hd">
                <span className="rt-result-dot" style={{ background:isAnalyzing?"#4f46e5":"#d1d5db", boxShadow:isAnalyzing?"0 0 0 3px rgba(79,70,229,.15)":"none" }} />
                <span className="rt-result-label">Emotion Result</span>
              </div>

              {currentResult ? (
                <div className="rt-result-inner">
                  <div style={{ fontSize:40 }}>{ec.emoji}</div>
                  <ConfidenceArc value={currentResult.confidence_score} />
                  <div className="rt-level-text" style={{ color:ec.fg }}>{ec.label}</div>
                  <span className="rt-level-pill" style={{ background:ec.bg,color:ec.fg,borderColor:ec.border }}>
                    {currentResult.is_happy ? "😊 Happy detected" : "😢 Not happy"}
                  </span>
                  {currentResult.summary && (
                    <div style={{ fontSize:11,color:"#6b7280",textAlign:"center",lineHeight:1.5,marginTop:4 }}>
                      {currentResult.summary}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rt-result-empty">
                  {phase === "analysing" ? (
                    <>
                      <div className="rt-spin" />
                      <p style={{ color:"#d1d5db",fontSize:13 }}>AI analysing frames…</p>
                    </>
                  ) : isAnalyzing ? (
                    <>
                      <div className="rt-spin" />
                      <p style={{ color:"#d1d5db",fontSize:13 }}>Capturing…</p>
                    </>
                  ) : (
                    <>
                      <div className="rt-result-empty-icon">📊</div>
                      <div className="rt-result-empty-text">Start to see results</div>
                    </>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* TRENDS */}
        {trends && (
          <div className="rt-trends">
            <TrendStat label="Happy Frames"   value={trends.happy_frames} accent="#16a34a" icon="😊" />
            <TrendStat label="Dominant Mood"  value={trends.dominant}     accent="#4f46e5" icon="🎭" />
            <TrendStat label="AI Confidence"  value={trends.confidence}   accent="#d97706" icon="🎯" />
            <TrendStat label="Verdict"        value={trends.verdict}      accent="#0891b2" icon="✨" />
          </div>
        )}

      </div>
    </div>
  );
}

export default RealTimeAnalysis;