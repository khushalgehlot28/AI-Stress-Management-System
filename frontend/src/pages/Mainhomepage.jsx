import { useNavigate } from "react-router-dom";
import faceImg from "../assets/face-scan.png.png";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* NAVBAR */}
      <nav className="flex justify-between items-center py-6 px-8 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-purple-700">Neuralcalm</h1>
        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-700">
          <span className="hover:text-purple-600 cursor-pointer transition">Home</span>
          <span className="hover:text-purple-600 cursor-pointer transition">Features</span>
          <span className="hover:text-purple-600 cursor-pointer transition">About</span>
          <span className="hover:text-purple-600 cursor-pointer transition">Contact</span>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-8 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        
        {/* Left Content */}
        <div className="space-y-6">
          <div>
            <span className="inline-block bg-purple-200 text-purple-700 px-4 py-2 rounded-full text-xs font-semibold mb-4">
              🚀 AI-Powered Health Tech
            </span>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-4">
              Detect Stress <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">Before It Escalates</span>
            </h1>
          </div>

          <p className="text-xl text-gray-600 leading-relaxed">
            Advanced AI facial analysis to monitor stress levels in real-time. Early detection for better mental health management.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate("/Home")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl hover:shadow-lg transition font-semibold"
            >
              Start Analysis
            </button>
            <button
              onClick={() => navigate("/monthly-report")}
              className="border-2 border-purple-600 text-purple-700 px-8 py-4 rounded-xl hover:bg-purple-50 transition font-semibold"
            >
              View Reports
            </button>
          </div>

          <div className="flex gap-8 pt-4 text-sm">
            <div>
              <p className="font-bold text-gray-900">10K+</p>
              <p className="text-gray-600">Active Users</p>
            </div>
            <div>
              <p className="font-bold text-gray-900">98%</p>
              <p className="text-gray-600">Accuracy Rate</p>
            </div>
            <div>
              <p className="font-bold text-gray-900">24/7</p>
              <p className="text-gray-600">Monitoring</p>
            </div>
          </div>
        </div>

        {/* Right - AI Face Scan */}
        <div className="flex justify-center items-center relative">
          <div className="absolute w-96 h-96 rounded-full bg-purple-400/20 blur-3xl"></div>
          <div className="relative w-80 h-80 rounded-full overflow-hidden border-4 border-purple-400 shadow-2xl">
            <img
              src={faceImg}
              alt="Face Scan"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-0 left-0 w-full h-full animate-scan">
              <div className="h-1 bg-purple-500/80 shadow-lg"></div>
            </div>
          </div>
          <p className="absolute -bottom-12 text-sm text-purple-700 font-semibold">
            AI Real-time Analysis Active
          </p>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
          Why Choose Neuralcalm?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: "🧠",
              title: "AI Detection",
              desc: "Advanced machine learning detects stress patterns from facial expressions"
            },
            {
              icon: "📊",
              title: "Real-time Insights",
              desc: "Get instant feedback and trends about your mental health status"
            },
            {
              icon: "🔐",
              title: "Privacy First",
              desc: "Your data is encrypted and never shared with third parties"
            }
          ].map((feature, i) => (
            <div key={i} className="bg-white/70 backdrop-blur-xl rounded-2xl p-8 shadow-lg hover:shadow-xl transition">
              <p className="text-5xl mb-4">{feature.icon}</p>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="max-w-7xl mx-auto px-8 py-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl text-white text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to Take Control?</h2>
        <p className="text-lg mb-8 opacity-90">
          Start your journey to better mental health today with AI-powered stress detection.
        </p>
        <button
          onClick={() => navigate("/signup")}
          className="bg-white text-purple-600 px-10 py-3 rounded-xl font-bold hover:bg-gray-100 transition"
        >
          Create Free Account
        </button>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-300 py-8 px-8 text-center text-gray-600">
        <p>© 2026 Neuralcalm. All rights reserved. | Empowering Health Through AI</p>
      </footer>
    </div>
  );
}

export default Landing;
