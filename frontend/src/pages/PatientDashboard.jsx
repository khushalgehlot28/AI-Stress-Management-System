import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dashboard, profile } from "../services/api";
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

function PatientDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await dashboard.getDashboard();
      setDashboardData(data);
      setError(null);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block">
            <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={fetchDashboardData} className="bg-purple-600 text-white px-4 py-2 rounded-lg">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const userData = dashboardData?.user || { name: user?.name || "User", stress_score: 0 };
  const stats = dashboardData?.statistics || {
    total_analyses: 0,
    current_stress_level: "Unknown",
    last_analysis: null,
    average_stress: 0,
  };

  const sparkData = [
    { value: 25 },
    { value: 30 },
    { value: 28 },
    { value: 35 },
    { value: 32 },
    { value: userData.stress_score || 0 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Welcome back, {userData.name}
        </h2>
        <p className="text-gray-500">
          Track and manage your wellness data
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Stress Level</p>
          <h3 className="text-3xl font-bold text-purple-600 mb-2">
            {userData.stress_score || 0}/10
          </h3>
          <p className="text-sm text-gray-600 mb-3">{stats.current_stress_level}</p>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Total Analyses</p>
          <h3 className="text-3xl font-bold text-blue-600">
            {stats.total_analyses}
          </h3>
          <p className="text-sm text-gray-600 mt-2">Completed assessments</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Average Stress</p>
          <h3 className="text-3xl font-bold text-indigo-600">
            {stats.average_stress.toFixed(1)}/10
          </h3>
          <p className="text-sm text-gray-600 mt-2">Over all analyses</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-xl font-bold mb-6">User Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-500 text-sm">Email</p>
            <p className="text-gray-800 font-medium">{userData.email}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Age</p>
            <p className="text-gray-800 font-medium">{userData.age || "Not specified"}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Gender</p>
            <p className="text-gray-800 font-medium">{userData.gender || "Not specified"}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Member Since</p>
            <p className="text-gray-800 font-medium">{userData.created_at ? new Date(userData.created_at).toLocaleDateString() : "N/A"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;
