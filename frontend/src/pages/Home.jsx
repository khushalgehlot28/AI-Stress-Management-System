import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <h1>AI-Based Stress Management System</h1>
      <p>Early detection. Calm guidance. Smarter care.</p>

      <button onClick={() => navigate("/login")}>Login</button>
      <button onClick={() => navigate("/signup")}>Sign Up</button>
    </>
  );
}

export default Home;
