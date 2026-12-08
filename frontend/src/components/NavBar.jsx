import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    `navbar-link ${pathname === path ? 'navbar-link-active' : ''}`;

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        </span>
        <span>SwiftParcel</span>
      </Link>

      <div className="navbar-links">
        <Link to="/" className={linkClass('/')}>
          {token ? 'Account' : 'Login'}
        </Link>
        {token && (
          <>
            <Link to="/book" className={linkClass('/book')}>
              Book Parcel
            </Link>
            <Link to="/my-parcels" className={linkClass('/my-parcels')}>
              My Parcels
            </Link>
          </>
        )}
        {token && role === 'agent' && (
          <Link to="/agent" className={linkClass('/agent')}>
            Agent Panel
          </Link>
        )}
        {token && (
          <>
            <span className="navbar-divider" aria-hidden="true" />
            <span className="navbar-user">
              <span className="role-dot" aria-hidden="true" />
              {customer?.name || customer?.email} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
