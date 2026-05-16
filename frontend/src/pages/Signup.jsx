import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParticleField from "../components/ParticleField";

function Signup() {
  const navigate = useNavigate();
  const { signup, error, clearError, loading } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [validationError, setValidationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError("");
    if (error) clearError();
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setValidationError("Name is required");
      return false;
    }
    if (!formData.email.trim()) {
      setValidationError("Email is required");
      return false;
    }
    if (!formData.email.includes("@")) {
      setValidationError("Please enter a valid email");
      return false;
    }
    if (!formData.password) {
      setValidationError("Password is required");
      return false;
    }
    if (formData.password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setValidationError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      await signup({ name: formData.name, email: formData.email, password: formData.password });
      navigate("/patient-dashboard", { replace: true });
    } catch (err) {
      console.error("Signup error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = validationError || error;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#1a1040] to-[#0d1b3e] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Animated Orbs */}
      <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl animate-pulse" />
      {/* Particle background */}
      <ParticleField count={18} />
      
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/10 relative z-10">
        <h1 className="text-3xl font-bold text-[#f0ecff] text-center mb-2">Create Account</h1>
        <p className="text-[#a78bfa] text-center mb-8">Start your AI-powered health journey</p>

        {displayError && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg text-sm">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-[#a78bfa] block mb-1">Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" disabled={isSubmitting || loading} className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] disabled:opacity-50" />
          </div>

          <div>
            <label className="text-sm text-[#a78bfa] block mb-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" disabled={isSubmitting || loading} className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] disabled:opacity-50" />
          </div>

          <div>
            <label className="text-sm text-[#a78bfa] block mb-1">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" disabled={isSubmitting || loading} className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] disabled:opacity-50" />
            <p className="text-xs text-[#6b63a0] mt-1">Minimum 8 characters with uppercase, lowercase, number, and special character</p>
          </div>

          <div className="mb-6">
            <label className="text-sm text-[#a78bfa] block mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" disabled={isSubmitting || loading} className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] disabled:opacity-50" />
          </div>

          <button type="submit" disabled={isSubmitting || loading} className="w-full bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] hover:from-[#8b4aed] hover:to-[#48bff8] disabled:opacity-60 text-white py-3 rounded-xl font-medium transition flex items-center justify-center gap-2">
            {isSubmitting || loading ? ( <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Creating Account...</> ) : ( "Create Account" )}
          </button>
        </form>

        <div className="text-center text-sm text-[#a78bfa] mt-4">
          Already have an account?{" "}
          <span onClick={() => !isSubmitting && navigate("/login")} className="text-[#c4b5fd] hover:underline cursor-pointer font-medium">
            Log In
          </span>
        </div>
      </div>
    </div>
  );
}

export default Signup;
