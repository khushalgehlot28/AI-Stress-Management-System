import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <h3>AI Stress Management</h3>

      <Link to="/">Home</Link>
      <Link to="/login">Login</Link>
      <Link to="/signup">Sign Up</Link>
    </nav>
  );
}

export default Navbar;
