import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

function PatientDashboard() {

  const patient = {
    name: "John Doe",
    stress: 28,
    heartRate: 72,
    sleep: 85,
  };

  const sparkData = [
    { value: 35 },
    { value: 28 },
    { value: 40 },
    { value: 25 },
    { value: 18 },
    { value: 28 },
  ];

  const reports = [
    { id: 1, date: "07 Feb 2026", type: "Stress Analysis", status: "Completed" },
    { id: 2, date: "01 Feb 2026", type: "Voice Scan", status: "Completed" },
    { id: 3, date: "28 Jan 2026", type: "Facial Scan", status: "Pending" },
  ];

  return (
    <div className="space-y-8">

      {/* Page Title */}
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Welcome back, {patient.name}
        </h2>
        <p className="text-gray-500">
          Track and manage your wellness data
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Stress */}
        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Stress Level</p>
          <h3 className="text-3xl font-bold text-purple-600 mb-2">
            {patient.stress}%
          </h3>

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

        {/* Heart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Heart Rate</p>
          <h3 className="text-3xl font-bold text-blue-600">
            {patient.heartRate} bpm
          </h3>
        </div>

        {/* Sleep */}
        <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition">
          <p className="text-gray-500 text-sm">Sleep Quality</p>
          <h3 className="text-3xl font-bold text-indigo-600">
            {patient.sleep}%
          </h3>
        </div>

      </div>

      {/* REPORT TABLE */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-xl font-bold mb-6">
          Recent Reports
        </h3>

        <table className="w-full text-left text-sm">
          <thead className="text-gray-500 border-b">
            <tr>
              <th className="py-3">Date</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {reports.map((report) => (
              <tr
                key={report.id}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="py-3">{report.date}</td>
                <td>{report.type}</td>
                <td>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      report.status === "Completed"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                    }`}
                  >
                    {report.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default PatientDashboard;
