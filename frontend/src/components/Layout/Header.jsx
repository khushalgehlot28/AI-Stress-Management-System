import React, { useState } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  MessageCircle,
  Bot,
  Zap,
  Menu,
  X,
} from "lucide-react";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: "/patient-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/monthly-report", label: "Report", icon: BarChart3 },
    { to: "/stress-analysis", label: "Analysis", icon: Activity },
    { to: "/realtime-analysis", label: "Real-Time", icon: Zap },
    { to: "/consultation", label: "Consultation", icon: MessageCircle },
    { to: "/ai-chat", label: "AI Chat", icon: Bot },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header
      className="w-full bg-white border-b sticky top-0 z-50"
      style={{
        borderColor: "var(--border-color)",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              }}
            >
              NC
            </div>
            <h1 className="text-lg font-bold hidden sm:block" style={{ color: "var(--brand-primary)" }}>
              Neuralcalm
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-purple-100 text-purple-700"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-gray-900">{user?.name || "User"}</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm font-medium px-4 py-2 rounded-lg border transition-colors hover:bg-red-50"
                style={{
                  borderColor: "var(--border-color)",
                  color: "var(--brand-primary)",
                }}
              >
                Logout
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="lg:hidden mt-4 pb-4 border-t pt-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-purple-100 text-purple-700"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <div className="pt-4 border-t mt-4 flex flex-col gap-2">
                <div className="text-sm text-gray-600 px-4 py-2">
                  <span className="font-semibold text-gray-900">{user?.name || "User"}</span>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-sm font-medium px-4 py-2 rounded-lg border text-left transition-colors hover:bg-red-50"
                  style={{
                    borderColor: "var(--border-color)",
                    color: "var(--brand-primary)",
                  }}
                >
                  Logout
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
