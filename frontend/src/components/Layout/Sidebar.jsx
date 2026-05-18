import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  MessageCircle,
  Bot,
  Zap,
} from "lucide-react";

export default function Sidebar() {
  const navItems = [
    { to: "/patient-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/monthly-report", label: "Monthly Report", icon: BarChart3 },
    { to: "/stress-analysis", label: "Stress Analysis", icon: Activity },
    { to: "/realtime-analysis", label: "Real-Time Analysis", icon: Zap },
    { to: "/consultation", label: "Consultation", icon: MessageCircle },
    { to: "/ai-chat", label: "AI Assistant", icon: Bot },
  ];

  return (
    <aside className="w-64 bg-[#0f172a] text-gray-400 flex flex-col p-6">

      {/* Logo */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-white tracking-wide">
          Neuralcalm
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Mental Wellness System
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2 text-sm">

        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-purple-600 text-white shadow-md"
                    : "hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}

      </nav>

      {/* Bottom Section */}
      <div className="mt-auto pt-10 text-xs text-gray-500">
        © 2026 Neuralcalm
      </div>

    </aside>
  );
}
