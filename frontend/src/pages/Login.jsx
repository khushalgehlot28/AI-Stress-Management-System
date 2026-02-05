import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Login() {
  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Login</h1>
        <p>User authentication (Patient / Consultant / Admin).</p>
      </div>
      <Footer />
    </>
  );
}
