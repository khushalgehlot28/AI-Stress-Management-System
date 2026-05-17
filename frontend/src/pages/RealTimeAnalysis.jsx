// RealTimeAnalysis_Enhanced.jsx — Premium Light Theme
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { realtime } from "../services/api";

/* ─── Stress colour helper ──────────────────────────────────────────────────── */
function stressColor(level) {
  if (!level) return { fg:"#6b7280", bg:"#f9fafb", border:"#e5e7eb", label:"—" };
  const l = level.toLowerCase();
  if (l.includes("low"))  return { fg:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0", label:"Low"      };
  if (l.includes("high")) return { fg:"#dc2626", bg:"#fef2f2", border:"#fecaca", label:"High"     };
  return                         { fg:"#d97706", bg:"#fffbeb", border:"#fde68a", label:"Moderate" };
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

/* ─── Audio bars ────────────────────────────────────────────────────────────── */
function AudioBars({ active }) {
  // Deterministic (no Math.random in render) so UI is stable in React StrictMode
  return (
    <div style={{ display:"flex",alignItems:"flex-end",gap:3,height:30 }}>
      {Array.from({length:22}).map((_,i) => {
        const base = 20 + ((i * 37) % 81); // 20..100 deterministic
        return (
          <div key={i} style={{
            width:3,
            height: active ? `${base}%` : "20%",
            borderRadius:2,
            background: active ? (i%3===0?"#4f46e5":i%3===1?"#7c3aed":"#a78bfa") : "#e5e7eb",
            animation: active ? `rtWave ${0.4+(i%5)*0.1}s ease-in-out infinite` : "none",
            animationDelay:`${i*0.05}s`,
            transformOrigin:"bottom",
            transition:"height .12s ease,background .3s ease",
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
  animation:rtScanY 2s linear infinite;opacity:.6;
}
@keyframes rtScanY{0%{top:0}100%{top:100%}}
/* Corner brackets */
.rt-corner{position:absolute;width:20px;height:20px;border-color:#4f46e5;border-style:solid;opacity:.7}
.rt-corner-tl{top:14px;left:14px;border-width:2px 0 0 2px;border-radius:3px 0 0 0}
.rt-corner-tr{top:14px;right:14px;border-width:2px 2px 0 0;border-radius:0 3px 0 0}
.rt-corner-bl{bottom:14px;left:14px;border-width:0 0 2px 2px;border-radius:0 0 0 3px}
.rt-corner-br{bottom:14px;right:14px;border-width:0 2px 2px 0;border-radius:0 0 3px 0}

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

/* ─── Main component ────────────────────────────────────────────────────────── */
function RealTimeAnalysis() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const videoRef  = useRef(null);
  const timerRef  = useRef(null);

  const [isAnalyzing,  setIsAnalyzing]  = useState(false);
  const [currentResult,setCurrentResult]= useState(null);
  const [error,        setError]        = useState(null);
  const [elapsed,      setElapsed]      = useState(0);
  const [trends,       setTrends]       = useState(null);

  useEffect(() => {
    if (isAnalyzing) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(timerRef.current);
      setElapsed(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isAnalyzing]);

  const mockMode = import.meta.env.VITE_MOCK === "true";

  const startAnalysis = async () => {
    setError(null);

    if (mockMode) {
      setIsAnalyzing(true);

      // Simulate a realtime result
      const now = Date.now();
      const simulated = {
        confidence_score: 0.78,
        stress_level: "Moderate",
        stress_score: 6.4,
        stress_level_raw: "moderate",
        session_id: `mock-${now}`,
        started_at: new Date(now).toISOString(),
      };

      setCurrentResult(simulated);

      // Simulate trends immediately
      setTrends({
        average_stress: 58.2,
        peak_stress: 88.4,
        min_stress: 22.1,
        session_count: 12,
      });

      return;
    }

    try {
      setIsAnalyzing(true);
      const res = await realtime.start();
      setCurrentResult(res);
    } catch (err) {
      setError(err.message || "Failed to start analysis.");
      setIsAnalyzing(false);
    }
  };

  const stopAnalysis = async () => {
    setIsAnalyzing(false);

    if (mockMode) {
      // Keep existing simulated trends/result; nothing to fetch
      return;
    }

    try {
      const t = await realtime.getTrends?.();
      if (t) setTrends(t);
    } catch (_) {}
  };

  const sc = stressColor(currentResult?.stress_level);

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
          <h1 className="rt-title">Facial Stress Analysis</h1>
          <p className="rt-sub">Analyse your emotional state through facial expression using AI.</p>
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
              <video ref={videoRef} autoPlay muted playsInline style={{ width:"100%",height:"100%",objectFit:"cover",opacity:isAnalyzing?.9:.3,transition:"opacity .5s ease" }} />
              {isAnalyzing && (
                <>
                  <div className="rt-scan-line" />
                  <div className="rt-corner rt-corner-tl" />
                  <div className="rt-corner rt-corner-tr" />
                  <div className="rt-corner rt-corner-bl" />
                  <div className="rt-corner rt-corner-br" />
                </>
              )}
              {!isAnalyzing && (
                <div className="rt-video-bg">
                  <div className="rt-video-icon">📷</div>
                  <div className="rt-video-text">Camera inactive — click Start to begin</div>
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
              <RecordButton isAnalyzing={isAnalyzing} onClick={isAnalyzing ? stopAnalysis : startAnalysis} />
              <div className="rt-control-hint">
                {isAnalyzing ? "Click to stop the session" : "Click to begin facial analysis"}
              </div>
              <div className="rt-audio-wrap">
                <div className="rt-audio-label">Audio Input</div>
                <AudioBars active={isAnalyzing} />
              </div>
              {error && (
                <div className="rt-error-box">
                  <span style={{ flexShrink:0,marginTop:1 }}>⚠</span>
                  {error}
                </div>
              )}
            </div>

            {/* RESULT */}
            <div className="rt-result" style={{ borderColor: currentResult ? sc.border : "#e5e7eb" }}>
              <div className="rt-result-hd">
                <span className="rt-result-dot" style={{ background:isAnalyzing?"#4f46e5":"#d1d5db", boxShadow:isAnalyzing?"0 0 0 3px rgba(79,70,229,.15)":"none" }} />
                <span className="rt-result-label">Live Result</span>
              </div>

              {currentResult ? (
                <div className="rt-result-inner">
                  <ConfidenceArc value={currentResult.confidence_score} />
                  <div className="rt-level-text" style={{ color:sc.fg }}>{sc.label}</div>
                  <span className="rt-level-pill" style={{ background:sc.bg,color:sc.fg,borderColor:sc.border }}>
                    {currentResult.stress_level}
                  </span>
                  {currentResult.stress_score !== undefined && (
                    <div className="rt-score-sub">
                      Score: <span style={{ fontFamily:"'DM Mono',monospace",color:"#4f46e5",fontWeight:600 }}>
                        {Number(currentResult.stress_score).toFixed(1)}/10
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rt-result-empty">
                  {isAnalyzing ? (
                    <>
                      <div className="rt-spin" />
                      <p style={{ color:"#d1d5db",fontSize:13 }}>Analysing…</p>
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
            <TrendStat label="Avg Stress" value={trends.average_stress?.toFixed(1)} accent="#4f46e5" icon="📈" />
            <TrendStat label="Peak Stress" value={trends.peak_stress?.toFixed(1)}   accent="#dc2626" icon="🔥" />
            <TrendStat label="Lowest"      value={trends.min_stress?.toFixed(1)}    accent="#16a34a" icon="🌿" />
            <TrendStat label="Sessions"    value={trends.session_count}             accent="#0891b2" icon="🕐" />
          </div>
        )}

      </div>
    </div>
  );
}

export default RealTimeAnalysis;