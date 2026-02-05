import { useNavigate } from "react-router-dom";

function Result() {
  const navigate = useNavigate();

  return (
    <>
      <h2>Stress Result</h2>

      <p>Status: Medium / High / Low</p>

      <button onClick={() => navigate("/report")}>
        View Monthly Report
      </button>

      <button onClick={() => navigate("/chat")}>
        Talk to AI
      </button>
    </>
  );
}

export default Result;
