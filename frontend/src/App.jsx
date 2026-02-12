import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";

import Landing from "./pages/Mainhomepage";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOtp from "./pages/VerifyOtp";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorSignup from "./pages/DoctorSignup";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import Consultation from "./pages/Consultation";
import StressAnalysis from "./pages/StressAnalysis";
import Result from "./pages/Result";
import MonthlyReport from "./pages/MonthlyReport";
import AiChat from "./pages/AiChat";

function App() {
  return (
    <Routes>
      {/* Landing Page (no layout) */}
      <Route path="/" element={<Landing />} />

      {/* Auth Flow (no layout) */}
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/doctor-login" element={<DoctorLogin />} />
      <Route path="/doctor-signup" element={<DoctorSignup />} />

      {/* Dashboard routes with layout */}
      <Route
        path="/patient-dashboard"
        element={
          <Layout>
            <PatientDashboard />
          </Layout>
        }
      />
      <Route
        path="/doctor-dashboard"
        element={
          <Layout>
            <DoctorDashboard />
          </Layout>
        }
      />
      <Route
        path="/consultation"
        element={
          <Layout>
            <Consultation />
          </Layout>
        }
      />
      <Route
        path="/stress-analysis"
        element={
          <Layout>
            <StressAnalysis />
          </Layout>
        }
      />
      <Route
        path="/result"
        element={
          <Layout>
            <Result />
          </Layout>
        }
      />
      <Route
        path="/monthly-report"
        element={
          <Layout>
            <MonthlyReport />
          </Layout>
        }
      />
      <Route
        path="/ai-chat"
        element={
          <Layout>
            <AiChat />
          </Layout>
        }
      />
    </Routes>
  );
}

export default App;
