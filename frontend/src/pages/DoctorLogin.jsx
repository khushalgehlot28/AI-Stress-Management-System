import { useNavigate } from "react-router-dom";

function DoctorLogin() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-200 via-indigo-100 to-purple-200 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl p-8 text-center">
        
        <h1 className="text-2xl font-bold text-indigo-700 mb-4">
          Doctor Login
        </h1>

        <p className="text-gray-600 mb-6">
          Secure access for medical professionals
        </p>

        <input
          type="email"
          placeholder="Doctor Email"
          className="w-full mb-4 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />

        <button
          onClick={() => navigate("/doctor-dashboard")}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium transition"
        >
          Login
        </button>

      </div>
    </div>
  );
}

export default DoctorLogin;
