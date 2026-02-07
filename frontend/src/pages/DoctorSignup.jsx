import { useNavigate } from "react-router-dom";

function DoctorSignup() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-200 via-teal-100 to-blue-200 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl p-8 text-center">
        
        <h1 className="text-2xl font-bold text-green-700 mb-4">
          Doctor Registration
        </h1>

        <p className="text-gray-600 mb-6">
          Create a verified doctor account
        </p>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full mb-4 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <button
          onClick={() => navigate("/doctor-login")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition"
        >
          Register
        </button>

      </div>
    </div>
  );
}

export default DoctorSignup;
