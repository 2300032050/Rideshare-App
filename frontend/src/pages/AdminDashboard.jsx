import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalRiders: 0, totalDrivers: 0, totalRides: 0, totalRevenue: 0 });
  const [users, setUsers] = useState([]);
  const [pendingDrivers, setPendingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const statsData = await api.getAdminDashboardStats();
      setStats(statsData);

      const usersList = await api.getAdminUsers();
      setUsers(usersList);

      const pendingList = await api.getPendingDrivers();
      setPendingDrivers(pendingList);
    } catch (err) {
      setError(err.message || 'Failed to sync admin console details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (driverId, approve) => {
    setError('');
    setSuccess('');
    setActionLoading(true);
    try {
      await api.approveDriver(driverId, approve);
      setSuccess(`Driver registration ${approve ? 'approved' : 'rejected'} successfully!`);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update driver status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleBlock = async (userId) => {
    setError('');
    setSuccess('');
    setActionLoading(true);
    try {
      const updated = await api.toggleUserBlock(userId);
      setSuccess(`User status changed to ${updated.status === 'BLOCKED' ? 'Blocked' : 'Active'}!`);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to toggle user status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px' }}>
        <div className="spinner" style={{ border: '4px solid rgba(255,255,255,0.1)', borderTop: '4px solid var(--primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
        <span style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading Admin Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="admin-dashboard animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h2>System Control Center</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Monitor platforms metrics, verify driver applications, and manage accounts</p>
        </div>
      </div>

      {error && <div className="error-alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      {/* Tabs Menu */}
      <div className="tabs-menu">
        <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          ⚙️ General Stats & Revenue
        </button>
        <button className={`tab-btn ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>
          🪪 Driver Approvals {pendingDrivers.length > 0 && <span className="tab-badge">{pendingDrivers.length}</span>}
        </button>
        <button className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          👥 Manage User Accounts
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="tab-content animate-fade-in">
          <div className="stats-grid">
            <div className="card stat-card glow-purple">
              <span className="stat-label">Total Revenue</span>
              <span className="stat-value">${stats.totalRevenue.toFixed(2)}</span>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Rider Accounts</span>
              <span className="stat-value">{stats.totalRiders}</span>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Driver Partners</span>
              <span className="stat-value">{stats.totalDrivers}</span>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Total Trips Logged</span>
              <span className="stat-value">{stats.totalRides}</span>
            </div>
          </div>

          <div className="card" style={{ marginTop: '32px' }}>
            <h3>Revenue Analytics Overview</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Summary of financial transactions</p>
            <div className="revenue-chart-placeholder">
              <div className="chart-bar" style={{ height: '30%' }}><span>Jan</span></div>
              <div className="chart-bar" style={{ height: '45%' }}><span>Feb</span></div>
              <div className="chart-bar" style={{ height: '60%' }}><span>Mar</span></div>
              <div className="chart-bar" style={{ height: '55%' }}><span>Apr</span></div>
              <div className="chart-bar" style={{ height: '80%' }}><span>May</span></div>
              <div className="chart-bar active" style={{ height: '95%' }}><span>Jun</span></div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="tab-content animate-fade-in">
          {pendingDrivers.length === 0 ? (
            <div className="card text-center" style={{ padding: '60px 24px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✔️</div>
              <h3>Approvals Completed</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>There are currently no driver licensing applications waiting for verification.</p>
            </div>
          ) : (
            <div className="pending-grid">
              {pendingDrivers.map(drv => (
                <div key={drv.id} className="card pending-card">
                  <div className="drv-header">
                    <h4>{drv.user?.name}</h4>
                    <span className="badge badge-pending">PENDING</span>
                  </div>
                  <div className="drv-details">
                    <p>📧 Email: <strong>{drv.user?.email}</strong></p>
                    <p>📞 Phone: <strong>{drv.user?.phone}</strong></p>
                    <p>🪪 License: <code>{drv.licenseNumber}</code></p>
                    <p>🚗 Vehicle: <strong>{drv.vehicleType} ({drv.vehicleNumber})</strong></p>
                  </div>
                  <div className="action-row">
                    <button
                      onClick={() => handleApprove(drv.id, false)}
                      className="btn btn-outline btn-sm btn-danger-hover"
                      disabled={actionLoading}
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(drv.id, true)}
                      className="btn btn-primary btn-sm"
                      disabled={actionLoading}
                    >
                      Approve Driver
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="tab-content animate-fade-in">
          <div className="table-wrapper card">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <span className="role-tag">{u.role}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${u.status.toLowerCase()}`}>{u.status}</span>
                    </td>
                    <td>
                      {u.role !== 'ADMIN' ? (
                        <button
                          onClick={() => handleToggleBlock(u.id)}
                          className={`btn-action ${u.status === 'ACTIVE' ? 'block' : 'unblock'}`}
                          disabled={actionLoading}
                        >
                          {u.status === 'ACTIVE' ? 'Block User' : 'Unblock'}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        .admin-dashboard {
          max-width: 1100px;
          margin: 0 auto;
        }
        .error-alert {
          background: rgba(235, 50, 60, 0.15);
          color: hsl(355, 85%, 65%);
          padding: 12px 16px;
          border-radius: var(--radius-md);
          border: 1px solid rgba(235, 50, 60, 0.3);
          font-size: 0.9rem;
          margin-bottom: 20px;
          text-align: center;
        }
        .success-alert {
          background: rgba(45, 145, 80, 0.15);
          color: var(--success);
          padding: 12px 16px;
          border-radius: var(--radius-md);
          border: 1px solid rgba(45, 145, 80, 0.3);
          font-size: 0.9rem;
          margin-bottom: 20px;
          text-align: center;
        }
        .tabs-menu {
          display: flex;
          gap: 12px;
          border-bottom: 1px solid var(--border-light);
          margin-bottom: 32px;
          padding-bottom: 2px;
        }
        .tab-btn {
          background: transparent;
          border: none;
          padding: 12px 20px;
          font-family: var(--font-primary);
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--text-muted);
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: var(--transition-smooth);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .tab-btn:hover {
          color: var(--text-main);
        }
        .tab-btn.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
          font-weight: 600;
        }
        .tab-badge {
          background: var(--primary);
          color: white;
          font-size: 0.7rem;
          padding: 2px 6px;
          border-radius: 50px;
          font-weight: 700;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .stat-card {
          padding: 24px !important;
          display: flex;
          flex-direction: column;
        }
        .stat-card.glow-purple {
          border-color: var(--primary) !important;
          box-shadow: 0 0 16px var(--primary-glow);
        }
        .stat-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        .stat-value {
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--text-main);
        }
        .revenue-chart-placeholder {
          height: 180px;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 16px;
          border-bottom: 1px solid var(--border-light);
          padding-bottom: 16px;
          margin-top: 24px;
        }
        .chart-bar {
          flex: 1;
          background: rgba(255,255,255,0.04);
          border-radius: 4px 4px 0 0;
          position: relative;
          display: flex;
          justify-content: center;
          transition: var(--transition-smooth);
        }
        .chart-bar:hover {
          background: rgba(255,255,255,0.08);
        }
        .chart-bar.active {
          background: linear-gradient(0deg, var(--primary), var(--secondary));
          box-shadow: 0 4px 12px var(--primary-glow);
        }
        .chart-bar span {
          position: absolute;
          bottom: -28px;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .pending-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }
        .pending-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .drv-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding-bottom: 8px;
        }
        .drv-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .drv-details strong, .drv-details code {
          color: var(--text-main);
        }
        .action-row {
          display: flex;
          gap: 12px;
          margin-top: 8px;
        }
        .action-row button {
          flex: 1;
          font-size: 0.85rem;
          padding: 10px;
        }
        .btn-danger-hover:hover {
          background: var(--danger) !important;
          color: white !important;
          border-color: var(--danger) !important;
        }
        .table-wrapper {
          padding: 0 !important;
          overflow: hidden;
        }
        .users-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .users-table th {
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--border-light);
          padding: 16px 24px;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--text-muted);
        }
        .users-table td {
          padding: 16px 24px;
          font-size: 0.95rem;
          border-bottom: 1px solid var(--border-light);
        }
        .users-table tr:last-child td {
          border-bottom: none;
        }
        .role-tag {
          font-size: 0.75rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border-light);
          padding: 2px 8px;
          border-radius: 4px;
          color: var(--text-main);
          font-weight: 500;
        }
        .btn-action {
          border: none;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition-fast);
        }
        .btn-action.block {
          background: rgba(235, 50, 60, 0.1);
          color: var(--danger);
        }
        .btn-action.block:hover {
          background: var(--danger);
          color: white;
        }
        .btn-action.unblock {
          background: rgba(45, 145, 80, 0.1);
          color: var(--success);
        }
        .btn-action.unblock:hover {
          background: var(--success);
          color: white;
        }

        @media (max-width: 900px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }
          .users-table th:nth-child(4),
          .users-table td:nth-child(4) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
