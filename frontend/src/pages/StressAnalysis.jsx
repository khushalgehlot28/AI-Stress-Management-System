import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function StressAnalysis() {
  const navigate = useNavigate();
  const [analysisStarted, setAnalysisStarted] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [analysisPhase, setAnalysisPhase] = useState("preparation"); // preparation, analyzing, complete

  // Simulate analysis progress
  useEffect(() => {
    if (analysisStarted && analysisProgress < 100) {
      const timer = setTimeout(() => {
        setAnalysisProgress(analysisProgress + 2);
        
        if (analysisProgress === 30) setFaceDetected(true);
        if (analysisProgress === 60) setVoiceDetected(true);
        if (analysisProgress === 100) {
          setAnalysisPhase("complete");
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [analysisStarted, analysisProgress]);

  const startAnalysis = () => {
    setAnalysisStarted(true);
    setAnalysisPhase("analyzing");
  };

  const completeAnalysis = () => {
    navigate("/result");
  };

  const metrics = [
    { label: "Face Detection", status: faceDetected, icon: "👤" },
    { label: "Voice Analysis", status: voiceDetected, icon: "🎤" },
    { label: "Heart Rate", status: analysisProgress > 40, icon: "❤️" },
    { label: "Stress Level", status: analysisProgress > 70, icon: "😰" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                🔍 Stress Analysis
              </h1>
              <p className="text-purple-100">AI-Powered Real-Time Detection</p>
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
      <div className="max-w-6xl mx-auto px-8 py-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left - Instructions & Info */}
          <div className="lg:col-span-1">
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">📋 Instructions</h3>
              
              <div className="space-y-4">
                <div className="flex gap-3">
                  <span className="text-2xl">1️⃣</span>
                  <div>
                    <p className="font-bold text-gray-900">Setup Camera</p>
                    <p className="text-sm text-gray-600">Ensure good lighting</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-2xl">2️⃣</span>
                  <div>
                    <p className="font-bold text-gray-900">Position Face</p>
                    <p className="text-sm text-gray-600">Keep face centered</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-2xl">3️⃣</span>
                  <div>
                    <p className="font-bold text-gray-900">Stay Still</p>
                    <p className="text-sm text-gray-600">For 60 seconds</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-2xl">4️⃣</span>
                  <div>
                    <p className="font-bold text-gray-900">Microphone On</p>
                    <p className="text-sm text-gray-600">Enable audio input</p>
                  </div>
                </div>

                <div className="border-t border-gray-300 pt-4 mt-4">
                  <p className="text-xs text-gray-600">⏱️ Duration: ~60 seconds</p>
                  <p className="text-xs text-gray-600 mt-1">📊 Data: Encrypted & Secure</p>
                </div>
              </div>
            </div>
          </div>

          {/* Center - Camera & Analysis */}
          <div className="lg:col-span-2">
            
            {/* Camera/Video Preview */}
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg p-8 mb-6">
              
              {analysisStarted ? (
                <div className="space-y-8">
                  
                  {/* Face Detection Area */}
                  <div className="relative">
                    <div className="relative w-full h-96 rounded-2xl overflow-hidden border-4 border-purple-400 bg-gray-900 flex items-center justify-center">
                      
                      {/* Placeholder Camera View */}
                      <div className="absolute inset-0 bg-gradient-to-b from-purple-900 to-gray-900 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-6xl mb-4 animate-pulse">📹</p>
                          <p className="text-purple-200">Camera Active</p>
                        </div>
                      </div>

                      {/* Face Detection Circle */}
                      {faceDetected && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-48 h-48 rounded-full border-4 border-green-400 animate-pulse"></div>
                        </div>
                      )}

                      {/* Scan Line Animation */}
                      {analysisStarted && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-scan"></div>
                        </div>
                      )}

                      {/* Progress Indicator */}
                      <div className="absolute top-4 right-4 bg-black/50 text-white px-4 py-2 rounded-lg">
                        <p className="text-sm font-bold">{analysisProgress}%</p>
                      </div>
                    </div>

                    {faceDetected && (
                      <p className="text-center text-green-600 font-bold mt-3">✓ Face Detected</p>
                    )}
                  </div>

                  {/* Voice Detection */}
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3">🎤 Voice Input</h4>
                    <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 border border-purple-300">
                      <div className="flex items-center justify-center gap-1 mb-3">
                        {[...Array(8)].map((_, i) => (
                          <div
                            key={i}
                            className="w-1 bg-gradient-to-t from-purple-600 to-pink-600 rounded-full"
                            style={{
                              height: voiceDetected ? `${20 + Math.random() * 30}px` : "10px",
                              animation: voiceDetected ? `pulse 0.6s ease-in-out ${i * 0.1}s infinite` : "none"
                            }}
                          ></div>
                        ))}
                      </div>
                      {voiceDetected ? (
                        <p className="text-center text-green-600 font-bold">✓ Voice Detected</p>
                      ) : (
                        <p className="text-center text-gray-600">Waiting for voice input...</p>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-bold text-gray-900">Overall Progress</h4>
                      <span className="text-sm text-gray-600">{analysisProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-purple-600 to-pink-600 h-full transition-all duration-300"
                        style={{ width: `${analysisProgress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Status Message */}
                  <div className="bg-purple-100 border border-purple-400 rounded-lg p-4 text-center">
                    <p className="text-gray-900 font-bold">
                      {analysisProgress < 30 && "🔍 Initializing face detection..."}
                      {analysisProgress >= 30 && analysisProgress < 60 && "🎤 Analyzing voice patterns..."}
                      {analysisProgress >= 60 && analysisProgress < 100 && "💓 Measuring stress indicators..."}
                      {analysisProgress === 100 && "✅ Analysis Complete!"}
                    </p>
                  </div>

                </div>
              ) : (
                // Pre-Analysis View
                <div className="text-center py-12">
                  <div className="text-6xl mb-6 animate-bounce">📸</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Ready to Start?</h3>
                  <p className="text-gray-600 mb-8 text-lg">
                    We'll analyze your facial expressions and voice to detect stress levels
                  </p>
                  
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-2xl">✓</span>
                      <span className="text-gray-700">High accuracy AI detection</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-2xl">✓</span>
                      <span className="text-gray-700">Privacy & data encryption</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-2xl">✓</span>
                      <span className="text-gray-700">Real-time results</span>
                    </div>
                  </div>

                  <button
                    onClick={startAnalysis}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-12 py-4 rounded-xl font-bold text-lg transition shadow-lg"
                  >
                    Start Analysis
                  </button>
                </div>
              )}
            </div>

            {/* Metrics Display */}
            {analysisStarted && (
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((metric, i) => (
                  <div
                    key={i}
                    className={`rounded-lg p-4 text-center border-2 transition ${
                      metric.status
                        ? "bg-green-100 border-green-400"
                        : "bg-gray-100 border-gray-300"
                    }`}
                  >
                    <p className="text-3xl mb-2">{metric.icon}</p>
                    <p className={`font-bold ${metric.status ? "text-green-700" : "text-gray-600"}`}>
                      {metric.label}
                    </p>
                    <p className="text-sm mt-1">
                      {metric.status ? "✓ Detected" : "◊ Pending"}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Complete Action */}
            {analysisPhase === "complete" && (
              <div className="mt-6 flex gap-4">
                <button
                  onClick={startAnalysis}
                  className="flex-1 border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-3 rounded-xl font-bold transition"
                >
                  Restart Analysis
                </button>
                <button
                  onClick={completeAnalysis}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-xl font-bold transition shadow-lg"
                >
                  View Results
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
        @keyframes pulse {
          0%, 100% { height: 10px; }
          50% { height: 40px; }
        }
      `}</style>
    </div>
  );
}

export default StressAnalysis;
