import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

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
import RealTimeAnalysis from "./pages/RealTimeAnalysis";

function App() {
  return (
    <Routes>
      {/* Public Routes (no auth required) */}
      <Route path="/" element={<Landing />} />
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/doctor-login" element={<DoctorLogin />} />
      <Route path="/doctor-signup" element={<DoctorSignup />} />

      {/* Protected Routes (auth required) */}
      <Route
        path="/patient-dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <PatientDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor-dashboard"
        element={
          <ProtectedRoute>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/consultation"
        element={
          <ProtectedRoute>
            <Layout>
              <Consultation />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/stress-analysis"
        element={
          <ProtectedRoute>
            <Layout>
              <StressAnalysis />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/result"
        element={
          <ProtectedRoute>
            <Layout>
              <Result />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/monthly-report"
        element={
          <ProtectedRoute>
            <Layout>
              <MonthlyReport />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-chat"
        element={
          <ProtectedRoute>
            <Layout>
              <AiChat />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/realtime-analysis"
        element={
          <ProtectedRoute>
            <Layout>
              <RealTimeAnalysis />
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
