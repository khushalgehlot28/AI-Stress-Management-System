import { useState } from "react";
import { useNavigate } from "react-router-dom";

function PatientDashboard() {
  const navigate = useNavigate();
  const [expandedCard, setExpandedCard] = useState(null);

  // Dummy data (later replace with API)
  const patient = {
    name: "John Doe",
    age: 32,
    email: "john.doe@example.com",
    memberSince: "Jan 2025",
    stressLevel: 28,
    heartRate: 72,
    sleepQuality: 85,
    bloodPressure: "120/80",
    lastTest: "07 Feb 2026",
    testsTaken: 12,
    improvement: "+15%"
  };

  const weeklyData = [
    { day: "Mon", stress: 35, hr: 78 },
    { day: "Tue", stress: 32, hr: 75 },
    { day: "Wed", stress: 28, hr: 72 },
    { day: "Thu", stress: 25, hr: 70 },
    { day: "Fri", stress: 22, hr: 68 },
    { day: "Sat", stress: 20, hr: 66 },
    { day: "Sun", stress: 28, hr: 72 }
  ];

  const recommendations = [
    { icon: "🧘", title: "Meditation", desc: "15 min daily session" },
    { icon: "🚴", title: "Exercise", desc: "30 min moderate activity" },
    { icon: "😴", title: "Sleep", desc: "7-9 hours per night" },
    { icon: "🍎", title: "Nutrition", desc: "Balanced diet intake" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                Neuralcalm Dashboard
              </h1>
              <p className="text-purple-100">Your AI-Powered Mental Health Companion</p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-12">

        {/* Welcome Section */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg p-8 mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {patient.name}! 👋</h2>
              <p className="text-gray-600 text-lg">Here's your health snapshot for today</p>
              <div className="flex gap-6 mt-4 text-sm text-gray-700">
                <span>📧 {patient.email}</span>
                <span>📅 Member since {patient.memberSince}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-purple-600">{patient.improvement}</p>
              <p className="text-gray-600">Overall Improvement</p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          
          {/* Stress Level Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm">Stress Level</p>
                <h3 className="text-4xl font-bold text-purple-600">{patient.stressLevel}%</h3>
              </div>
              <span className="text-3xl">😌</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-full h-2" style={{width: `${patient.stressLevel}%`}}></div>
            </div>
            <p className="text-sm text-gray-600 mt-3">Moderate - Keep improving!</p>
          </div>

          {/* Heart Rate Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm">Heart Rate</p>
                <h3 className="text-4xl font-bold text-purple-600">{patient.heartRate}</h3>
              </div>
              <span className="text-3xl animate-pulse">❤️</span>
            </div>
            <p className="text-sm text-gray-600">bpm - Normal range</p>
            <p className="text-xs text-gray-500 mt-3">📊 Avg: 71 bpm</p>
          </div>

          {/* Sleep Quality Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm">Sleep Quality</p>
                <h3 className="text-4xl font-bold text-purple-600">{patient.sleepQuality}%</h3>
              </div>
              <span className="text-3xl">😴</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-full h-2" style={{width: `${patient.sleepQuality}%`}}></div>
            </div>
            <p className="text-sm text-gray-600 mt-3">Excellent - 7.5 hours</p>
          </div>

          {/* Blood Pressure Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm">Blood Pressure</p>
                <h3 className="text-3xl font-bold text-purple-600">{patient.bloodPressure}</h3>
              </div>
              <span className="text-3xl">💪</span>
            </div>
            <p className="text-sm text-gray-600">mmHg - Optimal</p>
            <p className="text-xs text-gray-500 mt-3">📈 Stable</p>
          </div>
        </div>

        {/* Weekly Trend Chart */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Weekly Stress Trend</h3>
          <div className="flex items-end justify-between h-64 gap-4">
            {weeklyData.map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="relative w-full flex items-end justify-center">
                  <div className="w-12 bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition hover:from-purple-700 hover:to-purple-500 cursor-pointer"
                    style={{height: `${(data.stress / 40) * 100}%`}}></div>
                </div>
                <span className="text-gray-800 text-sm font-medium">{data.day}</span>
                <span className="text-purple-600 text-xs">{data.stress}%</span>
              </div>
            ))}
          </div>
          <p className="text-gray-600 text-sm mt-4">📉 You're trending downward - Great progress!</p>
        </div>

        {/* Health Recommendations */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">💡 Recommended Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendations.map((rec, i) => (
              <div key={i} className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
                <p className="text-4xl mb-3">{rec.icon}</p>
                <h4 className="font-bold text-gray-900 text-lg mb-1">{rec.title}</h4>
                <p className="text-sm text-gray-600">{rec.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Statistics Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 lg:col-span-1">
            <h4 className="text-gray-900 text-lg font-bold mb-4">📊 Your Stats</h4>
            <div className="space-y-4">
              <div>
                <p className="text-gray-600 text-sm">Total Tests Taken</p>
                <p className="text-3xl font-bold text-purple-600">{patient.testsTaken}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Last Analysis</p>
                <p className="text-xl font-bold text-gray-900">{patient.lastTest}</p>
              </div>
              <div className="pt-2 border-t border-gray-300">
                <p className="text-gray-600 text-xs">Consistency is key to your success 🎯</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <button
              onClick={() => navigate("/stress-analysis")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-6 px-6 rounded-2xl text-lg font-bold transition shadow-lg flex items-center justify-center gap-3"
            >
              <span>🔍</span> Start New Analysis
            </button>

            <button
              onClick={() => navigate("/result")}
              className="border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-6 px-6 rounded-2xl text-lg font-bold transition flex items-center justify-center gap-3"
            >
              <span>📈</span> View Results
            </button>

            <button
              onClick={() => navigate("/consultation")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-6 px-6 rounded-2xl text-lg font-bold transition shadow-lg flex items-center justify-center gap-3"
            >
              <span>💬</span> Consult Doctor
            </button>

            <button
              onClick={() => navigate("/monthly-report")}
              className="border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-6 px-6 rounded-2xl text-lg font-bold transition flex items-center justify-center gap-3"
            >
              <span>📋</span> Monthly Report
            </button>

          </div>
        </div>

        {/* Footer Message */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 text-center">
          <p className="text-gray-900 text-lg">✨ Your mental health is our priority. Keep up the great work!</p>
          <p className="text-gray-600 text-sm mt-2">Next recommended check-in: 09 Feb 2026</p>
        </div>

      </div>
    </div>
  );
}

export default PatientDashboard;
