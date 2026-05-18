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
    <nav className="w-full bg-white shadow-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      
      {/* Logo */}
      <Link
        to="/"
        className="text-2xl font-bold text-purple-600"
      >
        AI Stress Management
      </Link>

      {/* Right Side Links */}
      <div className="flex items-center gap-6">

        <Link
          to="/"
          className="text-gray-700 hover:text-purple-600"
        >
          Home
        </Link>

        {!user ? (
          <>
            <Link
              to="/login"
              className="text-gray-700 hover:text-purple-600"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              Sign Up
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/dashboard"
              className="text-gray-700 hover:text-purple-600"
            >
              Dashboard
            </Link>

            <span className="text-gray-500 text-sm">
              Hi, {user?.name || "User"}
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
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