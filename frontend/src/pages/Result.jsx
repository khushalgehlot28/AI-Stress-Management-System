import { useNavigate } from "react-router-dom";
import ParticleField from "../components/ParticleField";
import AnimatedCounter from "../components/AnimatedCounter";
import { useEffect } from "react";

function Result() {
  const navigate = useNavigate();

  // Dummy analysis results
  const analysisResult = {
    stressLevel: 28,
    status: "Moderate",
    timestamp: "08 Feb 2026, 2:45 PM",
    confidence: 94,
    heartRate: 72,
    heartRateStatus: "Normal",
    skinTone: 85,
    eyeContact: 92,
    voiceTone: 78,
    facialExpression: 88,
    overall: 85
  };

  const detailedMetrics = [
    { label: "Heart Rate", value: "72 bpm", status: "Normal", icon: "❤️" },
    { label: "Visual Stress", value: "28%", status: "Moderate", icon: "😐" },
    { label: "Voice Tone", value: "78%", status: "Moderate", icon: "🎤" },
    { label: "Facial Cues", value: "88%", status: "Good", icon: "👤" },
    { label: "Skin Tone", value: "85%", status: "Good", icon: "🔍" },
    { label: "Eye Contact", value: "92%", status: "Excellent", icon: "👁️" }
  ];

  const recommendations = [
    { icon: "🧘", title: "Meditation", desc: "Practice 15-20 min daily", color: "from-blue-400 to-blue-600" },
    { icon: "🚴", title: "Exercise", desc: "30 min moderate activity", color: "from-green-400 to-green-600" },
    { icon: "😴", title: "Sleep", desc: "Maintain 7-9 hours", color: "from-indigo-400 to-indigo-600" },
    { icon: "🍎", title: "Nutrition", desc: "Balanced diet & hydration", color: "from-orange-400 to-orange-600" }
  ];

  const insights = [
    "Your stress levels are within moderate range. Keep maintaining current habits!",
    "Heart rate is stable and healthy - good signs of physical well-being.",
    "Facial expressions show positive engagement - continue this pattern.",
    "Voice tone analysis suggests controlled emotional state.",
    "Sleep quality appears good based on facial color analysis."
  ];

  const getStressColor = (level) => {
    if (level < 30) return "from-green-400 to-green-600";
    if (level < 60) return "from-yellow-400 to-yellow-600";
    return "from-red-400 to-red-600";
  };

  const getStressText = (level) => {
    if (level < 30) return "text-green-600";
    if (level < 60) return "text-yellow-600";
    return "text-red-600";
  };

  useEffect(() => {
    (async () => {
      try {
        if (analysisResult.stressLevel < 30) {
          const confetti = await import('canvas-confetti');
          confetti.default({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        }
      } catch (e) { /* canvas-confetti not available */ }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                📊 Analysis Results
              </h1>
              <p className="text-purple-100">Your stress assessment report</p>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-12">
        <ParticleField count={18} />

        {/* Main Score Card */}
        <div className={`bg-gradient-to-br ${getStressColor(analysisResult.stressLevel)} rounded-3xl shadow-2xl p-10 mb-8 text-white`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            
            {/* Score Circle */}
            <div className="flex justify-center">
              <div className="relative w-40 h-40">
                <div className="absolute inset-0 rounded-full bg-white/20 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-6xl font-bold"><AnimatedCounter value={analysisResult.stressLevel} duration={2000} /></p>
                    <p className="text-lg mt-2">Stress %</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Info */}
            <div className="md:col-span-2">
              <h2 className="text-4xl font-bold mb-3">
                {analysisResult.status} Stress Level
              </h2>
              <p className="text-lg opacity-90 mb-6">
                Your analysis has been completed successfully with 94% confidence.
              </p>
              <div className="space-y-2 text-sm">
                <p>📅 <span className="font-semibold">{analysisResult.timestamp}</span></p>
                <p>✓ <span className="font-semibold">All sensors calibrated correctly</span></p>
                <p>📈 <span className="font-semibold">Trending: Improving</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Metrics Grid */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">📈 Detailed Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {detailedMetrics.map((metric, i) => (
              <div key={i} className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-gray-600 text-sm">{metric.label}</p>
                    <h4 className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</h4>
                  </div>
                  <span className="text-3xl">{metric.icon}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                    style={{
                      width: metric.value.includes("%")
                        ? metric.value.replace("%", "")
                        : metric.value.includes("bpm")
                        ? "72" // normalize heart rate to percentage
                        : "50"
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 mt-2">Status: {metric.status}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Insights & Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Insights */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">💡 Key Insights</h3>
            <div className="space-y-4">
              {insights.map((insight, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-2xl flex-shrink-0">✓</span>
                  <p className="text-gray-700 text-sm">{insight}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">📊 Assessment Summary</h3>
            <div className="space-y-4">
              <div className="bg-purple-100 rounded-lg p-4 border border-purple-300">
                <p className="text-gray-600 text-xs">Confidence Score</p>
                <p className="text-3xl font-bold text-purple-600">94%</p>
              </div>
              <div className="bg-green-100 rounded-lg p-4 border border-green-300">
                <p className="text-gray-600 text-xs">Overall Health</p>
                <p className="text-3xl font-bold text-green-600">Good</p>
              </div>
              <div className="bg-blue-100 rounded-lg p-4 border border-blue-300">
                <p className="text-gray-600 text-xs">Recommendation</p>
                <p className="text-lg font-bold text-blue-600">Maintain current routine</p>
              </div>
            </div>
          </div>

        </div>

        {/* Recommendations */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">🎯 Recommended Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendations.map((rec, i) => (
              <div key={i} className={`bg-gradient-to-br ${rec.color} rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition transform hover:-translate-y-1`}>
                <p className="text-4xl mb-3">{rec.icon}</p>
                <h4 className="font-bold text-lg mb-1">{rec.title}</h4>
                <p className="text-sm opacity-90">{rec.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stress Trend (Mini Chart) */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">📈 Stress Trend (7 Days)</h3>
          <div className="flex items-end justify-between h-40 gap-2">
            {[35, 32, 28, 25, 22, 20, 28].map((value, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition hover:from-purple-700 hover:to-purple-500"
                  style={{height: `${(value / 40) * 100}%`}}></div>
                <span className="text-gray-600 text-xs mt-2">Day {i + 1}</span>
                <span className="text-purple-600 text-xs font-bold">{value}%</span>
              </div>
            ))}
          </div>
          <p className="text-gray-600 text-sm mt-4">📉 Your stress levels are trending downward - Great progress!</p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <button
            onClick={() => navigate("/consultation")}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-4 px-6 rounded-2xl font-bold text-lg transition shadow-lg flex items-center justify-center gap-3"
          >
            <span>💬</span> Consult Doctor
          </button>

          <button
            onClick={() => navigate("/monthly-report")}
            className="border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-4 px-6 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-3"
          >
            <span>📊</span> View Report
          </button>

          <button
            onClick={() => navigate("/stress-analysis")}
            className="bg-white/70 backdrop-blur-xl text-purple-700 hover:bg-white border-2 border-purple-600 py-4 px-6 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-3"
          >
            <span>🔄</span> New Analysis
          </button>

        </div>

      </div>

    </div>
  );
}

// Confetti effect when stress is low
useEffect(() => {
  (async () => {
    try {
      if (analysisResult.stressLevel < 30) {
        const confetti = await import('canvas-confetti');
        confetti.default({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      }
    } catch (e) { /* optional: confetti not installed */ }
  })();
}, []);

export default Result;
