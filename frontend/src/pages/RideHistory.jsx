import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RideHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        let data = [];
        if (user.role === 'RIDER') {
          data = await api.getRiderHistory();
        } else if (user.role === 'DRIVER') {
          data = await api.getDriverHistory();
        } else if (user.role === 'ADMIN') {
          data = await api.getAdminRides();
        }
        setHistory(data);
      } catch (err) {
        setError(err.message || 'Failed to load ride history.');
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchHistory();
  }, [user]);

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="history-container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h2>Ride History</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Overview of all your past and active trips</p>
        </div>
        <span className="badge badge-requested" style={{ padding: '8px 16px' }}>Total: {history.length} Trips</span>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {loading ? (
        <div className="loader-container card">
          <div className="spinner"></div>
          <span>Loading trip logs...</span>
        </div>
      ) : history.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">📂</div>
          <h3>No Rides Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>You haven't participated in any trips yet.</p>
        </div>
      ) : (
        <div className="table-wrapper card">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                {user.role !== 'RIDER' && <th>Rider</th>}
                {user.role !== 'DRIVER' && <th>Driver Partner</th>}
                <th>Pickup Location</th>
                <th>Destination</th>
                <th>Fare</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((ride) => (
                <tr key={ride.id} className="history-row">
                  <td className="date-cell">{formatDate(ride.createdAt)}</td>
                  {user.role !== 'RIDER' && (
                    <td>{ride.rider?.name || 'Customer'}</td>
                  )}
                  {user.role !== 'DRIVER' && (
                    <td>{ride.driver?.name || <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Not Assigned</span>}</td>
                  )}
                  <td className="location-cell" title={ride.pickupLocation}>{ride.pickupLocation}</td>
                  <td className="location-cell" title={ride.destination}>{ride.destination}</td>
                  <td className="fare-cell">${ride.fare.toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${ride.status.toLowerCase()}`}>
                      {ride.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .history-container {
          max-width: 1100px;
          margin: 0 auto;
        }
        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 60px !important;
          text-align: center;
          color: var(--text-muted);
        }
        .spinner {
          border: 4px solid rgba(255,255,255,0.1);
          border-top: 4px solid var(--primary);
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .empty-state {
          text-align: center;
          padding: 60px !important;
        }
        .empty-icon {
          font-size: 3rem;
          margin-bottom: 16px;
        }
        .empty-state h3 {
          margin-bottom: 8px;
        }
        .table-wrapper {
          padding: 0 !important;
          overflow: hidden;
        }
        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .history-table th {
          background: rgba(255, 255, 255, 0.02);
          border-bottom: 1px solid var(--border-light);
          padding: 16px 24px;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }
        .history-row {
          border-bottom: 1px solid var(--border-light);
          transition: var(--transition-fast);
        }
        .history-row:last-child {
          border-bottom: none;
        }
        .history-row:hover {
          background: rgba(255, 255, 255, 0.015);
        }
        .history-table td {
          padding: 18px 24px;
          font-size: 0.95rem;
          vertical-align: middle;
        }
        .date-cell {
          font-weight: 500;
          color: var(--text-main);
          white-space: nowrap;
        }
        .location-cell {
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: var(--text-muted);
        }
        .fare-cell {
          font-weight: 700;
          color: var(--secondary);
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

        @media (max-width: 900px) {
          .history-table th:nth-child(4),
          .history-table td:nth-child(4),
          .history-table th:nth-child(5),
          .history-table td:nth-child(5) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default RideHistory;
