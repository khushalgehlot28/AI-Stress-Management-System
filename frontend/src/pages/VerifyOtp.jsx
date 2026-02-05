import { useNavigate } from "react-router-dom";

function VerifyOtp() {
  const navigate = useNavigate();

  const handleVerify = () => {
    // later → OTP verification logic
    navigate("/login");
  };

  return (
    <>
      <h2>Verify OTP</h2>

      <input maxLength="4" placeholder="Enter OTP" />

      <button onClick={handleVerify}>Verify</button>
    </>
  );
}

export default VerifyOtp;
