import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header
      className="w-full bg-white border-b px-8 py-4 flex items-center justify-between"
      style={{
        borderColor: "var(--border-color)",
        boxShadow: "var(--surface-shadow)",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
          style={{
            background: "linear-gradient(90deg, var(--brand-primary-600), var(--brand-accent))",
          }}
        >
          AI
        </div>
        <h1 className="text-xl font-bold" style={{ color: "var(--brand-primary)" }}>
          Stress Management
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-sm text-gray-600">
          Welcome, <span className="font-semibold text-gray-900">{user?.name || "User"}</span>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm font-medium px-4 py-2 rounded-lg border"
          style={{
            borderColor: "var(--border-color)",
            color: "var(--brand-primary)",
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
