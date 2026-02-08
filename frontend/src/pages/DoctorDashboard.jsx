import { useState } from "react";
import { useNavigate } from "react-router-dom";

function DoctorDashboard() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Dummy patient data
  const patients = [
    { id: 1, name: "John Doe", stressLevel: 28, condition: "Moderate", lastVisit: "07 Feb 2026", status: "Stable" },
    { id: 2, name: "Jane Smith", stressLevel: 65, condition: "High", lastVisit: "06 Feb 2026", status: "At Risk" },
    { id: 3, name: "Mike Johnson", stressLevel: 15, condition: "Low", lastVisit: "05 Feb 2026", status: "Good" },
    { id: 4, name: "Sarah Williams", stressLevel: 45, condition: "Moderate", lastVisit: "04 Feb 2026", status: "Monitor" },
    { id: 5, name: "David Brown", stressLevel: 72, condition: "Critical", lastVisit: "08 Feb 2026", status: "Critical" }
  ];

  const doctor = {
    name: "Dr. Robert Smith",
    specialty: "Stress Management & Mental Health",
    patients: patients.length,
    totalAssessments: 48,
    criticalCases: patients.filter(p => p.stressLevel > 70).length
  };

  const statistics = [
    { label: "Total Patients", value: doctor.patients, icon: "👥" },
    { label: "Assessments Done", value: doctor.totalAssessments, icon: "📋" },
    { label: "Critical Cases", value: doctor.criticalCases, icon: "🚨" },
    { label: "Month Reports", value: "12", icon: "📊" }
  ];

  const getStatusColor = (level) => {
    if (level < 30) return "bg-green-100 text-green-700 border-green-300";
    if (level < 60) return "bg-yellow-100 text-yellow-700 border-yellow-300";
    return "bg-red-100 text-red-700 border-red-300";
  };

  const getStatusBg = (level) => {
    if (level < 30) return "from-green-100 to-green-50";
    if (level < 60) return "from-yellow-100 to-yellow-50";
    return "from-red-100 to-red-50";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-purple-200">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                Doctor Portal
              </h1>
              <p className="text-purple-100">Patient Management & Health Analytics</p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="bg-white text-purple-600 hover:bg-gray-100 px-6 py-2 rounded-lg font-bold transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-12">

        {/* Welcome Section */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg p-8 mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome, {doctor.name}! 👋</h2>
              <p className="text-gray-600 text-lg">{doctor.specialty}</p>
            </div>
            <button
              onClick={() => navigate("/monthly-report")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-2 rounded-lg font-bold transition"
            >
              📊 Generate Report
            </button>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statistics.map((stat, i) => (
            <div key={i} className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm">{stat.label}</p>
                  <h3 className="text-4xl font-bold text-purple-600 mt-2">{stat.value}</h3>
                </div>
                <span className="text-3xl">{stat.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Patients List & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Patients List */}
          <div className="lg:col-span-2">
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4">
                <h3 className="text-xl font-bold text-white">👥 Patient List</h3>
              </div>
              
              <div className="overflow-y-auto max-h-96">
                {patients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className={`border-b border-gray-200 p-4 cursor-pointer transition hover:bg-purple-50 ${
                      selectedPatient?.id === patient.id ? "bg-purple-100" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{patient.name}</h4>
                        <div className="flex gap-3 mt-2 text-sm">
                          <span className="text-gray-600">📅 {patient.lastVisit}</span>
                          <span className={`px-3 py-1 rounded-full border font-medium ${getStatusColor(patient.stressLevel)}`}>
                            {patient.condition}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-600">{patient.stressLevel}%</p>
                        <p className="text-xs text-gray-500">Stress Level</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Patient Details */}
          <div>
            {selectedPatient ? (
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6">
                <h4 className="text-xl font-bold text-gray-900 mb-4">Patient Details</h4>
                
                <div className={`bg-gradient-to-br ${getStatusBg(selectedPatient.stressLevel)} border border-gray-200 rounded-xl p-4 mb-4`}>
                  <p className="text-gray-600 text-sm">Name</p>
                  <h3 className="text-2xl font-bold text-gray-900">{selectedPatient.name}</h3>
                </div>

                <div className="space-y-3">
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-gray-600 text-xs">Stress Level</p>
                    <p className="text-lg font-bold text-purple-600">{selectedPatient.stressLevel}%</p>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-gray-600 text-xs">Condition</p>
                    <p className={`font-bold ${
                      selectedPatient.stressLevel < 30 ? "text-green-600" :
                      selectedPatient.stressLevel < 60 ? "text-yellow-600" : "text-red-600"
                    }`}>
                      {selectedPatient.condition}
                    </p>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-gray-600 text-xs">Status</p>
                    <p className="font-bold text-gray-900">{selectedPatient.status}</p>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-gray-600 text-xs">Last Visit</p>
                    <p className="font-bold text-gray-900">{selectedPatient.lastVisit}</p>
                  </div>
                </div>

                <button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-2 rounded-lg font-bold transition">
                  View Full Report
                </button>
              </div>
            ) : (
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 text-center">
                <p className="text-gray-600">Select a patient to view details</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate("/consultation")}
            className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition border-2 border-transparent hover:border-purple-600"
          >
            <p className="text-3xl mb-3">💬</p>
            <h4 className="font-bold text-gray-900">Consultant Chat</h4>
            <p className="text-gray-600 text-sm mt-1">Talk with patient directly</p>
          </button>

          <button
            onClick={() => navigate("/monthly-report")}
            className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition border-2 border-transparent hover:border-purple-600"
          >
            <p className="text-3xl mb-3">📈</p>
            <h4 className="font-bold text-gray-900">Generate Reports</h4>
            <p className="text-gray-600 text-sm mt-1">Monthly analysis reports</p>
          </button>

          <button
            onClick={() => navigate("/")}
            className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 hover:shadow-xl transition border-2 border-transparent hover:border-purple-600"
          >
            <p className="text-3xl mb-3">⚙️</p>
            <h4 className="font-bold text-gray-900">Settings</h4>
            <p className="text-gray-600 text-sm mt-1">Manage preferences</p>
          </button>
        </div>

      </div>
    </div>
  );
}

export default DoctorDashboard;
