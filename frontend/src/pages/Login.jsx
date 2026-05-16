import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, error, clearError, loading } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focused, setFocused] = useState("");
  const [particles] = useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: 2 + Math.random() * 4, delay: Math.random() * 5, dur: 5 + Math.random() * 7,
    }))
  );

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(formData.email, formData.password);
      navigate("/patient-dashboard", { replace: true });
    } catch (err) {
      console.error("Login error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || loading;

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
          --glass:  rgba(255,255,255,0.62);
          --border: rgba(124,58,237,0.15);
          --border2:rgba(124,58,237,0.30);
          --shadow: 0 32px 80px rgba(91,45,142,0.22);
          --text:   #1e1035;
          --text2:  #6b7280;
          --text3:  #9ca3af;
        }
        body { font-family: 'DM Sans', sans-serif; }

        /* ── ROOT ── */
        .lg-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #e9d5ff 0%, #fce7f3 35%, #ddd6fe 65%, #f3e8ff 100%);
          display: flex; align-items: center; justify-content: center;
          padding: 32px 20px;
          position: relative; overflow: hidden;
          font-family: 'DM Sans', sans-serif;
        }
        .lg-root::before {
          content: '';
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 65% 55% at 18% 25%, rgba(167,139,250,0.34) 0%, transparent 65%),
            radial-gradient(ellipse 55% 50% at 82% 72%, rgba(249,168,212,0.28) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 58% 12%, rgba(124,58,237,0.16) 0%, transparent 58%);
          pointer-events: none;
        }
        .lg-root::after {
          content: '';
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px);
          background-size: 52px 52px;
          pointer-events: none;
        }

        /* Orbs */
        .lg-orb {
          position: absolute; border-radius: 50%;
          filter: blur(70px); pointer-events: none;
          animation: orbDrift ease-in-out infinite alternate;
        }
        @keyframes orbDrift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(22px,30px) scale(1.08); }
        }

        /* Particles */
        .lg-particle {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.85), rgba(124,58,237,0.2));
          animation: pFloat ease-in-out infinite alternate;
          pointer-events: none;
        }
        @keyframes pFloat {
          from { transform: translateY(0) rotate(0deg); opacity: 0.4; }
          to   { transform: translateY(-24px) rotate(180deg); opacity: 0.9; }
        }

        /* ── NAV ── */
        .lg-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          height: 66px;
          background: rgba(248,244,255,0.82);
          backdrop-filter: blur(22px) saturate(180%);
          -webkit-backdrop-filter: blur(22px) saturate(180%);
          border-bottom: 1px solid rgba(124,58,237,0.1);
          display: flex; align-items: center; padding: 0 36px;
          justify-content: space-between;
          opacity: 0; transform: translateY(-16px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .lg-nav.mounted { opacity: 1; transform: translateY(0); }
        .lg-logo {
          display: flex; align-items: center; gap: 9px;
          font-family: 'Syne', sans-serif; font-weight: 800;
          font-size: 1.05rem; letter-spacing: 0.1em; text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid), var(--pink));
          background-size: 200% auto;
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          animation: shimmer 4s linear infinite;
          cursor: pointer;
        }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .lg-logo-dot {
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--orchid); flex-shrink: 0;
          box-shadow: 0 0 12px var(--orchid);
          animation: blink 2s ease-in-out infinite;
        }
        @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.35;} }
        .lg-nav-link {
          font-size: 0.82rem; color: var(--text2); font-weight: 500;
          cursor: pointer; transition: color 0.2s;
        }
        .lg-nav-link:hover { color: var(--violet); }
        .lg-nav-link span { color: var(--violet); font-weight: 700; margin-left: 4px; }

        /* ── CARD ── */
        .lg-wrap {
          position: relative; z-index: 1;
          width: 100%; max-width: 460px;
          margin-top: 66px;
        }
        .lg-card {
          background: var(--glass);
          backdrop-filter: blur(26px) saturate(180%);
          -webkit-backdrop-filter: blur(26px) saturate(180%);
          border: 1.5px solid rgba(255,255,255,0.78);
          border-radius: 28px;
          box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.92);
          padding: 44px 40px 40px;
          position: relative; overflow: hidden;
          opacity: 0; transform: translateY(36px) scale(0.97);
          transition: opacity 0.7s ease 0.15s, transform 0.7s ease 0.15s;
        }
        .lg-card.mounted { opacity: 1; transform: translateY(0) scale(1); }
        .lg-card::before {
          content: '';
          position: absolute; top: -80px; right: -80px;
          width: 220px; height: 220px;
          background: radial-gradient(circle, rgba(167,139,250,0.22), transparent 65%);
          border-radius: 50%; pointer-events: none;
        }
        .lg-card::after {
          content: '';
          position: absolute; bottom: -60px; left: -60px;
          width: 180px; height: 180px;
          background: radial-gradient(circle, rgba(249,168,212,0.18), transparent 65%);
          border-radius: 50%; pointer-events: none;
        }

        /* Brand */
        .lg-brand {
          display: flex; align-items: center; justify-content: center;
          gap: 9px; margin-bottom: 28px;
        }
        .lg-brand-dot {
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--orchid);
          box-shadow: 0 0 14px var(--orchid);
          animation: blink 2s ease-in-out infinite;
        }
        .lg-brand-name {
          font-family: 'Syne', sans-serif; font-weight: 800;
          font-size: 1.05rem; letter-spacing: 0.12em; text-transform: uppercase;
          background: linear-gradient(90deg, var(--plum), var(--orchid));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }

        /* Badge */
        .lg-badge {
          display: flex; align-items: center; justify-content: center;
          gap: 7px; margin-bottom: 20px;
        }
        .lg-badge-inner {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(124,58,237,0.08);
          border: 1px solid rgba(124,58,237,0.2);
          border-radius: 50px; padding: 5px 16px;
          font-size: 0.72rem; font-weight: 700;
          color: var(--violet); letter-spacing: 0.08em; text-transform: uppercase;
        }
        .lg-badge-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--violet); animation: blink 1.5s infinite;
        }

        /* Headline */
        .lg-title {
          font-family: 'Syne', sans-serif; font-size: 1.85rem; font-weight: 800;
          color: var(--text); text-align: center; margin-bottom: 8px; line-height: 1.2;
        }
        .lg-sub {
          font-size: 0.88rem; color: var(--text2); text-align: center;
          margin-bottom: 32px; line-height: 1.6; font-style: italic;
        }

        /* Divider */
        .lg-divider {
          display: flex; align-items: center; gap: 10px; margin-bottom: 28px;
        }
        .lg-divider-line { flex: 1; height: 1px; background: rgba(124,58,237,0.12); }
        .lg-divider-text { font-size: 0.7rem; color: rgba(167,139,250,0.7); font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; }

        /* Field */
        .lg-field { margin-bottom: 18px; position: relative; }
        .lg-label {
          display: block; font-size: 0.78rem; font-weight: 700;
          color: var(--violet); margin-bottom: 7px;
          letter-spacing: 0.05em; text-transform: uppercase;
        }
        .lg-input-wrap {
          position: relative; border-radius: 16px;
          border: 1.5px solid var(--border);
          background: rgba(255,255,255,0.55);
          backdrop-filter: blur(10px);
          transition: all 0.25s ease;
          display: flex; align-items: center;
        }
        .lg-input-wrap.focused {
          border-color: var(--violet);
          background: rgba(255,255,255,0.75);
          box-shadow: 0 0 0 4px rgba(124,58,237,0.1);
        }
        .lg-input-wrap.has-error {
          border-color: #f87171;
          box-shadow: 0 0 0 4px rgba(248,113,113,0.1);
        }
        .lg-input-icon {
          padding: 0 14px; font-size: 1rem; flex-shrink: 0; opacity: 0.5;
          transition: opacity 0.2s;
        }
        .lg-input-wrap.focused .lg-input-icon { opacity: 1; }
        .lg-input {
          flex: 1; background: transparent; border: none; outline: none;
          font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
          color: var(--text); padding: 14px 0;
          caret-color: var(--violet);
        }
        .lg-input::placeholder { color: var(--text3); }
        .lg-input:disabled { opacity: 0.5; cursor: not-allowed; }
        .lg-pass-toggle {
          padding: 0 14px; cursor: pointer; font-size: 0.8rem;
          color: var(--text3); font-weight: 600; transition: color 0.2s;
          flex-shrink: 0; background: none; border: none;
          font-family: 'DM Sans', sans-serif;
        }
        .lg-pass-toggle:hover { color: var(--violet); }

        /* Forgot */
        .lg-forgot {
          text-align: right; margin-top: -10px; margin-bottom: 24px;
        }
        .lg-forgot a {
          font-size: 0.78rem; color: var(--orchid); font-weight: 600;
          cursor: pointer; text-decoration: none; transition: color 0.2s;
        }
        .lg-forgot a:hover { color: var(--plum); text-decoration: underline; }

        /* Error */
        .lg-error {
          background: rgba(248,113,113,0.1);
          border: 1px solid rgba(248,113,113,0.35);
          border-radius: 14px; padding: 12px 16px;
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 18px;
          animation: errShake 0.4s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes errShake {
          10%,90%{transform:translateX(-2px)}
          20%,80%{transform:translateX(4px)}
          30%,50%,70%{transform:translateX(-4px)}
          40%,60%{transform:translateX(4px)}
        }
        .lg-error-icon { font-size: 1rem; flex-shrink: 0; }
        .lg-error-text { font-size: 0.82rem; color: #f87171; font-weight: 500; }

        /* Submit */
        .lg-btn {
          width: 100%; padding: 15px; border-radius: 16px; border: none; cursor: pointer;
          background: linear-gradient(135deg, var(--plum) 0%, var(--violet) 50%, var(--orchid) 100%);
          color: #fff; font-family: 'DM Sans', sans-serif;
          font-size: 0.97rem; font-weight: 700;
          box-shadow: 0 10px 32px rgba(91,45,142,0.38);
          position: relative; overflow: hidden;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          letter-spacing: 0.03em; margin-bottom: 20px;
          display: flex; align-items: center; justify-content: center; gap: 10px;
        }
        .lg-btn::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%);
          pointer-events: none;
        }
        .lg-btn:not(:disabled):hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 16px 40px rgba(91,45,142,0.45);
        }
        .lg-btn:not(:disabled):active { transform: scale(0.98); }
        .lg-btn:disabled { opacity: 0.65; cursor: not-allowed; }

        /* Spinner */
        .lg-spinner {
          width: 18px; height: 18px; border-radius: 50%;
          border: 2.5px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          animation: spin 0.75s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider 2 */
        .lg-or {
          display: flex; align-items: center; gap: 12px; margin-bottom: 20px;
        }
        .lg-or-line { flex: 1; height: 1px; background: rgba(124,58,237,0.12); }
        .lg-or-text { font-size: 0.72rem; color: rgba(167,139,250,0.6); font-weight: 600; letter-spacing: 0.1em; }

        /* Footer */
        .lg-footer {
          text-align: center; font-size: 0.82rem; color: var(--text2);
        }
        .lg-footer-link {
          color: var(--violet); font-weight: 700; cursor: pointer;
          text-decoration: none; transition: color 0.2s; margin-left: 5px;
        }
        .lg-footer-link:hover { color: var(--plum); text-decoration: underline; }

        /* Trust row */
        .lg-trust {
          display: flex; align-items: center; justify-content: center;
          gap: 16px; margin-top: 24px;
          padding-top: 20px; border-top: 1px solid rgba(124,58,237,0.1);
        }
        .lg-trust-item {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.68rem; color: var(--text3); font-weight: 500;
        }
        .lg-trust-icon { font-size: 0.8rem; }

        /* Progress bar for loading */
        .lg-progress {
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: rgba(124,58,237,0.1); border-radius: 28px 28px 0 0; overflow: hidden;
        }
        .lg-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--plum), var(--violet), var(--orchid), var(--pink));
          background-size: 200% 100%;
          animation: progressShimmer 1.5s linear infinite;
          border-radius: inherit;
        }
        @keyframes progressShimmer {
          0%   { background-position: 200% center; width: 30%; }
          50%  { width: 70%; }
          100% { background-position: -200% center; width: 100%; }
        }
      `}</style>

      <div className="lg-root">

        {/* Orbs */}
        <div className="lg-orb" style={{ width: 420, height: 420, top: "-15%", left: "-10%", background: "rgba(167,139,250,0.28)", animationDuration: "9s" }} />
        <div className="lg-orb" style={{ width: 340, height: 340, bottom: "-10%", right: "-8%", background: "rgba(249,168,212,0.24)", animationDuration: "12s", animationDelay: "2s" }} />
        <div className="lg-orb" style={{ width: 200, height: 200, top: "55%", left: "42%", background: "rgba(124,58,237,0.14)", animationDuration: "7s", animationDelay: "1s" }} />

        {/* Particles */}
        {particles.map(p => (
          <div key={p.id} className="lg-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: p.size, height: p.size,
            animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`,
          }} />
        ))}

        {/* Nav */}
        <nav className={`lg-nav ${mounted ? "mounted" : ""}`}>
          <div className="lg-logo" onClick={() => navigate("/")}>
            <div className="lg-logo-dot" />
            NeuralCalm
          </div>
          <div className="lg-nav-link">
            New here?
            <span onClick={() => navigate("/signup")}>Create Account →</span>
          </div>
        </nav>

        {/* Card */}
        <div className="lg-wrap">
          <div className={`lg-card ${mounted ? "mounted" : ""}`}>

            {/* Loading bar */}
            {busy && (
              <div className="lg-progress">
                <div className="lg-progress-fill" />
              </div>
            )}

            {/* Brand */}
            <div className="lg-brand">
              <div className="lg-brand-dot" />
              <span className="lg-brand-name">NeuralCalm</span>
            </div>

            {/* Badge */}
            <div className="lg-badge">
              <div className="lg-badge-inner">
                <div className="lg-badge-dot" />
                Patient Login
              </div>
            </div>

            {/* Headline */}
            <h1 className="lg-title">Welcome Back 👋</h1>
            <p className="lg-sub">
              Log in to continue your AI-powered mental wellness journey.
            </p>

            <div className="lg-divider">
              <div className="lg-divider-line" />
              <span className="lg-divider-text">Secure login</span>
              <div className="lg-divider-line" />
            </div>

            {/* Error */}
            {error && (
              <div className="lg-error">
                <span className="lg-error-icon">⚠️</span>
                <span className="lg-error-text">{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>

              {/* Email */}
              <div className="lg-field">
                <label className="lg-label">Email Address</label>
                <div className={`lg-input-wrap ${focused === "email" ? "focused" : ""} ${error ? "has-error" : ""}`}>
                  <span className="lg-input-icon">✉️</span>
                  <input
                    className="lg-input"
                    type="email" name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused("")}
                    placeholder="you@example.com"
                    disabled={busy}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="lg-field">
                <label className="lg-label">Password</label>
                <div className={`lg-input-wrap ${focused === "password" ? "focused" : ""} ${error ? "has-error" : ""}`}>
                  <span className="lg-input-icon">🔒</span>
                  <input
                    className="lg-input"
                    type={showPass ? "text" : "password"} name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused("")}
                    placeholder="••••••••"
                    disabled={busy}
                    autoComplete="current-password"
                  />
                  <button
                    type="button" className="lg-pass-toggle"
                    onClick={() => setShowPass(s => !s)}
                    tabIndex={-1}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Forgot */}
              <div className="lg-forgot">
                <a onClick={e => e.preventDefault()}>Forgot password?</a>
              </div>

              {/* Submit */}
              <button type="submit" className="lg-btn" disabled={busy}>
                {busy ? (
                  <><div className="lg-spinner" /> Signing in…</>
                ) : (
                  <>✦ &nbsp;Log In</>
                )}
              </button>
            </form>

            {/* Or divider */}
            <div className="lg-or">
              <div className="lg-or-line" />
              <span className="lg-or-text">or</span>
              <div className="lg-or-line" />
            </div>

            {/* Footer */}
            <div className="lg-footer">
              Don't have an account?
              <span className="lg-footer-link" onClick={() => !busy && navigate("/signup")}>
                Create Account →
              </span>
            </div>

            {/* Trust */}
            <div className="lg-trust">
              <div className="lg-trust-item">
                <span className="lg-trust-icon">🔐</span>
                End-to-end encrypted
              </div>
              <div className="lg-trust-item">
                <span className="lg-trust-icon">🛡️</span>
                HIPAA ready
              </div>
              <div className="lg-trust-item">
                <span className="lg-trust-icon">✓</span>
                No data sold
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}