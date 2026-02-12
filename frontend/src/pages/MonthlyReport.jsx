import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { reports } from "../services/api";

function MonthlyReport() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [report, setReport] = useState({
    month: "--",
    averageStress: 0,
    averageHeartRate: 0,
    analysisCount: 0,
    improvementRate: 0,
    bestDay: "--",
    worstDay: "--",
    dailyData: [],
  });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    reports
      .getMonthlyReport()
      .then((data) => {
        if (!mounted) return;
        setReport((r) => ({ ...r, ...data }));
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || "Failed to load report");
        setLoading(false);
      });
    return () => (mounted = false);
  }, []);

  const stats = [
    { label: "Average Stress Level", value: loading ? "--" : `${report.averageStress}%`, icon: "📊" },
    { label: "Average Heart Rate", value: loading ? "--" : `${report.averageHeartRate} bpm`, icon: "❤️" },
    { label: "Analyses Completed", value: loading ? "--" : report.analysisCount, icon: "✅" },
    { label: "Improvement Rate", value: loading ? "--" : `+${report.improvementRate}%`, icon: "📈" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Monthly Health Report</h1>
          <p className="text-gray-500 mt-1">{loading ? "Loading..." : report.month}</p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition"
        >
          📥 Print
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="p-6 rounded-lg border"
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border-color)",
              boxShadow: "var(--surface-shadow)",
            }}
          >
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <p className="text-3xl font-bold mt-2 text-gray-900">{stat.value}</p>
            <p className="text-2xl mt-3">{stat.icon}</p>
          </div>
        ))}
      </div>

      {/* Daily Trend Chart */}
      <div
        className="p-6 rounded-lg border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border-color)",
          boxShadow: "var(--surface-shadow)",
        }}
      >
        <h2 className="text-lg font-bold text-gray-900 mb-4">Daily Stress Trend</h2>
        {loading ? (
          <p className="text-gray-500">Loading chart...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <div className="flex items-end justify-between h-48 gap-1">
            {report.dailyData.slice(0, 28).map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center group">
                <div
                  className="w-full rounded-t transition cursor-pointer"
                  style={{
                    height: `${Math.min(100, (data.stress / 100) * 100)}%`,
                    background: "linear-gradient(90deg, #7c3aed, #ec4899)",
                  }}
                  title={`Day ${data.day}: ${data.stress}%`}
                />
                {i % 7 === 0 && <span className="text-xs text-gray-500 mt-2">Day {data.day}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Key Findings & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Findings */}
        <div
          className="p-6 rounded-lg border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--border-color)",
            boxShadow: "var(--surface-shadow)",
          }}
        >
          <h2 className="text-lg font-bold text-gray-900 mb-4">Key Findings</h2>
          <div className="space-y-3">
            <div className="flex gap-3">
              <span>📉</span>
              <div>
                <p className="font-medium text-gray-900">Stress Reduction</p>
                <p className="text-sm text-gray-600">18% improvement vs last month</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span>💤</span>
              <div>
                <p className="font-medium text-gray-900">Better Sleep</p>
                <p className="text-sm text-gray-600">Average 7.3 hours per night</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span>🎯</span>
              <div>
                <p className="font-medium text-gray-900">Consistency</p>
                <p className="text-sm text-gray-600">12 analyses completed (1.8/week)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div
          className="p-6 rounded-lg border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--border-color)",
            boxShadow: "var(--surface-shadow)",
          }}
        >
          <h2 className="text-lg font-bold text-gray-900 mb-4">Monthly Highlights</h2>
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm font-medium text-green-700">Best Day</p>
              <p className="text-xl font-bold text-green-600 mt-1">{loading ? "--" : report.bestDay}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
              <p className="text-sm font-medium text-orange-700">Most Challenging Day</p>
              <p className="text-xl font-bold text-orange-600 mt-1">{loading ? "--" : report.worstDay}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-medium text-blue-700">Consistency Score</p>
              <p className="text-xl font-bold text-blue-600 mt-1">92%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <button
          onClick={() => navigate("/stress-analysis")}
          className="py-3 px-6 rounded-lg font-medium text-white transition"
          style={{
            background: "linear-gradient(90deg, #7c3aed, #ec4899)",
          }}
        >
          🔍 New Analysis
        </button>
        <button
          onClick={() => navigate("/consultation")}
          className="py-3 px-6 rounded-lg font-medium border"
          style={{
            borderColor: "var(--border-color)",
            color: "var(--brand-primary)",
          }}
        >
          💬 Consult Doctor
        </button>
        <button
          onClick={() => window.print()}
          className="py-3 px-6 rounded-lg font-medium"
          style={{
            backgroundColor: "#f3f4f6",
            color: "var(--brand-primary)",
          }}
        >
          📊 Download Report
        </button>
      </div>
    </div>
  );
}

export default MonthlyReport;
