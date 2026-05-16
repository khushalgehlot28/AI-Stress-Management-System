import { useNavigate } from "react-router-dom";

function DoctorSignup() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#1a1040] to-[#0d1b3e] px-4 relative overflow-hidden">
      {/* Animated Orbs */}
      <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl animate-pulse" />
      
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center border border-white/10 relative z-10">
        
        <h1 className="text-3xl font-bold text-[#f0ecff] mb-2">
          Doctor Registration
        </h1>

        <p className="text-[#a78bfa] mb-8">
          Create a verified doctor account
        </p>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Full Name"
            className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          />
        </div>

        <div className="mb-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          />
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Medical License Number"
            className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          />
        </div>

        <div className="mb-6">
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          />
        </div>

        <button
          onClick={() => navigate("/doctor-login")}
          className="w-full bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] hover:from-[#8b4aed] hover:to-[#48bff8] text-white py-3 rounded-xl font-bold transition mb-4"
        >
          Register
        </button>

        <div className="text-center text-sm text-[#a78bfa]">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/doctor-login")}
            className="text-[#c4b5fd] hover:underline cursor-pointer"
          >
            Login Here
          </span>
        </div>

      </div>
    </div>
  );
}

export default DoctorSignup;
