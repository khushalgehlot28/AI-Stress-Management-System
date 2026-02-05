import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    // later → role-based routing
    navigate("/patient/dashboard");
  };

  return (
    <>
      <h2>Login</h2>

      <input placeholder="Email" />
      <input placeholder="Password" type="password" />

      <button onClick={handleLogin}>Login</button>
    </>
  );
}

export default Login;
