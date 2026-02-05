import { useNavigate } from "react-router-dom";

function StressAnalysis() {
  const navigate = useNavigate();

  const startAnalysis = () => {
    // later → camera + voice processing
    navigate("/result");
  };

  return (
    <>
      <h2>Stress Analysis</h2>

      <p>Camera & Voice Input Placeholder</p>

      <button onClick={startAnalysis}>Start Analysis</button>
    </>
  );
}

export default StressAnalysis;
