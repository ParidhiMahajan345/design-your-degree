import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="border-b border-ink/10 bg-paper/90 backdrop-blur sticky top-0 z-40">
      <div className="flex items-center justify-between px-8 py-4 lg:px-14">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-paper text-sm font-display">D</span>
          DYD
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate">
          <a href="../index.html" className="hover:text-ink transition-colors focus-ring rounded">
            ← DYD website
          </a>
          {user ? (
            <>
              <Link
                to={user.role === "admin" ? "/admin" : "/dashboard"}
                className="hover:text-ink transition-colors focus-ring rounded"
              >
                Dashboard
              </Link>
              <span className="hidden sm:inline text-ink/40">|</span>
              <span className="hidden sm:inline">{user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-full border border-ink/15 px-4 py-1.5 text-ink hover:border-ink/40 transition-colors focus-ring"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-ink transition-colors focus-ring rounded">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-ink px-4 py-1.5 text-paper hover:bg-ink/85 transition-colors focus-ring"
              >
                Apply now
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
