// StressAnalysis_Enhanced.jsx — Premium Light Theme
// Drop-in replacement: same props/API, fully self-contained styles
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analysis } from "../services/api";

/* ─── Tiny sub-components ──────────────────────────────────────────────────── */

function ScoreRing({ score }) {
  const pct   = score / 10;
  const r     = 54;
  const circ  = 2 * Math.PI * r;
  const dash  = pct * circ;
  const color = score < 3 ? "#16a34a" : score < 7 ? "#d97706" : "#dc2626";
  return (
    <svg viewBox="0 0 140 140" width="140" height="140" aria-label={`Stress score ${score} out of 10`}>
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>
      {/* Track */}
      <circle cx="70" cy="70" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
      {/* Fill */}
      <circle
        cx="70" cy="70" r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 70 70)"
        style={{ transition: "stroke-dasharray 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}
      />
      {/* Centre label */}
      <text x="70" y="62" textAnchor="middle" fontSize="36" fontWeight="700" fill={color} fontFamily="inherit">{score}</text>
      <text x="70" y="82" textAnchor="middle" fontSize="13" fill="#9ca3af" fontFamily="inherit">/ 10</text>
    </svg>
  );
}

function Tag({ score }) {
  if (score < 3) return (
    <span style={styles.tag("#dcfce7","#15803d","#bbf7d0")}>
      <span style={styles.dot("#16a34a")} /> Low Stress
    </span>
  );
  if (score < 7) return (
    <span style={styles.tag("#fef9c3","#92400e","#fde68a")}>
      <span style={styles.dot("#d97706")} /> Moderate Stress
    </span>
  );
  return (
    <span style={styles.tag("#fee2e2","#991b1b","#fecaca")}>
      <span style={styles.dot("#dc2626")} /> High Stress
    </span>
  );
}

/* ─── Shared inline-style helpers ──────────────────────────────────────────── */
const styles = {
  tag: (bg, color, border) => ({
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "5px 14px", borderRadius: 99,
    background: bg, color, border: `1px solid ${border}`,
    fontSize: 13, fontWeight: 600, letterSpacing: "0.01em",
  }),
  dot: (bg) => ({ width: 7, height: 7, borderRadius: "50%", background: bg, display: "inline-block", flexShrink: 0 }),
};

/* ─── Keyframes (injected once) ────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.sa-root{
  min-height:100vh;
  background:#f8f7f4;
  font-family:'DM Sans',sans-serif;
  position:relative;
  overflow:hidden;
}
/* Decorative blobs */
.sa-blob{
  position:fixed;
  border-radius:50%;
  pointer-events:none;
  z-index:0;
  filter:blur(80px);
  opacity:.55;
  animation:blobFloat ease-in-out infinite alternate;
}
@keyframes blobFloat{
  from{transform:translate(0,0) scale(1)}
  to{transform:translate(14px,22px) scale(1.06)}
}
/* Noise texture overlay */
.sa-noise{
  position:fixed;inset:0;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.04'/%3E%3C/svg%3E");
  pointer-events:none;z-index:0;opacity:.7;
}
/* Content wrapper */
.sa-wrap{
  max-width:640px;margin:0 auto;padding:40px 20px 60px;
  position:relative;z-index:1;
}
/* Back button */
.sa-back{
  display:inline-flex;align-items:center;gap:6px;
  background:none;border:none;cursor:pointer;
  color:#6b7280;font-size:13px;font-weight:500;
  font-family:'DM Sans',sans-serif;
  padding:0;margin-bottom:28px;
  transition:color .15s;
}
.sa-back:hover{color:#111827}
/* Header */
.sa-header{margin-bottom:36px}
.sa-eyebrow{
  font-size:11px;letter-spacing:.18em;text-transform:uppercase;
  color:#9ca3af;font-weight:500;margin-bottom:8px;
}
.sa-title{
  font-family:'Instrument Serif',serif;
  font-size:clamp(30px,5vw,42px);
  line-height:1.1;color:#111827;margin-bottom:8px;
}
.sa-subtitle{font-size:14px;color:#6b7280;font-weight:400}

/* Card */
.sa-card{
  background:#fff;
  border:1px solid #e5e7eb;
  border-radius:20px;
  padding:32px;
  box-shadow:0 1px 3px rgba(0,0,0,.04),0 8px 32px rgba(0,0,0,.04);
}
/* Score section */
.sa-score-wrap{
  display:flex;flex-direction:column;align-items:center;gap:16px;
  padding-bottom:28px;border-bottom:1px solid #f3f4f6;margin-bottom:28px;
}
.sa-score-hint{font-size:13px;color:#6b7280;font-weight:500}

/* Slider */
.sa-slider-row{margin:8px 0 16px;position:relative}
.sa-slider{
  -webkit-appearance:none;appearance:none;
  width:100%;height:6px;border-radius:99px;
  outline:none;cursor:pointer;
  transition:background .2s ease;
}
.sa-slider::-webkit-slider-thumb{
  -webkit-appearance:none;
  width:22px;height:22px;border-radius:50%;
  background:#fff;
  border:2px solid #d1d5db;
  box-shadow:0 2px 6px rgba(0,0,0,.15);
  cursor:pointer;
  transition:transform .15s,box-shadow .15s;
}
.sa-slider::-webkit-slider-thumb:hover{
  transform:scale(1.15);
  box-shadow:0 3px 10px rgba(0,0,0,.18);
}
.sa-slider-labels{display:flex;justify-content:space-between;margin-top:6px}
.sa-slider-labels span{font-size:11px;color:#9ca3af}

/* Status pill */
.sa-status{
  display:flex;align-items:flex-start;gap:14px;
  padding:16px 20px;border-radius:14px;
  transition:all .3s ease;
}
.sa-status-icon{font-size:22px;flex-shrink:0;margin-top:1px}
.sa-status-title{font-size:15px;font-weight:600;margin-bottom:2px}
.sa-status-desc{font-size:12px;opacity:.75}

/* Textarea */
.sa-label{font-size:13px;font-weight:600;color:#374151;margin-bottom:8px;display:block}
.sa-optional{font-weight:400;color:#9ca3af}
.sa-textarea{
  width:100%;padding:14px 16px;border:1px solid #e5e7eb;
  border-radius:12px;background:#fafafa;
  color:#111827;font-size:14px;font-family:'DM Sans',sans-serif;
  resize:none;outline:none;
  transition:border-color .2s,box-shadow .2s;
  line-height:1.6;
}
.sa-textarea::placeholder{color:#d1d5db}
.sa-textarea:focus{border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.12);background:#fff}

/* Submit button */
.sa-btn{
  width:100%;padding:15px;border:none;border-radius:12px;
  font-size:15px;font-weight:600;font-family:'DM Sans',sans-serif;
  cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:8px;
  transition:transform .15s,box-shadow .15s,opacity .15s;
}
.sa-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 20px rgba(99,102,241,.3)}
.sa-btn:active:not(:disabled){transform:translateY(0)}
.sa-btn:disabled{opacity:.6;cursor:not-allowed}
.sa-spin{
  width:18px;height:18px;border-radius:50%;
  border:2px solid rgba(255,255,255,.4);border-top-color:#fff;
  animation:spin .7s linear infinite;
  flex-shrink:0;
}
@keyframes spin{to{transform:rotate(360deg)}}

/* Error */
.sa-error{
  display:flex;gap:10px;align-items:flex-start;
  padding:14px 16px;background:#fef2f2;
  border:1px solid #fecaca;border-radius:12px;
  color:#991b1b;font-size:13px;margin-bottom:20px;
}

/* Results */
@keyframes popIn{
  0%{opacity:0;transform:scale(.92) translateY(12px)}
  70%{transform:scale(1.01)}
  100%{opacity:1;transform:scale(1) translateY(0)}
}
.sa-result-appear{animation:popIn .45s cubic-bezier(.34,1.56,.64,1) both}

/* Result header card */
.sa-result-card{
  background:#fff;border:1px solid #e5e7eb;border-radius:20px;
  padding:28px 32px;
  box-shadow:0 1px 3px rgba(0,0,0,.04),0 8px 32px rgba(0,0,0,.04);
  margin-bottom:16px;
}
.sa-result-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:14px}
.sa-result-level{font-family:'Instrument Serif',serif;font-size:28px;color:#111827}
.sa-result-date{font-size:12px;color:#9ca3af;margin-top:4px}
.sa-result-score-badge{
  background:#f8f7f4;border:1px solid #e5e7eb;border-radius:14px;
  padding:12px 20px;text-align:center;flex-shrink:0;
}
.sa-result-score-num{font-size:30px;font-weight:700;color:#4f46e5;line-height:1}
.sa-result-score-denom{font-size:11px;color:#9ca3af;margin-top:2px}
.sa-meta{display:flex;gap:16px;align-items:center}
.sa-meta-item{font-size:13px;color:#6b7280;display:flex;align-items:center;gap:5px}

/* Rec card */
.sa-rec-card{
  background:#fff;border:1px solid #e5e7eb;border-radius:20px;
  padding:28px 32px;
  box-shadow:0 1px 3px rgba(0,0,0,.04),0 8px 32px rgba(0,0,0,.04);
  margin-bottom:16px;
}
.sa-rec-title{font-size:16px;font-weight:600;color:#111827;margin-bottom:18px;display:flex;align-items:center;gap:8px}
.sa-rec-list{display:flex;flex-direction:column;gap:10px}
.sa-rec-item{
  display:flex;gap:12px;align-items:flex-start;
  padding:14px 16px;border-radius:12px;
  background:#fafafa;border:1px solid #f3f4f6;
  transition:border-color .15s,background .15s;
}
.sa-rec-item:hover{background:#f5f3ff;border-color:#ddd6fe}
@keyframes recFadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.sa-rec-item{animation:recFadeUp .3s ease both}
.sa-rec-check{
  width:20px;height:20px;border-radius:50%;
  background:#f0fdf4;border:1.5px solid #bbf7d0;
  display:flex;align-items:center;justify-content:center;
  flex-shrink:0;margin-top:1px;
  font-size:11px;color:#16a34a;
}
.sa-rec-text{font-size:13px;color:#374151;line-height:1.6}

/* Action row */
.sa-actions{display:flex;gap:12px}
.sa-btn-primary{
  flex:1;padding:14px;border:none;border-radius:12px;
  font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;
  cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;
  transition:transform .15s,box-shadow .15s;
}
.sa-btn-primary:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(99,102,241,.28)}
.sa-btn-secondary{
  flex:1;padding:14px;border:1.5px solid #e5e7eb;border-radius:12px;
  font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;
  background:#fff;color:#374151;cursor:pointer;
  transition:border-color .15s,background .15s;
}
.sa-btn-secondary:hover{border-color:#d1d5db;background:#f9fafb}

/* Thin progress bar (decorative) */
.sa-progress-track{height:4px;background:#f3f4f6;border-radius:99px;overflow:hidden;margin-top:16px}
.sa-progress-fill{height:100%;border-radius:99px;transition:width .5s cubic-bezier(.34,1.56,.64,1)}
`;

/* ─── Main component ────────────────────────────────────────────────────────── */
function StressAnalysis() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ score: 5, notes: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleScoreChange = (e) => setFormData((p) => ({ ...p, score: parseInt(e.target.value) }));
  const handleNotesChange = (e) => setFormData((p) => ({ ...p, notes: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await analysis.analyzeStress({ score: formData.score, notes: formData.notes });
      setResult(res);
      setTimeout(() => setSubmitted(true), 100);
    } catch (err) {
      setError(err.message || "Failed to analyze stress. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ score: 5, notes: "" });
    setResult(null);
    setSubmitted(false);
  };

  /* Dynamic slider gradient */
  const pct        = (formData.score / 10) * 100;
  const thumbColor = formData.score < 3 ? "#16a34a" : formData.score < 7 ? "#d97706" : "#dc2626";
  const sliderBg   = `linear-gradient(to right,${thumbColor} ${pct}%,#e5e7eb ${pct}%)`;

  /* Status text */
  const statusMap = {
    low:  { bg:"#f0fdf4", border:"#bbf7d0", titleColor:"#15803d", icon:"✓", title:"Low Stress", desc:"You're doing great — keep up the healthy habits." },
    mid:  { bg:"#fffbeb", border:"#fde68a", titleColor:"#92400e", icon:"!", title:"Moderate Stress", desc:"Consider some relaxation or mindfulness techniques." },
    high: { bg:"#fef2f2", border:"#fecaca", titleColor:"#991b1b", icon:"!", title:"High Stress",     desc:"Please reach out to your doctor or a trusted person." },
  };
  const sk = formData.score < 3 ? statusMap.low : formData.score < 7 ? statusMap.mid : statusMap.high;

  return (
    <div className="sa-root">
      <style>{CSS}</style>

      {/* Decorative blobs */}
      <div className="sa-blob" style={{ width:500,height:500,top:-180,left:-160,background:"#e0e7ff",animationDuration:"11s" }} />
      <div className="sa-blob" style={{ width:400,height:400,bottom:-120,right:-100,background:"#fce7f3",animationDuration:"14s",animationDelay:"3s" }} />
      <div className="sa-blob" style={{ width:300,height:300,top:"40%",left:"55%",background:"#ecfdf5",animationDuration:"9s",animationDelay:"1.5s" }} />
      <div className="sa-noise" />

      <div className="sa-wrap">
        {/* ── HEADER ── */}
        <button className="sa-back" onClick={() => navigate(-1)} aria-label="Go back">
          ← Back
        </button>
        <div className="sa-header">
          <p className="sa-eyebrow">Wellness · Stress Analysis</p>
          <h1 className="sa-title">How are you feeling?</h1>
          <p className="sa-subtitle">Rate your stress &amp; receive personalised AI recommendations.</p>
        </div>

        {/* ─────────── FORM ─────────── */}
        {!submitted ? (
          <div className="sa-card">
            {error && (
              <div className="sa-error">
                <span style={{ flexShrink:0, marginTop:1 }}>⚠</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display:"flex",flexDirection:"column",gap:28 }}>
              {/* Score picker */}
              <div>
                <div className="sa-score-wrap">
                  <p className="sa-score-hint">Current stress level</p>
                  <ScoreRing score={formData.score} />
                  <Tag score={formData.score} />
                </div>

                {/* Slider */}
                <div className="sa-slider-row">
                  <input
                    type="range" min="0" max="10" step="1"
                    value={formData.score}
                    onChange={handleScoreChange}
                    className="sa-slider"
                    style={{ background: sliderBg }}
                    aria-label="Stress score"
                  />
                  <div className="sa-slider-labels">
                    <span>No stress</span>
                    <span>Extreme stress</span>
                  </div>
                </div>

                {/* Thin progress bar */}
                <div className="sa-progress-track">
                  <div className="sa-progress-fill" style={{ width:`${pct}%`, background:thumbColor }} />
                </div>

                {/* Status pill */}
                <div className="sa-status" style={{ background:sk.bg, border:`1px solid ${sk.border}`, marginTop:20 }}>
                  <div className="sa-status-icon"
                    style={{ width:36,height:36,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
                      background:"rgba(255,255,255,.7)",border:`1.5px solid ${sk.border}`,
                      color:sk.titleColor,fontSize:16,fontWeight:700 }}>
                    {sk.icon}
                  </div>
                  <div>
                    <p className="sa-status-title" style={{ color:sk.titleColor }}>{sk.title}</p>
                    <p className="sa-status-desc" style={{ color:sk.titleColor, fontSize:13 }}>{sk.desc}</p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="sa-label">
                  What&apos;s on your mind? <span className="sa-optional">(optional)</span>
                </label>
                <textarea
                  className="sa-textarea"
                  value={formData.notes}
                  onChange={handleNotesChange}
                  rows={4}
                  placeholder="Work pressure, personal concerns, health worries… anything you'd like the AI to consider."
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="sa-btn"
                style={{ background:"linear-gradient(135deg,#4f46e5,#7c3aed)", color:"#fff" }}
              >
                {loading ? (
                  <><div className="sa-spin" /> Analysing your response…</>
                ) : (
                  "Get AI Analysis & Recommendations"
                )}
              </button>
            </form>
          </div>
        ) : result ? (

          /* ─────────── RESULTS ─────────── */
          <div className="sa-result-appear" style={{ display:"flex",flexDirection:"column",gap:0 }}>

            {/* Result header */}
            <div className="sa-result-card">
              <div className="sa-result-top">
                <div>
                  <h2 className="sa-result-level">{result.stress_level}</h2>
                  <p className="sa-result-date">
                    Analysed {new Date(result.timestamp).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="sa-result-score-badge">
                  <div className="sa-result-score-num">{result.score}</div>
                  <div className="sa-result-score-denom">out of 10</div>
                </div>
              </div>
              <div style={{ height:1,background:"#f3f4f6",margin:"14px 0" }} />
              <div className="sa-meta">
                <span className="sa-meta-item">
                  <span style={{ width:8,height:8,borderRadius:"50%",background:"#4f46e5",display:"inline-block" }} />
                  {result.confidence}% confidence
                </span>
                <span className="sa-meta-item">
                  <span style={{ width:8,height:8,borderRadius:"50%",background:"#ef4444",display:"inline-block" }} />
                  {result.metrics?.heartRate || 72} bpm
                </span>
              </div>
            </div>

            {/* Recommendations */}
            <div className="sa-rec-card">
              <h3 className="sa-rec-title">
                <span style={{ width:28,height:28,borderRadius:8,background:"#f0f9ff",border:"1px solid #bae6fd",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>💡</span>
                Personalised Recommendations
              </h3>
              <ul className="sa-rec-list" style={{ listStyle:"none", padding:0 }}>
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="sa-rec-item" style={{ animationDelay:`${i * 0.07}s` }}>
                    <div className="sa-rec-check">✓</div>
                    <p className="sa-rec-text">{rec}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="sa-actions">
              <button
                className="sa-btn-primary"
                onClick={handleReset}
                style={{ background:"linear-gradient(135deg,#4f46e5,#7c3aed)",color:"#fff" }}
              >
                ↺ New Analysis
              </button>
              <button
                className="sa-btn-secondary"
                onClick={() => navigate("/patient-dashboard")}
              >
                Dashboard
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default StressAnalysis;