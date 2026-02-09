import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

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
    api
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

  // Health categories performance
  const healthCategories = [
    { category: "Stress Management", score: 78, icon: "😌" },
    { category: "Sleep Quality", score: 82, icon: "😴" },
    { category: "Physical Activity", score: 65, icon: "🚴" },
    { category: "Nutrition", score: 71, icon: "🍎" },
    { category: "Mindfulness", score: 88, icon: "🧘" },
    { category: "Social Engagement", score: 75, icon: "👥" }
  ];

  // Key findings
  const findings = [
    { icon: "📉", title: "Stress Reduction", desc: "18% improvement compared to last month" },
    { icon: "💤", title: "Better Sleep", desc: "Average 7.3 hours per night this month" },
    { icon: "❤️", title: "Heart Health", desc: "Average heart rate: 73 bpm (Normal)" },
    { icon: "🎯", title: "Consistency", desc: "12 analyses completed (1.8 per week)" }
  ];

  // Recommendations for next month
  const nextSteps = [
    "Maintain current meditation routine - it's working!",
    "Increase exercise frequency to 4-5 times per week",
    "Continue consistent sleep schedule",
    "Explore stress-management workshops",
    "Schedule monthly check-in with doctor"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">📊 Monthly Health Report</h1>
              <p className="text-purple-100">{loading ? "Loading month..." : report.month}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.print()}
                className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
              >
                🖨️ Print
              </button>
              <button
                onClick={() => navigate(-1)}
                className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-12">

        {/* Key Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <p className="text-gray-600 text-sm">Average Stress Level</p>
            <h3 className="text-4xl font-bold text-purple-600 mt-2">{loading ? "--" : `${report.averageStress}%`}</h3>
            <p className="text-xs text-gray-600 mt-2">📉 Down from 39% last month</p>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <p className="text-gray-600 text-sm">Average Heart Rate</p>
            <h3 className="text-4xl font-bold text-pink-600 mt-2">{loading ? "--" : report.averageHeartRate}</h3>
            <p className="text-xs text-gray-600 mt-2">❤️ Within normal range</p>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <p className="text-gray-600 text-sm">Analyses Completed</p>
            <h3 className="text-4xl font-bold text-blue-600 mt-2">{loading ? "--" : report.analysisCount}</h3>
            <p className="text-xs text-gray-600 mt-2">✅ Consistent tracking</p>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <p className="text-gray-600 text-sm">Improvement Rate</p>
            <h3 className="text-4xl font-bold text-green-600 mt-2">{loading ? "--" : `+${report.improvementRate}%`}</h3>
            <p className="text-xs text-gray-600 mt-2">🎯 Great progress!</p>
          </div>

        </div>

        {/* Stress Trend Chart */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">📈 Daily Stress Trend</h3>
          {loading ? (
            <p className="text-gray-600">Loading chart...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <div className="flex items-end justify-between h-64 gap-2">
              {report.dailyData.slice(0, 16).map((data, i) => (
                <div key={i} className="flex-1 flex flex-col items-center group">
                  <div className="relative w-full h-full flex items-end justify-center">
                    <div className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition hover:from-purple-700 hover:to-purple-500 cursor-pointer group relative"
                      style={{height: `${Math.min(100, (data.stress / 100) * 100)}%`}}>
                      <div className="absolute -top-8 left-0 right-0 text-center opacity-0 group-hover:opacity-100 transition bg-gray-900 text-white text-xs py-1 rounded px-2 z-10">
                        {data.stress}%
                      </div>
                    </div>
                  </div>
                  <span className="text-gray-600 text-xs mt-3 font-medium">Day {data.day}</span>
                </div>
              ))}
            </div>
          )}
          <p className="text-gray-600 text-sm mt-4">📊 Hover over bars to see daily stress levels</p>
        </div>

        {/* Health Categories Performance */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">🎯 Health Categories</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {healthCategories.map((item, i) => (
              <div key={i} className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-gray-600 text-sm">{item.category}</p>
                    <h4 className="text-3xl font-bold text-purple-600 mt-1">{item.score}%</h4>
                  </div>
                  <span className="text-3xl">{item.icon}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                    style={{width: `${item.score}%`}}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  {item.score >= 80 ? "✓ Excellent" : item.score >= 70 ? "✓ Good" : "⚠️ Needs improvement"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Key Findings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          
          {/* Findings */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">✨ Key Findings</h3>
            <div className="space-y-4">
              {findings.map((finding, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-2xl flex-shrink-0">{finding.icon}</span>
                  <div>
                    <h4 className="font-bold text-gray-900">{finding.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{finding.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best & Worst Days */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">📅 Monthly Highlights</h3>
            
            <div className="space-y-4">
              <div className="bg-green-100 rounded-lg p-4 border border-green-300">
                <p className="text-green-700 font-bold">✓ Best Day</p>
                <p className="text-2xl font-bold text-green-600 mt-2">{loading ? "--" : report.bestDay}</p>
                <p className="text-sm text-green-700 mt-2">Lowest stress level: 20%</p>
              </div>

              <div className="bg-orange-100 rounded-lg p-4 border border-orange-300">
                <p className="text-orange-700 font-bold">⚠️ Most Challenging Day</p>
                <p className="text-2xl font-bold text-orange-600 mt-2">{loading ? "--" : report.worstDay}</p>
                <p className="text-sm text-orange-700 mt-2">Highest stress level: 45%</p>
              </div>

              <div className="bg-blue-100 rounded-lg p-4 border border-blue-300">
                <p className="text-blue-700 font-bold">📈 Consistency Score</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">92%</p>
                <p className="text-sm text-blue-700 mt-2">Excellent tracking discipline!</p>
              </div>
            </div>
          </div>

        </div>

        {/* Next Steps / Recommendations */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg p-8 text-white mb-8">
          <h3 className="text-2xl font-bold mb-6">🚀 Recommendations for Next Month</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nextSteps.map((step, i) => (
              <div key={i} className="flex gap-3 bg-white/10 rounded-lg p-4 border border-white/20">
                <span className="text-xl flex-shrink-0">{i + 1}️⃣</span>
                <p className="text-sm">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <button
            onClick={() => navigate("/stress-analysis")}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-4 px-6 rounded-2xl font-bold text-lg transition shadow-lg flex items-center justify-center gap-3"
          >
            <span>🔍</span> New Analysis
          </button>

          <button
            onClick={() => navigate("/consultation")}
            className="border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-4 px-6 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-3"
          >
            <span>💬</span> Consult Doctor
          </button>

          <button
            onClick={() => window.print()}
            className="bg-white/70 backdrop-blur-xl text-purple-700 hover:bg-white border-2 border-purple-600 py-4 px-6 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-3"
          >
            <span>📥</span> Download PDF
          </button>

        </div>

      </div>

    </div>
  );
}

export default MonthlyReport;
