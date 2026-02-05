import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function StressAnalysis() {
  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Stress Analysis</h1>
        <p>Capture camera data and voice data for analysis.</p>
      </div>
      <Footer />
    </>
  );
}
