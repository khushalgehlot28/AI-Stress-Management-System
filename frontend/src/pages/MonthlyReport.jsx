// frontend/src/pages/MonthlyReport.jsx
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { reports } from "../services/api";

function MonthlyReport() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [report, setReport] = useState({
    month: "--", averageStress: 0, averageHeartRate: 0,
    analysisCount: 0, improvementRate: 0, bestDay: "--", worstDay: "--", dailyData: [],
  });
  const [animatedStats, setAnimatedStats] = useState({ stress: 0, hr: 0, improvement: 0 });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    reports.getMonthlyReport()
      .then((data) => {
        if (!mounted) return;
        setReport((r) => ({ ...r, ...data }));
        setLoading(false);
        // Animate stats
        const duration = 1200;
        const steps = 60;
        const interval = duration / steps;
        let step = 0;
        const timer = setInterval(() => {
          step++;
          const progress = step / steps;
          const ease = 1 - Math.pow(1 - progress, 3);
          setAnimatedStats({
            stress: Math.round(data.averageStress * ease),
            hr: Math.round(data.averageHeartRate * ease),
            improvement: Math.round(data.improvementRate * ease),
          });
          if (step >= steps) clearInterval(timer);
        }, interval);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || "Failed to load report");
        setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const maxStress = Math.max(...(report.dailyData.map((d) => d.stress) || [1]), 1);

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes barGrow { from{height:0} to{height:var(--h)} }
        .fade-up { animation:fadeUp .5s ease both; }
        .stat-card { animation:fadeUp .5s ease both; transition:transform .2s,box-shadow .2s; }
        .stat-card:hover { transform:translateY(-3px); box-shadow:0 12px 40px rgba(124,58,237,.15); }
        .bar-fill { animation:barGrow .8s cubic-bezier(.34,1.56,.64,1) both; }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .gradient-text { background:linear-gradient(90deg,#7c3aed,#ec4899);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear infinite; }
      `}</style>

      {/* Header */}
      <div className="fade-up flex justify-between items-start">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">📊 Monthly Health Report</h1>
          <p className="text-gray-500 mt-1 text-sm">{loading ? "Loading your report…" : report.month}</p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition text-sm flex items-center gap-2"
        >
          📥 Export
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg Stress Level", value: loading ? "--" : `${animatedStats.stress}%`, icon: "📊", color: "from-purple-500 to-purple-700", delay: "0s" },
          { label: "Avg Heart Rate", value: loading ? "--" : `${animatedStats.hr} bpm`, icon: "❤️", color: "from-rose-500 to-rose-700", delay: ".1s" },
          { label: "Analyses Done", value: loading ? "--" : report.analysisCount, icon: "✅", color: "from-green-500 to-green-700", delay: ".2s" },
          { label: "Improvement", value: loading ? "--" : `+${animatedStats.improvement}%`, icon: "📈", color: "from-blue-500 to-blue-700", delay: ".3s" },
        ].map((stat, i) => (
          <div key={i} className="stat-card p-5 rounded-2xl border bg-white shadow-sm" style={{ animationDelay: stat.delay }}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-lg mb-3 shadow-md`}>
              {stat.icon}
            </div>
            <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Daily Trend Chart */}
      <div className="fade-up p-6 rounded-2xl border bg-white shadow-sm" style={{ animationDelay: ".2s" }}>
        <h2 className="text-lg font-bold text-gray-900 mb-6">Daily Stress Trend</h2>
        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <div className="flex gap-1">
              {[0,1,2].map(i=><div key={i} className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay:`${i*.15}s`}}/>)}
            </div>
          </div>
        ) : error ? (
          <p className="text-red-500 text-sm">{error}</p>
        ) : report.dailyData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
            No data yet — complete your first analysis to see trends!
          </div>
        ) : (
          <div className="flex items-end justify-between gap-1" style={{ height: "180px" }}>
            {report.dailyData.slice(0, 28).map((data, i) => {
              const heightPct = Math.max(4, (data.stress / maxStress) * 100);
              return (
                <div key={i} className="flex-1 flex flex-col items-center group relative">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs rounded-lg px-2 py-1 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-10">
                    Day {data.day}: {data.stress}%
                  </div>
                  <div
                    className="bar-fill w-full rounded-t-md cursor-pointer group-hover:opacity-80 transition"
                    style={{
                      height: `${heightPct}%`,
                      background: "linear-gradient(180deg, #7c3aed, #ec4899)",
                      "--h": `${heightPct}%`,
                      animationDelay: `${i * 0.03}s`,
                    }}
                  />
                  {i % 7 === 0 && (
                    <span className="text-xs text-gray-400 mt-1.5">D{data.day}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Findings + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="fade-up p-6 rounded-2xl border bg-white shadow-sm" style={{animationDelay:".3s"}}>
          <h2 className="text-lg font-bold text-gray-900 mb-5">🔍 Key Findings</h2>
          <div className="space-y-4">
            {[
              { icon: "📉", title: "Stress Reduction", desc: "18% improvement vs last month" },
              { icon: "💤", title: "Better Sleep", desc: "Average 7.3 hours per night" },
              { icon: "🎯", title: "Consistency", desc: `${report.analysisCount} analyses completed` },
            ].map((f, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{f.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fade-up p-6 rounded-2xl border bg-white shadow-sm" style={{animationDelay:".4s"}}>
          <h2 className="text-lg font-bold text-gray-900 mb-5">🏆 Monthly Highlights</h2>
          <div className="space-y-3">
            <div className="p-4 bg-green-50 rounded-xl border border-green-200">
              <p className="text-xs font-semibold text-green-600">🌟 Best Day</p>
              <p className="text-lg font-bold text-green-700 mt-1">{loading ? "--" : report.bestDay}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
              <p className="text-xs font-semibold text-orange-600">⚡ Most Challenging</p>
              <p className="text-lg font-bold text-orange-700 mt-1">{loading ? "--" : report.worstDay}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-xs font-semibold text-blue-600">🎯 Consistency Score</p>
              <p className="text-lg font-bold text-blue-700 mt-1">92%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <button onClick={() => navigate("/stress-analysis")} className="py-3.5 px-6 rounded-xl font-semibold text-white transition shadow-md hover:shadow-purple-200 hover:-translate-y-0.5" style={{ background: "linear-gradient(90deg,#7c3aed,#ec4899)" }}>
          🔍 New Analysis
        </button>
        <button onClick={() => navigate("/consultation")} className="py-3.5 px-6 rounded-xl font-semibold border border-gray-200 text-purple-700 hover:bg-purple-50 transition">
          💬 Consult Doctor
        </button>
        <button onClick={() => window.print()} className="py-3.5 px-6 rounded-xl font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 transition">
          📊 Download Report
        </button>
      </div>
    </div>
  );
}

export default MonthlyReport;