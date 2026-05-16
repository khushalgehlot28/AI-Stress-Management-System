// frontend/src/pages/StressAnalysis.jsx
import { useState } from "react";
import ParticleField from "../components/ParticleField";
import { useNavigate } from "react-router-dom";
import { analysis } from "../services/api";

function StressAnalysis() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ score: 5, notes: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [animating, setAnimating] = useState(false);

  const handleScoreChange = (e) => setFormData((p) => ({ ...p, score: parseInt(e.target.value) }));
  const handleNotesChange = (e) => setFormData((p) => ({ ...p, notes: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await analysis.analyzeStress({ score: formData.score, notes: formData.notes });
      setResult(res);
      setAnimating(true);
      setTimeout(() => { setSubmitted(true); setAnimating(false); }, 300);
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

  const scoreLabel = formData.score < 3 ? { text: "Low Stress", color: "text-green-400", bg: "from-green-500/20", border: "border-green-500/30", icon: "✅" }
    : formData.score < 7 ? { text: "Moderate Stress", color: "text-yellow-400", bg: "from-yellow-500/20", border: "border-yellow-500/30", icon: "⚠️" }
    : { text: "High Stress", color: "text-red-400", bg: "from-red-500/20", border: "border-red-500/30", icon: "🚨" };

  const thumbPosition = (formData.score / 10) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#1a1040] to-[#0d1b3e] py-10 relative overflow-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { 0%{opacity:0;transform:scale(.9)} 70%{transform:scale(1.02)} 100%{opacity:1;transform:scale(1)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes orbFloat { from{transform:translate(0,0)scale(1)} to{transform:translate(18px,26px)scale(1.07)} }
        @keyframes progressFill { from{width:0} to{width:var(--w)} }
        .fade-up { animation: fadeUp .5s ease both; }
        .pop-in  { animation: popIn .45s cubic-bezier(.34,1.56,.64,1) both; }
        .gradient-text { background:linear-gradient(90deg,#a78bfa,#38bdf8,#c4b5fd);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear infinite; }
        .orb { animation:orbFloat ease-in-out infinite alternate; }
        .glow-btn:not(:disabled):hover { box-shadow:0 0 24px rgba(124,58,237,.55),0 0 48px rgba(56,189,248,.2);transform:translateY(-1px); }
        .glow-btn { transition:all .2s ease; }
        .rec-card { animation:fadeUp .4s ease both; }
        input[type=range]::-webkit-slider-thumb { width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#38bdf8);cursor:pointer;border:3px solid rgba(255,255,255,.3);box-shadow:0 0 12px rgba(124,58,237,.6); }
        input[type=range]::-webkit-slider-runnable-track { border-radius:8px; }
      `}</style>

      <div className="orb absolute top-[-200px] left-[-150px] w-[600px] h-[600px] rounded-full bg-purple-500 opacity-20 blur-3xl" style={{animationDuration:"9s"}} />
      <div className="orb absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-cyan-500 opacity-15 blur-3xl" style={{animationDuration:"12s",animationDelay:"2s"}} />

          <ParticleField count={14} />

      <div className="max-w-2xl mx-auto px-4 md:px-6 relative z-10">

        {/* Header */}
        <div className="fade-up mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[#a78bfa] hover:text-[#c4b5fd] mb-4 text-sm font-medium transition">
            ← Back
          </button>
          <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">🧘 Stress Analysis</h1>
          <p className="text-[#6b63a0] text-sm">Rate your current stress level and get personalized AI recommendations</p>
        </div>

        {!submitted ? (
          <div className="fade-up bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-white/10">
            <form onSubmit={handleSubmit} className="space-y-8">
              {error && (
                <div className="p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-sm flex gap-2">
                  <span>⚠️</span> {error}
                </div>
              )}

              {/* Score slider */}
              <div>
                <label className="block text-lg font-bold text-[#f0ecff] mb-6">
                  How stressed do you feel right now?
                </label>

                {/* Score display */}
                <div className="flex justify-center mb-6">
                  <div className="relative w-36 h-36">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                      <circle
                        cx="50" cy="50" r="42" fill="none"
                        stroke="url(#scoreGrad)" strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${(formData.score / 10) * 264} 264`}
                        style={{ transition: "stroke-dasharray 0.3s ease" }}
                      />
                      <defs>
                        <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7c3aed" />
                          <stop offset="100%" stopColor="#38bdf8" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-bold text-white">{formData.score}</span>
                      <span className="text-xs text-[#6b63a0]">/10</span>
                    </div>
                  </div>
                </div>

                <div className="relative mb-4">
                  <input
                    type="range" min="0" max="10" value={formData.score}
                    onChange={handleScoreChange}
                    className="w-full h-3 rounded-full appearance-none cursor-pointer"
                    style={{ background: `linear-gradient(to right, #7c3aed ${thumbPosition}%, rgba(255,255,255,0.1) ${thumbPosition}%)` }}
                  />
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-[#6b63a0]">No Stress</span>
                    <span className="text-xs text-[#6b63a0]">Extreme Stress</span>
                  </div>
                </div>

                {/* Status pill */}
                <div className={`p-4 bg-gradient-to-r ${scoreLabel.bg} to-transparent border ${scoreLabel.border} rounded-xl flex items-center gap-3 transition-all duration-300`}>
                  <span className="text-2xl">{scoreLabel.icon}</span>
                  <div>
                    <p className={`font-bold ${scoreLabel.color}`}>{scoreLabel.text}</p>
                    <p className="text-xs text-[#6b63a0]">
                      {formData.score < 3 ? "Keep it up! You're doing great." : formData.score < 7 ? "Consider some relaxation techniques." : "Please seek support from your doctor."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-bold text-[#f0ecff] mb-2">
                  What's causing your stress? <span className="text-[#6b63a0] font-normal">(optional)</span>
                </label>
                <textarea
                  value={formData.notes} onChange={handleNotesChange}
                  placeholder="Describe what's causing stress… work, personal issues, health concerns, etc."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] resize-none text-sm transition"
                />
              </div>

              <button
                type="submit" disabled={loading}
                className="glow-btn w-full bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] disabled:opacity-60 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Analyzing your stress…</>
                ) : "🔍 Get AI Analysis & Recommendations"}
              </button>
            </form>
          </div>
        ) : result ? (
          <div className="space-y-6">
            {/* Result card */}
            <div className="pop-in bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-purple-500 opacity-10 blur-2xl pointer-events-none" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold gradient-text">{result.stress_level}</h2>
                  <p className="text-[#6b63a0] text-sm mt-1">
                    Analyzed on {new Date(result.timestamp).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="text-center bg-white/10 rounded-2xl px-4 py-3 border border-white/10">
                  <p className="text-3xl font-bold text-[#38bdf8]">{result.score}</p>
                  <p className="text-xs text-[#6b63a0]">/10</p>
                </div>
              </div>
              <div className="flex gap-4 text-sm text-[#6b63a0]">
                <span>🎯 {result.confidence}% confidence</span>
                <span>❤️ {result.metrics?.heartRate || 72} bpm</span>
              </div>
            </div>

            {/* Recommendations */}
            <div className="pop-in bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-white/10">
              <h3 className="text-xl font-bold text-[#f0ecff] mb-5 flex items-center gap-2">
                💡 <span>Personalized Recommendations</span>
              </h3>
              <ul className="space-y-3">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="rec-card flex gap-3 items-start p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition" style={{ animationDelay: `${i * 0.08}s` }}>
                    <span className="text-[#7c3aed] mt-0.5 flex-shrink-0">✓</span>
                    <p className="text-[#c4b5fd] text-sm leading-relaxed">{rec}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button onClick={handleReset} className="glow-btn flex-1 bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white font-bold py-3.5 rounded-xl">
                🔄 New Analysis
              </button>
              <button onClick={() => navigate("/patient-dashboard")} className="flex-1 bg-white/10 hover:bg-white/15 text-[#a78bfa] font-bold py-3.5 rounded-xl border border-white/10 transition">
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