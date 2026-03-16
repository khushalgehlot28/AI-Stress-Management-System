import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  memo
} from "react";
import { FixedSizeList as List } from "react-window";
import { useAuth } from "../context/AuthContext";
import { chat } from "../services/api";

function AiChat() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: `Hello ${user?.name || "there"} 👋 I'm your AI wellness assistant. How are you feeling today?`,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      }),
      suggestions: []
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [error, setError] = useState(null);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || loading) return;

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
    setError(null);

    try {
      const response = await chat.sendMessage({
        message: input,
        conversation_id: conversationId
      });

      const aiMessage = {
        sender: "ai",
        text: response.response,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        }),
        suggestions: response.suggestions || []
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (response.conversation_id && !conversationId) {
        setConversationId(response.conversation_id);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to send message");

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "⚠️ I'm having trouble connecting right now. Please try again.",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          }),
          suggestions: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, conversationId]);

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        sender: "ai",
        text: `Hello ${user?.name || "there"} 👋 How are you feeling today?`,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        }),
        suggestions: []
      }
    ]);
    setConversationId(null);
  };

  const MessageRow = memo(({ index, style, data }) => {
    const msg = data.messages[index];

    if (!msg) {
      return (
        <div style={style} className="flex justify-start mb-6">
          <div className="px-4 py-3 bg-white rounded-xl shadow text-gray-500 text-sm">
            AI is typing...
          </div>
        </div>
      );
    }

    return (
      <div
        style={style}
        className={`flex mb-6 ${
          msg.sender === "user" ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`px-5 py-4 rounded-2xl max-w-lg shadow-sm ${
            msg.sender === "user"
              ? "bg-purple-600 text-white"
              : "bg-white border border-gray-200 text-gray-800"
          }`}
        >
          <p className="text-sm">{msg.text}</p>

          <p className="text-xs mt-2 opacity-70 text-right">{msg.time}</p>

          {msg.sender === "ai" && msg.suggestions?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-2">Suggestions:</p>

              <div className="flex flex-wrap gap-2">
                {msg.suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => data.handleSuggestionClick(s)}
                    className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-lg"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  });

  const listData = useMemo(
    () => ({
      messages,
      handleSuggestionClick
    }),
    [messages]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-purple-200 p-6 flex flex-col">

      {/* Header */}
      <div className="bg-white rounded-2xl shadow p-4 flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg">AI Wellness Assistant</h2>

        <button
          onClick={clearChat}
          className="text-sm bg-red-500 text-white px-3 py-1 rounded-lg"
        >
          Clear Chat
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-3 bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Chat List */}
      <div className="flex-1 bg-white rounded-2xl shadow p-4 mb-4">
        <List
          height={500}
          itemCount={loading ? messages.length + 1 : messages.length}
          itemSize={120}
          itemData={listData}
          width="100%"
        >
          {MessageRow}
        </List>

        <div ref={chatEndRef}></div>
      </div>

      {/* Input */}
      <div className="bg-white rounded-2xl shadow p-4 flex gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1 resize-none border rounded-lg p-2 outline-none"
        />

        <button
          onClick={handleSend}
          disabled={loading}
          className="bg-purple-600 text-white px-5 py-2 rounded-xl"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default AiChat;