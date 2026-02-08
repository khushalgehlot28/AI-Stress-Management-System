import { useNavigate } from "react-router-dom";

function DoctorLogin() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center">
        
        <h1 className="text-3xl font-bold text-purple-700 mb-2">
          Doctor Login
        </h1>

        <p className="text-gray-600 mb-8">
          Secure access for medical professionals
        </p>

        <div className="mb-4">
          <input
            type="email"
            placeholder="Doctor Email"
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
          onClick={() => navigate("/doctor-dashboard")}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-xl font-bold transition mb-4"
        >
          Login
        </button>

        <div className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/doctor-signup")}
            className="text-purple-600 hover:underline cursor-pointer"
          >
            Register Here
          </span>
        </div>

      </div>
    </div>
  );
}

export default DoctorLogin;
