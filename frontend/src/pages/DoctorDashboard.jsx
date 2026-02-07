import { useNavigate } from "react-router-dom";

function DoctorDashboard() {
  const navigate = useNavigate();

  // MOCK DATA (later comes from backend)
  const stats = {
    totalPatients: 2420,
    newAppointments: 226,
    pendingReports: 193,
  };

  return (
    <div className="doctor-dashboard">

      {/* ================= SIDEBAR ================= */}
      <aside>
        <h2>Doctor Panel</h2>

        <ul>
          <li onClick={() => navigate("/doctor/dashboard")}>Overview</li>
          <li>Appointments</li>
          <li>Patients</li>
          <li>Reports</li>
          <li>Messages</li>
        </ul>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main>

        {/* -------- Header -------- */}
        <header>
          <h1>Welcome back, Doctor</h1>
          <p>Track, manage and analyze patient stress reports</p>
        </header>

        {/* -------- KPI CARDS -------- */}
        <section>
          <div>
            <h4>Total Patients</h4>
            <p>{stats.totalPatients}</p>
          </div>

          <div>
            <h4>New Appointments</h4>
            <p>{stats.newAppointments}</p>
          </div>

          <div>
            <h4>Pending Reports</h4>
            <p>{stats.pendingReports}</p>
          </div>
        </section>

        {/* -------- ANALYTICS -------- */}
        <section>
          <h3>Visitor / Patient Statistics</h3>
          <p>(Chart placeholder – backend data later)</p>
        </section>

        {/* -------- CONDITION CARDS -------- */}
        <section>
          <div>
            <h4>High Stress Patients</h4>
            <p>1060 admitted</p>
          </div>

          <div>
            <h4>Critical Stress Level</h4>
            <p>3672 monitored</p>
          </div>
        </section>

        {/* -------- RECENT APPOINTMENTS -------- */}
        <section>
          <h3>Recent Patient Appointments</h3>

          <table border="1">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>John Doe</td>
                <td>12 Feb</td>
                <td>Pending</td>
                <td>
                  <button onClick={() => navigate("/analysis")}>
                    View Report
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

      </main>
    </div>
  );
}

export default DoctorDashboard;
