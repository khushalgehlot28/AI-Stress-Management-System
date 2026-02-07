import { useState } from "react";
import { useNavigate } from "react-router-dom";
import faceImg from "../assets/face-scan.png.png";

function Home() {
  const navigate = useNavigate();
  const [isDoctor, setIsDoctor] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 flex items-center justify-center px-6">
      
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-14 items-center">

        {/* LEFT – Glass Card */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center">
          
          <h2 className="text-purple-700 font-semibold text-xl mb-6">
            Neuralcalm
          </h2>

          {/* Toggle */}
          <div className="flex items-center justify-center mb-8 gap-4">
            <span className={`text-sm font-medium ${!isDoctor ? "text-purple-700" : "text-gray-500"}`}>
              Patient
            </span>

            <button
              onClick={() => setIsDoctor(!isDoctor)}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                isDoctor ? "bg-green-500" : "bg-purple-500"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                  isDoctor ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>

            <span className={`text-sm font-medium ${isDoctor ? "text-green-700" : "text-gray-500"}`}>
              Doctor
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-800 mb-3">
            {isDoctor ? "Doctor Portal" : "Join Your Health Journey"}
          </h1>

          <p className="text-gray-600 mb-8">
            {isDoctor
              ? "Manage patients and deliver AI-assisted care."
              : "AI-powered face analysis for early stress detection."}
          </p>

          <div className="flex flex-col gap-4">
            <button
              onClick={() => navigate(isDoctor ? "/doctor-login" : "/login")}
              className="bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium transition"
            >
              {isDoctor ? "Doctor Log In" : "Log In"}
            </button>

            <button
              onClick={() => navigate(isDoctor ? "/doctor-signup" : "/signup")}
              className="border border-purple-400 text-purple-700 py-3 rounded-xl font-medium hover:bg-purple-50 transition"
            >
              {isDoctor ? "Register as Doctor" : "Create Account"}
            </button>
          </div>
        </div>

        {/* RIGHT – FACE SCAN UI */}
        <div className="hidden md:flex justify-center items-center relative">

          {/* Glow */}
          <div className="absolute w-96 h-96 rounded-full bg-purple-400/30 blur-3xl"></div>

          {/* Scan Circle */}
          <div className="relative w-72 h-72 rounded-full overflow-hidden border-4 border-purple-400 shadow-2xl">

            {/* Face */}
            <img
              src={faceImg}
              alt="Face Scan"
              className="w-full h-full object-cover"
            />

            {/* Scan Line */}
            <div className="absolute top-0 left-0 w-full h-full animate-scan">
              <div className="h-1 bg-purple-500/80 shadow-lg"></div>
            </div>

          </div>

          {/* Label */}
          <p className="absolute -bottom-10 text-sm text-purple-700 font-medium">
            AI Face Analysis Active
          </p>

        </div>

      </div>
    </div>
  );
}

export default Home;
