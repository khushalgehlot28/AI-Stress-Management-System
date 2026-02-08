import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Consultation() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { id: 1, sender: "doctor", name: "Dr. Robert Smith", text: "Hi John, how have you been feeling lately?", time: "10:30 AM" },
    { id: 2, sender: "patient", name: "John Doe", text: "Hello Doctor, I've been managing better with the meditation exercises you suggested.", time: "10:35 AM" },
    { id: 3, sender: "doctor", name: "Dr. Robert Smith", text: "That's great to hear! Your stress levels have improved by 15%. Keep it up!", time: "10:40 AM" },
    { id: 4, sender: "patient", name: "John Doe", text: "Thank you! I also noticed better sleep quality.", time: "10:42 AM" }
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [userType] = useState("doctor"); // Can be "doctor" or "patient"

  const currentUser = userType === "doctor" 
    ? { name: "Dr. Robert Smith", role: "Doctor" }
    : { name: "John Doe", role: "Patient" };

  const otherUser = userType === "doctor"
    ? { name: "John Doe", role: "Patient" }
    : { name: "Dr. Robert Smith", role: "Doctor" };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: messages.length + 1,
        sender: userType,
        name: currentUser.name,
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages([...messages, message]);
      setNewMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200 flex flex-col">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                💬 Live Consultation
              </h1>
              <p className="text-purple-100">
                {currentUser.role}: {currentUser.name} with {otherUser.role}: {otherUser.name}
              </p>
            </div>
            <button
              onClick={() => navigate(userType === "doctor" ? "/doctor-dashboard" : "/patient-dashboard")}
              className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Main Consultation Area */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-8 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col">
          
          {/* Messages Container */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg flex-1 p-6 overflow-y-auto mb-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === userType ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-3 ${
                    msg.sender === userType
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      : "bg-gray-200 text-gray-900"
                  }`}
                >
                  {msg.sender !== userType && (
                    <p className="text-xs font-bold mb-1 opacity-75">{msg.name}</p>
                  )}
                  <p className="text-sm">{msg.text}</p>
                  <p className={`text-xs mt-1 ${
                    msg.sender === userType ? "text-purple-100" : "text-gray-600"
                  }`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-4">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <button
                onClick={handleSendMessage}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-xl font-bold transition"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Patient Info & Recommendations */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* Patient Info Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-4">
            <h3 className="font-bold text-gray-900 mb-4">👤 Patient Info</h3>
            
            <div className="space-y-3">
              <div className="bg-purple-100 rounded-lg p-3 border border-purple-300">
                <p className="text-gray-600 text-xs">Name</p>
                <p className="font-bold text-gray-900">John Doe</p>
              </div>

              <div className="bg-purple-100 rounded-lg p-3 border border-purple-300">
                <p className="text-gray-600 text-xs">Stress Level</p>
                <p className="font-bold text-purple-600">28%</p>
              </div>

              <div className="bg-purple-100 rounded-lg p-3 border border-purple-300">
                <p className="text-gray-600 text-xs">Heart Rate</p>
                <p className="font-bold text-purple-600">72 bpm</p>
              </div>

              <div className="bg-purple-100 rounded-lg p-3 border border-purple-300">
                <p className="text-gray-600 text-xs">Status</p>
                <p className="font-bold text-green-600">Improving</p>
              </div>
            </div>
          </div>

          {/* Recommendations Card */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-4">
            <h3 className="font-bold text-gray-900 mb-4">💡 Recommendations</h3>
            
            <div className="space-y-2">
              <button 
                onClick={() => handleSendMessage()} 
                className="w-full text-left bg-purple-100 hover:bg-purple-200 rounded-lg p-3 border border-purple-300 transition text-sm font-medium text-gray-900"
              >
                🧘 Increase Meditation
              </button>

              <button 
                onClick={() => setNewMessage("I'll start with more daily exercise.")}
                className="w-full text-left bg-purple-100 hover:bg-purple-200 rounded-lg p-3 border border-purple-300 transition text-sm font-medium text-gray-900"
              >
                🚴 Daily Exercise
              </button>

              <button 
                onClick={() => setNewMessage("I need to improve my sleep schedule.")}
                className="w-full text-left bg-purple-100 hover:bg-purple-200 rounded-lg p-3 border border-purple-300 transition text-sm font-medium text-gray-900"
              >
                😴 Improve Sleep
              </button>

              <button 
                onClick={() => setNewMessage("I'll follow a balanced diet plan.")}
                className="w-full text-left bg-purple-100 hover:bg-purple-200 rounded-lg p-3 border border-purple-300 transition text-sm font-medium text-gray-900"
              >
                🍎 Balanced Diet
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-4">
            <h3 className="font-bold text-gray-900 mb-3">⚡ Actions</h3>
            
            <button 
              onClick={() => navigate("/monthly-report")}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-2 rounded-lg font-bold text-sm transition mb-2"
            >
              📋 View Report
            </button>

            <button 
              onClick={() => alert("Scheduling a call will redirect to calendar integration")}
              className="w-full border-2 border-purple-600 text-purple-700 hover:bg-purple-50 py-2 rounded-lg font-bold text-sm transition"
            >
              📞 Schedule Call
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Consultation;
