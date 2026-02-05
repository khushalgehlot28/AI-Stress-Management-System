import { useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();

  const handleSignup = () => {
    // later → send signup data + email
    navigate("/verify-otp");
  };

  return (
    <>
      <h2>Sign Up</h2>

      <input placeholder="Name" />
      <input placeholder="Email" />
      <input placeholder="Password" />
      <input placeholder="Confirm Password" />

      <button onClick={handleSignup}>Send OTP</button>
    </>
  );
}

export default Signup;
