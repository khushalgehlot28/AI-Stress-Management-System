import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analysis } from "../services/api";

function StressAnalysis() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ score: 5, notes: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleScoreChange = (e) => {
    setFormData((prev) => ({ ...prev, score: parseInt(e.target.value) }));
  };

  const handleNotesChange = (e) => {
    setFormData((prev) => ({ ...prev, notes: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const analysisResult = await analysis.analyzeStress({
        score: formData.score,
        notes: formData.notes,
      });
      setResult(analysisResult);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Failed to analyze stress");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ score: 5, notes: "" });
    setResult(null);
    setSubmitted(false);
  };

  const getStressColor = (level) => {
    if (level.includes("Low")) return "text-green-600";
    if (level.includes("Moderate")) return "text-yellow-600";
    return "text-red-600";
  };

  const getStressBgColor = (level) => {
    if (level.includes("Low")) return "bg-green-100";
    if (level.includes("Moderate")) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200 py-12">
      <div className="max-w-2xl mx-auto px-6">
        <div className="mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-4 font-medium">
            ← Back
          </button>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🧘 Stress Analysis</h1>
          <p className="text-gray-600">Rate your current stress level and get personalized recommendations</p>
        </div>

        {!submitted ? (
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {error && (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-lg font-bold text-gray-800 mb-4">
                  How stressed do you feel right now?
                </label>
                <div className="space-y-4">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.score}
                    onChange={handleScoreChange}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">No Stress (0)</span>
                    <div className="text-center">
                      <span className="text-5xl font-bold text-purple-600">{formData.score}</span>
                      <p className="text-sm text-gray-600">/10</p>
                    </div>
                    <span className="text-sm text-gray-600">Extreme Stress (10)</span>
                  </div>
                </div>

                <div className="mt-6">
                  {formData.score < 3 && (
                    <div className="p-4 bg-green-100 border border-green-400 rounded-lg">
                      <p className="text-green-800 font-medium">✓ Low Stress - Keep it up!</p>
                    </div>
                  )}
                  {formData.score >= 3 && formData.score < 7 && (
                    <div className="p-4 bg-yellow-100 border border-yellow-400 rounded-lg">
                      <p className="text-yellow-800 font-medium">⚠ Moderate Stress - Consider relaxation</p>
                    </div>
                  )}
                  {formData.score >= 7 && (
                    <div className="p-4 bg-red-100 border border-red-400 rounded-lg">
                      <p className="text-red-800 font-medium">⚠ High Stress - Seek support</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-lg font-bold text-gray-800 mb-2">
                  Optional: What's causing your stress?
                </label>
                <textarea
                  value={formData.notes}
                  onChange={handleNotesChange}
                  placeholder="Describe what's causing stress... work, personal issues, health concerns, etc."
                  rows="4"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-4 rounded-xl transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing...
                  </>
                ) : (
                  "Get Analysis & Recommendations"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className={`${getStressBgColor(result.stress_level)} rounded-3xl shadow-2xl p-8 border-2 border-current`}>
              <h2 className={`text-3xl font-bold ${getStressColor(result.stress_level)} mb-2`}>
                {result.stress_level}
              </h2>
              <p className="text-gray-700 text-lg">
                Your stress score: <span className="font-bold text-2xl text-purple-600">{result.score}/10</span>
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Analyzed on: {new Date(result.timestamp).toLocaleString()}
              </p>
            </div>

            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">💡 Personalized Recommendations</h3>
              <ul className="space-y-3">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex gap-4 items-start">
                    <span className="text-2xl flex-shrink-0">✓</span>
                    <p className="text-gray-700">{rec}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl transition"
              >
                New Analysis
              </button>
              <button
                onClick={() => navigate("/patient-dashboard")}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 rounded-xl transition"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StressAnalysis;
