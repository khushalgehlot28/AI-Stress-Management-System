import { useNavigate } from "react-router-dom";
import faceImg from "../assets/face-scan.png.png";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* NAVBAR */}
      <nav className="border-b" style={{ borderColor: "var(--border-color)" }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold" style={{ color: "var(--brand-primary)" }}>
            AI Stress Management
          </h1>
          <div className="hidden md:flex gap-8 text-sm font-medium text-gray-700">
            <span className="hover:text-gray-900 cursor-pointer transition">Home</span>
            <span className="hover:text-gray-900 cursor-pointer transition">Features</span>
            <span className="hover:text-gray-900 cursor-pointer transition">About</span>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="flex-1 max-w-7xl mx-auto px-8 py-20 w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left Content */}
        <div className="space-y-8">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              AI-Powered Stress Detection
            </p>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              Monitor Your Stress In Real-Time
            </h1>
          </div>

          <p className="text-lg text-gray-600 leading-relaxed max-w-md">
            Using advanced AI facial analysis, we detect stress levels early and provide actionable insights for better mental health management.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => navigate("/Home")}
              className="py-3 px-8 rounded-lg font-semibold text-white transition"
              style={{
                background: "linear-gradient(90deg, #7c3aed, #ec4899)",
              }}
            >
              Start Analysis
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="py-3 px-8 rounded-lg font-semibold border"
              style={{
                borderColor: "var(--border-color)",
                color: "var(--brand-primary)",
              }}
            >
              Sign Up Free
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t" style={{ borderColor: "var(--border-color)" }}>
            <div>
              <p className="text-2xl font-bold text-gray-900">10K+</p>
              <p className="text-sm text-gray-500">Active Users</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">98%</p>
              <p className="text-sm text-gray-500">Accuracy</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">24/7</p>
              <p className="text-sm text-gray-500">Monitoring</p>
            </div>
          </div>
        </div>

        {/* Right - Image */}
        <div className="flex justify-center items-center">
          {faceImg && (
            <div className="relative w-72 h-72 lg:w-96 lg:h-96 rounded-lg overflow-hidden border" style={{ borderColor: "var(--border-color)" }}>
              <img src={faceImg} alt="Face Scan" className="w-full h-full object-cover" />
              <div
                className="absolute inset-0 animate-scan opacity-50"
                style={{
                  background: "linear-gradient(90deg, #7c3aed, transparent, #ec4899)",
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">Key Features</h2>
            <p className="text-gray-600 mt-2">Everything you need for stress management</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🧠",
                title: "AI Detection",
                desc: "Advanced machine learning analyzes facial expressions to detect stress patterns",
              },
              {
                icon: "📊",
                title: "Real-Time Insights",
                desc: "Get instant feedback and track trends about your mental health",
              },
              {
                icon: "🔐",
                title: "Privacy First",
                desc: "Your data is encrypted and secure. We never share with third parties",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-8 rounded-lg border bg-white"
                style={{
                  borderColor: "var(--border-color)",
                  boxShadow: "var(--surface-shadow)",
                }}
              >
                <p className="text-4xl mb-4">{feature.icon}</p>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20">
        <div
          className="max-w-4xl mx-auto px-8 py-16 rounded-lg text-center text-white"
          style={{
            background: "linear-gradient(90deg, #7c3aed, #ec4899)",
          }}
        >
          <h2 className="text-3xl font-bold mb-4">Ready to Take Control?</h2>
          <p className="text-lg mb-8 opacity-90">
            Start monitoring your stress levels with AI-powered analysis.
          </p>
          <button
            onClick={() => navigate("/signup")}
            className="bg-white text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Create Free Account →
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t bg-gray-50 py-8 px-8" style={{ borderColor: "var(--border-color)" }}>
        <div className="max-w-7xl mx-auto text-center text-gray-600 text-sm">
          <p>© 2026 AI Stress Management. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
