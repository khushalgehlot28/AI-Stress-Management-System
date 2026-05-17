import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DoctorSignup() {
  const navigate = useNavigate();
  const { doctorSignup, error, clearError, loading } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    license: "",
    password: "",
    confirmPassword: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => { 
    setTimeout(() => setMounted(true), 60); 
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) clearError();
    if (validationError) setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setValidationError("Password must be at least 6 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await doctorSignup({
        name: formData.name,
        email: formData.email,
        license: formData.license,
        password: formData.password
      });
      // Navigation happens in doctorSignup callback
    } catch (err) {
      console.error("Doctor signup error:", err);
      setValidationError(err?.message || "Signup failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || loading;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#1a1040] to-[#0d1b3e] px-4 relative overflow-hidden">
      {/* Animated Orbs */}
      <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl animate-pulse" />
      
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/10 relative z-10">
        
        <h1 className="text-3xl font-bold text-[#f0ecff] mb-2 text-center">
          Doctor Registration
        </h1>

        <p className="text-[#a78bfa] mb-8 text-center">
          Create your medical professional account
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Full Name"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
            />
          </div>

          <div className="mb-4">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Professional Email"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
            />
          </div>

          <div className="mb-4">
            <input
              type="text"
              name="license"
              value={formData.license}
              onChange={handleChange}
              placeholder="Medical License Number"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
            />
          </div>

          <div className="mb-4">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
            />
          </div>

          <div className="mb-6">
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
            />
          </div>

          {(error || validationError) && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 text-red-300 text-sm">
              {error || validationError}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] hover:from-[#8b4aed] hover:to-[#48bff8] disabled:opacity-50 text-white py-3 rounded-xl font-bold transition mb-4"
          >
            {busy ? "Creating Account..." : "Create Account"}
          </button>
        </form>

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
