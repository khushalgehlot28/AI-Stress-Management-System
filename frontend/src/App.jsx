import { Routes, Route } from "react-router-dom";

import Landing from "./pages/Mainhomepage";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import StressAnalysis from "./pages/StressAnalysis";
import Result from "./pages/Result";
import MonthlyReport from "./pages/MonthlyReport";
import AiChat from "./pages/AiChat";

function App() {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<Landing />} />

      {/* Auth Flow */}
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Dashboards */}
      <Route path="/patient-dashboard" element={<PatientDashboard />} />
      <Route path="/doctor-dashboard" element={<DoctorDashboard />} />

      {/* Features */}
      <Route path="/stress-analysis" element={<StressAnalysis />} />
      <Route path="/result" element={<Result />} />
      <Route path="/monthly-report" element={<MonthlyReport />} />
      <Route path="/ai-chat" element={<AiChat />} />
    </Routes>
  );
}

export default App;
