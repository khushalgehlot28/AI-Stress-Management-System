import { useState, useRef, useEffect } from "react";

function AiChat() {
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello 👋 I'm your AI wellness assistant. How are you feeling today?",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = () => {
    if (!input.trim()) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    const userMessage = {
      sender: "user",
      text: input,
      time: now
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Simulated AI response (replace with backend later)
    setTimeout(() => {
      const aiResponse = {
        sender: "ai",
        text: "I understand. Try taking a deep breath and relaxing your shoulders. You're doing great.",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })
      };

      setMessages((prev) => [...prev, aiResponse]);
      setLoading(false);
    }, 1200);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#1a1040] to-[#0d1b3e] p-6 flex flex-col relative overflow-hidden">
      {/* Animated Orbs */}
      <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl animate-pulse" />

      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-5 mb-6 flex justify-between items-center border border-white/10 relative z-10">
        <div>
          <h1 className="text-xl font-bold text-[#f0ecff]">
            Neuralcalm AI Assistant
          </h1>
          <p className="text-sm text-[#6b63a0]">
            Real-time mental wellness support
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-green-400 font-medium">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          Online
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-6 overflow-y-auto mb-4 border border-white/10 relative z-10">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-5 flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-5 py-3 rounded-2xl max-w-sm shadow-sm transition-all ${
                msg.sender === "user"
                  ? "bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white"
                  : "bg-white/10 text-[#c4b5fd] border border-white/10"
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs mt-2 opacity-70 text-right">
                {msg.time}
              </p>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white/10 border border-white/10 px-4 py-2 rounded-2xl flex gap-1">
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce delay-150"></span>
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Section */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-4 flex gap-3 items-center border border-white/10 relative z-10">

        <input
          type="text"
          placeholder="Share how you're feeling..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] text-sm"
        />

        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className={`px-6 py-3 rounded-xl font-medium transition duration-200 ${
            input.trim()
              ? "bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] hover:from-[#8b4aed] hover:to-[#48bff8] text-white active:scale-95"
              : "bg-white/10 text-[#6b63a0] cursor-not-allowed"
          }`}
        >
          Send
        </button>

      </div>
    </div>
  );
}

export default AiChat;
