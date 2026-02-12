import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function VerifyOtp() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(30);

  const inputsRef = useRef([]);

  // Countdown for resend
  useEffect(() => {
    if (timer === 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handleVerify = () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 4) {
      setError("Please enter complete 4-digit OTP");
      return;
    }

    setError("");

    // Later: real verification logic
    navigate("/login");
  };

  const handleResend = () => {
    setTimer(30);
    // Later: resend API call
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-100 to-purple-300 flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-10 fade-in">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">
          Verify OTP
        </h1>

        <p className="text-gray-600 text-center mb-8">
          Enter the 4-digit code sent to your email
        </p>

        {/* OTP Boxes */}
        <div className="flex justify-center gap-4 mb-6">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-14 h-14 text-center text-2xl font-mono rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-red-500 text-sm text-center mb-4">
            {error}
          </p>
        )}

        {/* Verify Button */}
        <button
          onClick={handleVerify}
          disabled={otp.includes("")}
          className={`w-full py-3 rounded-xl font-medium transition mb-4 ${
            otp.includes("")
              ? "bg-gray-400 cursor-not-allowed text-white"
              : "bg-purple-600 hover:bg-purple-700 text-white active:scale-95"
          }`}
        >
          Verify
        </button>

        {/* Resend */}
        <div className="text-center text-sm text-gray-600">
          Didn’t receive the code?{" "}
          {timer > 0 ? (
            <span className="text-gray-500">
              Resend in {timer}s
            </span>
          ) : (
            <span
              onClick={handleResend}
              className="text-purple-600 hover:underline cursor-pointer"
            >
              Resend OTP
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

export default VerifyOtp;
