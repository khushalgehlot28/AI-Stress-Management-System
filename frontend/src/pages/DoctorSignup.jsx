import { useNavigate } from "react-router-dom";

function DoctorSignup() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center">
        
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          Doctor Registration
        </h1>

        <p className="text-gray-600 mb-8">
          Create a verified doctor account
        </p>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Full Name"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        <div className="mb-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Medical License Number"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        <div className="mb-6">
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        <button
          onClick={() => navigate("/doctor-login")}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-xl font-bold transition mb-4"
        >
          Register
        </button>

        <div className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/doctor-login")}
            className="text-purple-600 hover:underline cursor-pointer"
          >
            Login Here
          </span>
        </div>

      </div>
    </div>
  );
}

export default DoctorSignup;
