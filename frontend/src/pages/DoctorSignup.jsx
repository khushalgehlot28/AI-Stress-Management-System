// DoctorDashboard_Enhanced.jsx — Premium Light Theme
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* ─── Animated counter ─────────────────────────────────────────────────────── */
function Counter({ end, suffix = "", duration = 1400 }) {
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

/* ─── Stress bar ───────────────────────────────────────────────────────────── */
function StressBar({ level, animate }) {
  const [w, setW] = useState(0);
  useEffect(() => { if (animate) setTimeout(() => setW(level), 350); }, [animate, level]);
  const bg = level < 30 ? "linear-gradient(90deg,#22c55e,#16a34a)"
    : level < 60 ? "linear-gradient(90deg,#eab308,#d97706)"
    : "linear-gradient(90deg,#ef4444,#dc2626)";
  return (
    <div style={{ height:4,background:"#f3f4f6",borderRadius:99,overflow:"hidden",marginTop:8 }}>
      <div style={{ height:"100%",width:`${w}%`,background:bg,borderRadius:99,transition:"width .9s cubic-bezier(0.16,1,0.3,1)" }} />
    </div>
  );
}

/* ─── Data ─────────────────────────────────────────────────────────────────── */
const patients = [
  { id:1, name:"John Doe",       initials:"JD", stress:28, condition:"Moderate", lastVisit:"07 Feb 2026", status:"Stable",   sessions:12, trend:"↓", trendDir:"down" },
  { id:2, name:"Jane Smith",     initials:"JS", stress:65, condition:"High",     lastVisit:"06 Feb 2026", status:"At Risk",  sessions:8,  trend:"↑", trendDir:"up"   },
  { id:3, name:"Mike Johnson",   initials:"MJ", stress:15, condition:"Low",      lastVisit:"05 Feb 2026", status:"Good",     sessions:16, trend:"↓", trendDir:"down" },
  { id:4, name:"Sarah Williams", initials:"SW", stress:45, condition:"Moderate", lastVisit:"04 Feb 2026", status:"Monitor",  sessions:6,  trend:"→", trendDir:"stable" },
  { id:5, name:"David Brown",    initials:"DB", stress:72, condition:"Critical", lastVisit:"08 Feb 2026", status:"Critical", sessions:3,  trend:"↑", trendDir:"up"   },
];

const quickActions = [
  { icon:"💬", label:"Consultation",   desc:"Chat with patients",          route:"/consultation",   accent:"#4f46e5" },
  { icon:"📈", label:"Reports",        desc:"Monthly analytics",           route:"/monthly-report", accent:"#db2777" },
  { icon:"📅", label:"Schedule",       desc:"Book appointments",           route:"/",               accent:"#059669" },
  { icon:"⚙️", label:"Settings",       desc:"Manage preferences",          route:"/",               accent:"#d97706" },
];

/* ─── Colour helpers ───────────────────────────────────────────────────────── */
const sc = (l) => l < 30 ? "#16a34a" : l < 60 ? "#d97706" : "#dc2626";
const sb = (l) => l < 30 ? "#f0fdf4" : l < 60 ? "#fffbeb" : "#fef2f2";
const sBorder = (l) => l < 30 ? "#bbf7d0" : l < 60 ? "#fde68a" : "#fecaca";

const AV_GRADS = [
  "linear-gradient(135deg,#4f46e5,#7c3aed)",
  "linear-gradient(135deg,#be185d,#ec4899)",
  "linear-gradient(135deg,#065f46,#10b981)",
  "linear-gradient(135deg,#92400e,#f59e0b)",
  "linear-gradient(135deg,#991b1b,#f87171)",
];

/* ─── Global CSS ───────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
.dd2-root{
  min-height:100vh;background:#f8f7f4;
  font-family:'DM Sans',sans-serif;position:relative;overflow-x:hidden;
}
.dd2-blob{
  position:fixed;border-radius:50%;pointer-events:none;z-index:0;filter:blur(90px);
  animation:dd2Float ease-in-out infinite alternate;
}
@keyframes dd2Float{from{transform:translate(0,0)}to{transform:translate(16px,24px)}}
.dd2-noise{
  position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
}

/* NAV */
.dd2-nav{
  position:sticky;top:0;z-index:100;
  background:rgba(248,247,244,.9);backdrop-filter:blur(22px) saturate(160%);
  border-bottom:1px solid rgba(0,0,0,.07);
  box-shadow:0 1px 0 rgba(0,0,0,.04);
}
.dd2-nav-inner{
  max-width:1100px;margin:0 auto;padding:0 28px;height:62px;
  display:flex;align-items:center;justify-content:space-between;
}
.dd2-nav-brand{display:flex;align-items:center;gap:10px}
.dd2-nav-logo{
  width:34px;height:34px;border-radius:10px;
  background:linear-gradient(135deg,#4f46e5,#7c3aed);
  display:flex;align-items:center;justify-content:center;
  color:#fff;font-size:15px;font-weight:700;
}
.dd2-nav-name{font-size:15px;font-weight:600;color:#111827;letter-spacing:-.01em}
.dd2-nav-right{display:flex;align-items:center;gap:10px}
.dd2-nav-badge{padding:4px 11px;border-radius:99px;background:#ede9fe;color:#5b21b6;font-size:11px;font-weight:600}
.dd2-nav-av{
  width:36px;height:36px;border-radius:50%;
  background:linear-gradient(135deg,#4f46e5,#7c3aed);
  display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;color:#fff;
  box-shadow:0 0 0 2px rgba(79,70,229,.22);
}

/* CONTENT */
.dd2-wrap{max-width:1100px;margin:0 auto;padding:36px 28px 64px;position:relative;z-index:1}

/* HEADER */
.dd2-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:32px;animation:dd2FadeDown .55s ease both}
@keyframes dd2FadeDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
.dd2-eyebrow{font-size:11px;letter-spacing:.17em;text-transform:uppercase;color:#9ca3af;font-weight:500;margin-bottom:7px}
.dd2-title{font-family:'Instrument Serif',serif;font-size:clamp(26px,4vw,36px);color:#111827;line-height:1.1;margin-bottom:4px}
.dd2-sub{font-size:13px;color:#6b7280}
.dd2-date{
  font-size:12px;color:#9ca3af;padding:8px 14px;border-radius:9px;
  background:#fff;border:1px solid #e5e7eb;white-space:nowrap;
}

/* STATS */
.dd2-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px}
.dd2-stat{
  background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;
  position:relative;overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  transition:box-shadow .2s,border-color .2s,transform .2s;
}
.dd2-stat:hover{box-shadow:0 5px 18px rgba(0,0,0,.07);border-color:#d1d5db;transform:translateY(-2px)}
@keyframes dd2FadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.dd2-stat-icon{
  width:36px;height:36px;border-radius:10px;
  display:flex;align-items:center;justify-content:center;
  font-size:18px;margin-bottom:12px;
}
.dd2-stat-val{font-size:32px;font-weight:700;color:#111827;margin-bottom:2px;line-height:1}
.dd2-stat-label{font-size:12px;color:#6b7280;margin-bottom:4px;font-weight:500}
.dd2-stat-sub{font-size:11px;color:#9ca3af}

/* MAIN GRID */
.dd2-main{display:grid;grid-template-columns:1fr 340px;gap:16px;margin-bottom:20px}

/* PATIENT PANEL */
.dd2-patients{
  background:#fff;border:1px solid #e5e7eb;border-radius:18px;
  overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.03);
  animation:dd2FadeUp .6s ease .25s both;
}
.dd2-panel-hd{
  display:flex;align-items:center;justify-content:space-between;
  padding:18px 22px;border-bottom:1px solid #f3f4f6;
}
.dd2-panel-title{font-size:14px;font-weight:600;color:#111827;display:flex;align-items:center;gap:9px}
.dd2-panel-badge{
  background:#ede9fe;color:#5b21b6;font-size:11px;
  padding:3px 10px;border-radius:99px;font-weight:600;
}
.dd2-panel-hint{font-size:11px;color:#d1d5db;font-style:italic}

/* Patient row */
.dd2-patient-row{
  display:flex;align-items:center;gap:14px;
  padding:14px 22px;cursor:pointer;border-bottom:1px solid #f9fafb;
  transition:background .15s;
  position:relative;
}
.dd2-patient-row:last-child{border-bottom:none}
.dd2-patient-row:hover{background:#fafafa}
.dd2-patient-row.active{background:#f5f3ff}
.dd2-patient-row.active::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:3px;
  background:linear-gradient(180deg,#4f46e5,#7c3aed);border-radius:0 2px 2px 0;
}
.dd2-pat-av{
  width:40px;height:40px;border-radius:12px;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;color:#fff;letter-spacing:.01em;
}
.dd2-pat-info{flex:1;min-width:0}
.dd2-pat-name{font-size:14px;font-weight:600;color:#111827;margin-bottom:4px}
.dd2-pat-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dd2-pat-date{font-size:11px;color:#9ca3af}
.dd2-pat-cond{
  font-size:10px;font-weight:600;padding:2px 8px;
  border-radius:99px;border-width:1px;border-style:solid;
}
.dd2-pat-sessions{font-size:11px;color:#d1d5db}
.dd2-pat-right{text-align:right;flex-shrink:0}
.dd2-pat-stress{font-size:15px;font-weight:700;margin-bottom:2px;font-family:'DM Sans',sans-serif}
.dd2-pat-trend{font-size:10px;font-weight:600}

/* DETAIL CARD */
.dd2-detail{
  background:#fff;border:1px solid #e5e7eb;border-radius:18px;
  box-shadow:0 1px 2px rgba(0,0,0,.03);overflow:hidden;
  animation:dd2FadeUp .6s ease .35s both;
  display:flex;flex-direction:column;
}
.dd2-detail-hd{padding:18px 22px;border-bottom:1px solid #f3f4f6}
.dd2-detail-body{padding:22px;flex:1}
.dd2-detail-av{
  width:60px;height:60px;border-radius:16px;
  display:flex;align-items:center;justify-content:center;
  font-size:20px;font-weight:700;color:#fff;margin:0 auto 12px;
}
.dd2-detail-name{font-size:17px;font-weight:700;color:#111827;text-align:center;margin-bottom:3px}
.dd2-detail-id{font-size:12px;color:#9ca3af;text-align:center;margin-bottom:12px}
.dd2-detail-sep{height:1px;background:#f3f4f6;margin:16px 0}
.dd2-detail-row{margin-bottom:12px}
.dd2-detail-key{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#9ca3af;font-weight:500;margin-bottom:3px}
.dd2-detail-val{font-size:14px;color:#111827;font-weight:500}
.dd2-detail-empty{
  flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:40px 22px;color:#d1d5db;text-align:center;gap:12px;
}
.dd2-detail-empty-icon{font-size:36px;opacity:.5}
.dd2-detail-empty-text{font-size:13px;color:#9ca3af;max-width:180px;line-height:1.6}
.dd2-consult-btn{
  width:100%;margin-top:auto;padding:13px;border:none;border-radius:10px;
  background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;
  font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;
  cursor:pointer;transition:opacity .15s,transform .15s;
}
.dd2-consult-btn:hover{opacity:.92;transform:translateY(-1px)}

/* QUICK ACTIONS */
.dd2-actions{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.dd2-action{
  background:#fff;border:1px solid #e5e7eb;border-radius:16px;
  padding:20px;cursor:pointer;text-align:left;
  box-shadow:0 1px 2px rgba(0,0,0,.03);
  transition:box-shadow .2s,border-color .2s,transform .2s;
  animation:dd2FadeUp .5s ease both;font-family:'DM Sans',sans-serif;
  position:relative;overflow:hidden;
}
.dd2-action:hover{box-shadow:0 6px 20px rgba(0,0,0,.08);border-color:#d1d5db;transform:translateY(-2px)}
.dd2-action-icon{
  width:40px;height:40px;border-radius:12px;
  display:flex;align-items:center;justify-content:center;
  font-size:20px;margin-bottom:14px;border:1px solid;
}
.dd2-action-label{font-size:14px;font-weight:600;color:#111827;margin-bottom:3px}
.dd2-action-desc{font-size:12px;color:#9ca3af;margin-bottom:10px}
.dd2-action-arrow{font-size:12px;font-weight:600}
`;

/* ─── Main component ────────────────────────────────────────────────────────── */
export default function DoctorDashboard() {
  const navigate   = useNavigate();
  const [selected, setSelected] = useState(null);
  const [mounted,  setMounted]  = useState(false);
  const [barsReady,setBarsReady]= useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true),  80);
    setTimeout(() => setBarsReady(true),500);
  }, []);

  const stats = [
    { label:"Total Patients",    value:patients.length,                              suffix:"",  icon:"👥", accent:"#4f46e5", bg:"#ede9fe", sub:"+2 this month" },
    { label:"Assessments Done",  value:48,                                           suffix:"",  icon:"📋", accent:"#db2777", bg:"#fce7f3", sub:"↑ 8 this week"  },
    { label:"Critical Cases",    value:patients.filter(p => p.stress > 70).length,  suffix:"",  icon:"🚨", accent:"#dc2626", bg:"#fef2f2", sub:"Needs attention" },
    { label:"Monthly Reports",   value:12,                                           suffix:"",  icon:"📊", accent:"#059669", bg:"#f0fdf4", sub:"All generated"  },
  ];

  const today = new Date().toLocaleDateString("en-GB",{ weekday:"short",day:"numeric",month:"short",year:"numeric" });

  return (
    <>
      <style>{CSS}</style>
      <div className="dd2-root">

        {/* Blobs */}
        <div className="dd2-blob" style={{ width:520,height:520,top:-200,left:-160,background:"#e0e7ff",opacity:.45,animationDuration:"11s" }} />
        <div className="dd2-blob" style={{ width:400,height:400,bottom:-100,right:-120,background:"#fce7f3",opacity:.4,animationDuration:"14s",animationDelay:"3.5s" }} />
        <div className="dd2-noise" />

        {/* NAV */}
        <nav className="dd2-nav">
          <div className="dd2-nav-inner">
            <div className="dd2-nav-brand">
              <div className="dd2-nav-logo">N</div>
              <span className="dd2-nav-name">NeuroCalm</span>
            </div>
            <div className="dd2-nav-right">
              <span className="dd2-nav-badge">Doctor</span>
              <div className="dd2-nav-av">DR</div>
            </div>
          </div>
        </nav>

        <div className="dd2-wrap">

          {/* HEADER */}
          <div className="dd2-header">
            <div>
              <p className="dd2-eyebrow">Clinical Dashboard</p>
              <h1 className="dd2-title">Patient Overview</h1>
              <p className="dd2-sub">Monitor your patients&apos; stress and wellbeing in real time.</p>
            </div>
            <div className="dd2-date">{today}</div>
          </div>

          {/* STATS */}
          <div className="dd2-stats">
            {stats.map((s, i) => (
              <div key={i} className="dd2-stat" style={{ animation:`dd2FadeUp .55s ease ${i*0.08}s both` }}>
                <div style={{ position:"absolute",top:-30,right:-30,width:100,height:100,borderRadius:"50%",background:s.accent,opacity:.05,pointerEvents:"none" }} />
                <div className="dd2-stat-icon" style={{ background:s.bg }}>{s.icon}</div>
                <div className="dd2-stat-val" style={{ color:s.accent }}><Counter end={s.value} suffix={s.suffix} /></div>
                <div className="dd2-stat-label">{s.label}</div>
                <div className="dd2-stat-sub">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* MAIN GRID */}
          <div className="dd2-main">

            {/* Patient list */}
            <div className="dd2-patients">
              <div className="dd2-panel-hd">
                <div className="dd2-panel-title">
                  👥 Patient List
                  <span className="dd2-panel-badge">{patients.length} Active</span>
                </div>
                <div className="dd2-panel-hint">Click a patient to view →</div>
              </div>

              {patients.map((p) => (
                <div key={p.id} className={`dd2-patient-row ${selected?.id === p.id ? "active" : ""}`}
                  onClick={() => setSelected(p)}>
                  <div className="dd2-pat-av" style={{ background:AV_GRADS[(p.id-1)%AV_GRADS.length] }}>
                    {p.initials}
                  </div>
                  <div className="dd2-pat-info">
                    <div className="dd2-pat-name">{p.name}</div>
                    <div className="dd2-pat-meta">
                      <span className="dd2-pat-date">📅 {p.lastVisit}</span>
                      <span className="dd2-pat-cond" style={{ color:sc(p.stress),background:sb(p.stress),borderColor:sBorder(p.stress) }}>
                        {p.condition}
                      </span>
                      <span className="dd2-pat-sessions">{p.sessions} sessions</span>
                    </div>
                    <StressBar level={p.stress} animate={barsReady} />
                  </div>
                  <div className="dd2-pat-right">
                    <div className="dd2-pat-stress" style={{ color:sc(p.stress) }}>{p.stress}%</div>
                    <div className="dd2-pat-trend" style={{ color: p.trendDir==="down"?"#16a34a":p.trendDir==="up"?"#dc2626":"#d97706" }}>
                      {p.trend} Stress
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Detail card */}
            <div className="dd2-detail">
              <div className="dd2-detail-hd">
                <div className="dd2-panel-title">🔍 Patient Details</div>
              </div>

              {selected ? (
                <div className="dd2-detail-body" style={{ display:"flex",flexDirection:"column" }}>
                  <div style={{ textAlign:"center",paddingBottom:16,borderBottom:"1px solid #f3f4f6",marginBottom:16 }}>
                    <div className="dd2-detail-av" style={{ background:AV_GRADS[(selected.id-1)%AV_GRADS.length] }}>
                      {selected.initials}
                    </div>
                    <div className="dd2-detail-name">{selected.name}</div>
                    <div className="dd2-detail-id">Patient #NC-200{selected.id}</div>
                    <span style={{
                      display:"inline-block",padding:"4px 14px",borderRadius:99,
                      fontSize:12,fontWeight:600,
                      background:sb(selected.stress),color:sc(selected.stress),
                      border:`1px solid ${sBorder(selected.stress)}`
                    }}>
                      {selected.status}
                    </span>
                  </div>

                  <div className="dd2-detail-row">
                    <div className="dd2-detail-key">Stress Level</div>
                    <div className="dd2-detail-val" style={{ color:sc(selected.stress) }}>{selected.stress}%</div>
                    <StressBar level={selected.stress} animate={true} />
                  </div>
                  <div className="dd2-detail-row">
                    <div className="dd2-detail-key">Condition</div>
                    <div className="dd2-detail-val">{selected.condition}</div>
                  </div>
                  <div className="dd2-detail-row">
                    <div className="dd2-detail-key">Sessions Completed</div>
                    <div className="dd2-detail-val">{selected.sessions} sessions</div>
                  </div>
                  <div className="dd2-detail-row">
                    <div className="dd2-detail-key">Last Visit</div>
                    <div className="dd2-detail-val">{selected.lastVisit}</div>
                  </div>
                  <div className="dd2-detail-row">
                    <div className="dd2-detail-key">Trend</div>
                    <div className="dd2-detail-val" style={{ color: selected.trendDir==="down"?"#16a34a":selected.trendDir==="up"?"#dc2626":"#d97706" }}>
                      {selected.trend} {selected.trendDir==="down"?"Improving":selected.trendDir==="up"?"Worsening":"Stable"}
                    </div>
                  </div>

                  <button className="dd2-consult-btn" onClick={() => navigate("/consultation")}>
                    💬 Start Consultation
                  </button>
                </div>
              ) : (
                <div className="dd2-detail-empty">
                  <div className="dd2-detail-empty-icon">👆</div>
                  <div className="dd2-detail-empty-text">Select a patient from the list to view their detailed health profile</div>
                </div>
              )}
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="dd2-actions">
            {quickActions.map((a, i) => (
              <button key={i} className="dd2-action" onClick={() => navigate(a.route)} style={{ animationDelay:`${i*0.07}s` }}>
                <div style={{ position:"absolute",top:-24,right:-24,width:80,height:80,borderRadius:"50%",background:a.accent,opacity:.06,pointerEvents:"none" }} />
                <div className="dd2-action-icon" style={{ background:a.accent+"14",borderColor:a.accent+"28" }}>
                  {a.icon}
                </div>
                <div className="dd2-action-label">{a.label}</div>
                <div className="dd2-action-desc">{a.desc}</div>
                <div className="dd2-action-arrow" style={{ color:a.accent }}>Go →</div>
              </button>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}