import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sidebar-icon">
            <rect x="3" y="3" width="7" height="9"></rect>
            <rect x="14" y="3" width="7" height="5"></rect>
            <rect x="14" y="12" width="7" height="9"></rect>
            <rect x="3" y="16" width="7" height="5"></rect>
          </svg>
          <span>
            {user.role === 'RIDER' && 'Book Ride'}
            {user.role === 'DRIVER' && 'Driver Dashboard'}
            {user.role === 'ADMIN' && 'Admin Console'}
          </span>
        </NavLink>

        <NavLink to="/history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sidebar-icon">
            <path d="M12 8v4l3 3"></path>
            <circle cx="12" cy="12" r="9"></circle>
          </svg>
          <span>Ride History</span>
        </NavLink>

        <NavLink to="/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sidebar-icon">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>My Profile</span>
        </NavLink>
      </div>

      <style>{`
        .sidebar {
          width: 260px;
          background: rgba(18, 22, 32, 0.4);
          border-right: 1px solid var(--border-light);
          padding: 24px 16px;
          min-height: calc(100vh - 70px);
        }
        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          color: var(--text-muted);
          border-radius: var(--radius-md);
          font-weight: 500;
          font-size: 0.95rem;
          transition: var(--transition-smooth);
        }
        .sidebar-link:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.03);
        }
        .sidebar-link.active {
          color: white;
          background: linear-gradient(135deg, rgba(263, 85, 65, 0.15), rgba(190, 90, 50, 0.05));
          border-left: 3px solid var(--primary);
          padding-left: 13px; /* Adjust padding due to border */
        }
        .sidebar-icon {
          flex-shrink: 0;
        }
        .sidebar-link.active .sidebar-icon {
          color: var(--primary);
          filter: drop-shadow(0 0 8px var(--primary-glow));
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 70px;
            padding: 16px 8px;
          }
          .sidebar-link span {
            display: none;
          }
          .sidebar-link {
            justify-content: center;
            padding: 14px;
          }
          .sidebar-link.active {
            padding-left: 11px;
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
