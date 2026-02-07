import { useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 flex items-center justify-center px-6">
      
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">
          Create Account
        </h1>

        <p className="text-gray-600 text-center mb-8">
          Start your AI-powered health journey
        </p>

        {/* Full Name */}
        <div className="mb-4">
          <label className="text-sm text-gray-600 block mb-1">
            Full Name
          </label>
          <input
            type="text"
            placeholder="Your name"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="text-sm text-gray-600 block mb-1">
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="text-sm text-gray-600 block mb-1">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        {/* Create Account */}
        <button
          onClick={() => navigate("/verify-otp")}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium transition mb-4"
        >
          Create Account
        </button>

        {/* Footer */}
        <div className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-purple-600 hover:underline cursor-pointer"
          >
            Log In
          </span>
        </div>

      </div>
    </div>
  );
}

export default Signup;
