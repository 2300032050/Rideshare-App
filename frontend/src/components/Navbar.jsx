import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '10px', verticalAlign: 'middle' }}>
            <circle cx="16" cy="16" r="14" fill="url(#brandGrad)" />
            <path d="M10 18C10 15 13 14 16 14C19 14 22 15 22 18V21H10V18Z" fill="white" />
            <circle cx="16" cy="10" r="3" fill="white" />
            <defs>
              <linearGradient id="brandGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="hsl(263, 85%, 65%)" />
                <stop offset="1" stopColor="hsl(190, 90%, 50%)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="brand-text">Ride<span>Share</span></span>
        </Link>

        {user && (
          <div className="nav-profile">
            <span className="user-role-badge">{user.role}</span>
            <span className="user-name">{user.name}</span>
            <button onClick={handleLogout} className="logout-btn" title="Logout">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
            </button>
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          background: rgba(22, 26, 37, 0.6);
          backdrop-filter: var(--glass-blur);
          border-bottom: 1px solid var(--border-light);
          position: sticky;
          top: 0;
          z-index: 100;
          height: 70px;
        }
        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .nav-brand {
          display: flex;
          align-items: center;
          font-weight: 800;
          font-size: 1.4rem;
          color: var(--text-main);
          letter-spacing: -0.03em;
        }
        .brand-text span {
          color: var(--primary);
        }
        .brand-text span span {
          color: var(--secondary);
        }
        .nav-profile {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .user-role-badge {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 4px;
          letter-spacing: 0.05em;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--border-light);
          color: var(--secondary);
        }
        .user-name {
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--text-main);
        }
        .logout-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 6px;
          border-radius: 6px;
          transition: var(--transition-smooth);
        }
        .logout-btn:hover {
          color: var(--danger);
          background: rgba(235, 50, 60, 0.1);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
