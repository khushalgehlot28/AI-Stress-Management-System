import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOtp from "./pages/VerifyOtp";

import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import StressAnalysis from "./pages/StressAnalysis";
import Result from "./pages/Result";
import MonthlyReport from "./pages/MonthlyReport";
import AiChat from "./pages/AiChat";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      <Route path="/patient/dashboard" element={<PatientDashboard />} />
      <Route path="/doctor/dashboard" element={<DoctorDashboard />} />

      <Route path="/analysis" element={<StressAnalysis />} />
      <Route path="/result" element={<Result />} />
      <Route path="/report" element={<MonthlyReport />} />
      <Route path="/chat" element={<AiChat />} />
    </Routes>
  );
}

export default App;
