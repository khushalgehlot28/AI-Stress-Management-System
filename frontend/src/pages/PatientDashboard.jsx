import { useNavigate } from "react-router-dom";

function PatientDashboard() {
  const navigate = useNavigate();

  return (
    <>
      <h2>Patient Dashboard</h2>

      <button onClick={() => navigate("/analysis")}>
        Start Stress Analysis
      </button>

      <button onClick={() => navigate("/report")}>
        Monthly Report
      </button>

      <button onClick={() => navigate("/chat")}>
        AI Chat
      </button>
    </>
  );
}

export default PatientDashboard;
