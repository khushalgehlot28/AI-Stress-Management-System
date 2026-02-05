import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function DoctorDashboard() {
  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Consultant Dashboard</h1>
        <p>Monitor patients, stress alerts and appointments.</p>
      </div>
      <Footer />
    </>
  );
}
