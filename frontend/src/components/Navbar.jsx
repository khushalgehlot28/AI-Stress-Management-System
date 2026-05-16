import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
      
      {/* Logo / Title */}
      <h3 className="text-xl font-bold text-purple-600">
        AI Stress Management
      </h3>

      {/* Links */}
      <div className="flex items-center gap-6">
        
        <Link to="/" className="text-gray-600 hover:text-purple-600 transition">
          Home
        </Link>

        {/* ✅ If NOT logged in */}
        {!user && (
          <>
            <Link to="/login" className="text-gray-600 hover:text-purple-600 transition">
              Login
            </Link>
            <Link
              to="/signup"
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
            >
              Sign Up
            </Link>
          </>
        )}

        {/* ✅ If logged in */}
        {user && (
          <>
            <Link
              to="/dashboard"
              className="text-gray-600 hover:text-purple-600 transition"
            >
              Dashboard
            </Link>

            <span className="text-sm text-gray-500">
              Hi, {user?.name || "User"}
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;