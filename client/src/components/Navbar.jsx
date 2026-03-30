import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-wash-600 text-white' : 'text-slate-700 hover:bg-wash-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-wash-100 bg-white/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-wash-800 text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-wash-600 text-white text-sm">
            QW
          </span>
          QuickWash
        </Link>
        <nav className="flex items-center gap-1 flex-wrap justify-end">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          {user && (
            <>
              <NavLink to="/orders" className={linkClass}>
                My orders
              </NavLink>
              {['shop_owner', 'admin'].includes(user.role) && (
                <NavLink to="/admin" className={linkClass}>
                  Dashboard
                </NavLink>
              )}
            </>
          )}
          {!user ? (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink
                to="/signup"
                className="ml-1 px-4 py-2 rounded-lg text-sm font-semibold bg-wash-600 text-white hover:bg-wash-700"
              >
                Sign up
              </NavLink>
            </>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="ml-2 px-3 py-2 text-sm text-slate-600 hover:text-wash-800"
            >
              Log out
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
