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
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-purple-200 p-6 flex flex-col">

      {/* Header */}
      <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-5 mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-purple-700">
            Neuralcalm AI Assistant
          </h1>
          <p className="text-sm text-gray-500">
            Real-time mental wellness support
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Online
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 overflow-y-auto mb-4">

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
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-800"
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
            <div className="bg-gray-200 px-4 py-2 rounded-2xl flex gap-1">
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></span>
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-4 flex gap-3 items-center">

        <input
          type="text"
          placeholder="Share how you're feeling..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
        />

        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className={`px-6 py-3 rounded-xl font-medium transition duration-200 ${
            input.trim()
              ? "bg-purple-600 hover:bg-purple-700 text-white active:scale-95"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Send
        </button>

      </div>
    </div>
  );
}

export default AiChat;
