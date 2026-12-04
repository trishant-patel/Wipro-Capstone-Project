import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="brand-link">
            <svg
              className="brand-icon"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <line x1="9" y1="7" x2="16" y2="7" />
              <line x1="9" y1="11" x2="14" y2="11" />
            </svg>
            <span>SkillConnect</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Home
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/courses"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Courses
              </NavLink>
            )}

            {isAuthenticated && !isAdmin && (
              <NavLink
                to="/my-enrollments"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                My Enrollments
              </NavLink>
            )}

            {isAuthenticated && isAdmin && (
              <NavLink
                to="/admin/courses"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Manage Courses
              </NavLink>
            )}
          </nav>
        </div>

        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              <div className="user-summary">
                <span className="user-name">{user.fullName}</span>
                <span className={`role-label ${isAdmin ? 'admin' : ''}`}>
                  {user.role}
                </span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              >
                Log in
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
