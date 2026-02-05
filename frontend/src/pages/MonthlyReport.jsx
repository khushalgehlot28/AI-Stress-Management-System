import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MonthlyReport() {
  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Monthly Stress Report</h1>
        <p>Past reports and stress trends.</p>
      </div>
      <Footer />
    </>
  );
}
