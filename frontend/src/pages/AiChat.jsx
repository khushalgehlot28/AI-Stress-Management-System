import { useNavigate } from "react-router-dom";

function AiChat() {
  const navigate = useNavigate();

  return (
    <>
      <h2>AI Chat Assistant</h2>

      <p>Chat with AI (logic placeholder)</p>

      <button onClick={() => navigate("/doctor/dashboard")}>
        Consult Doctor
      </button>
    </>
  );
}

export default AiChat;
