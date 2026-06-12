import React, { useState, useEffect } from 'react';
import api from '../services/api';

const DriverDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState({ totalEarnings: 0, totalRides: 0, averageRating: 5.0 });
  const [requests, setRequests] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  
  // Form for license/vehicle setup
  const [licenseNumber, setLicenseNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [vehicleNumber, setVehicleNumber] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    try {
      // Get driver profile
      const driverProfile = await api.getDriverProfile();
      setProfile(driverProfile);

      if (driverProfile.licenseNumber && !driverProfile.licenseNumber.startsWith('PENDING_')) {
        setLicenseNumber(driverProfile.licenseNumber);
        setVehicleType(driverProfile.vehicleType);
        setVehicleNumber(driverProfile.vehicleNumber);
      }

      // If driver is approved, load earnings and requests
      if (driverProfile.status === 'APPROVED') {
        const earnData = await api.getDriverEarnings();
        setEarnings(earnData);

        const activeReqs = await api.getDriverRequests();
        setRequests(activeReqs);

        // Check if driver has an active non-completed trip
        const history = await api.getDriverHistory();
        const activeTrip = history.find(r => r.status === 'ACCEPTED' || r.status === 'STARTED');
        if (activeTrip) {
          setActiveRide(activeTrip);
        } else {
          setActiveRide(null);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to sync dashboard details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Poll for requests every 6 seconds if approved and not on active ride
    let interval;
    if (profile?.status === 'APPROVED' && !activeRide) {
      interval = setInterval(async () => {
        try {
          const activeReqs = await api.getDriverRequests();
          setRequests(activeReqs);
        } catch (e) {
          console.error(e);
        }
      }, 6000);
    }
    return () => clearInterval(interval);
  }, [profile?.status, activeRide]);

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (!licenseNumber || !vehicleNumber) {
      setError('Please provide all details');
      return;
    }
    setError('');
    setSuccess('');
    setActionLoading(true);

    try {
      const updated = await api.uploadDriverLicense(licenseNumber, vehicleType, vehicleNumber);
      setProfile(updated);
      setSuccess('Details submitted successfully! Waiting for Admin verification.');
    } catch (err) {
      setError(err.message || 'Failed to save driver details');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = async (rideId) => {
    setError('');
    setActionLoading(true);
    try {
      const accepted = await api.acceptRide(rideId);
      setActiveRide(accepted);
      setSuccess('Ride accepted successfully!');
      fetchData(); // reload profile availability
    } catch (err) {
      setError(err.message || 'Failed to accept ride.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStart = async () => {
    if (!activeRide) return;
    setError('');
    setActionLoading(true);
    try {
      const started = await api.startRide(activeRide.id);
      setActiveRide(started);
      setSuccess('Trip started! Driving passenger...');
    } catch (err) {
      setError(err.message || 'Failed to start ride.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!activeRide) return;
    setError('');
    setActionLoading(true);
    try {
      await api.completeRide(activeRide.id);
      setActiveRide(null);
      setSuccess('Trip completed successfully!');
      fetchData(); // reload earnings/requests
    } catch (err) {
      setError(err.message || 'Failed to complete ride.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px' }}>
        <div className="spinner" style={{ border: '4px solid rgba(255,255,255,0.1)', borderTop: '4px solid var(--primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
        <span style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading Driver Dashboard...</span>
      </div>
    );
  }

  // 1. If profile is pending/rejected and doesn't have details, show details submission
  const needsVerification = profile && (profile.status === 'PENDING' && (profile.licenseNumber.startsWith('PENDING_') || profile.vehicleNumber.startsWith('PENDING_')));

  return (
    <div className="driver-dashboard animate-fade-in">
      <div style={{ marginBottom: '28px' }}>
        <h2>Driver Control Center</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage your trips, vehicle credentials, and earnings</p>
      </div>

      {error && <div className="error-alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      {needsVerification ? (
        <div className="card max-w-600">
          <h3>Verify Driver Credentials</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Upload your licensing credentials to activate your driver status.</p>
          
          <form onSubmit={handleDetailsSubmit} className="credentials-form">
            <div className="form-group">
              <label>License Number</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="e.g. DL-XXXXXXXX"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group flex-1">
                <label>Vehicle Type</label>
                <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Bike">Bike</option>
                </select>
              </div>
              <div className="form-group flex-1">
                <label>Vehicle License Plate</label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g. TX-77-99"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Submit Verification'}
            </button>
          </form>
        </div>
      ) : profile?.status === 'PENDING' ? (
        <div className="card text-center" style={{ padding: '48px 24px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⏳</div>
          <h3>Verification Pending</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', maxWidth: '460px', margin: '0 auto' }}>
            We are reviewing your licensing details. Once an Administrator approves your account, you'll be able to receive passenger requests.
          </p>
        </div>
      ) : (
        <div>
          {/* Earnings / Stats Widgets */}
          <div className="stats-row">
            <div className="card stat-card">
              <span className="stat-label">Total Earnings</span>
              <span className="stat-value">${earnings.totalEarnings.toFixed(2)}</span>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Trips Completed</span>
              <span className="stat-value">{earnings.totalRides}</span>
            </div>
            <div className="card stat-card">
              <span className="stat-label">Driver Rating</span>
              <span className="stat-value">⭐ {earnings.averageRating}</span>
            </div>
          </div>

          <div className="dashboard-grid">
            {/* Active Ride Workspace */}
            <div className="active-ride-panel">
              {activeRide ? (
                <div className="card active-ride-card">
                  <div className="active-header">
                    <h3>Active Ride Assignment</h3>
                    <span className={`badge badge-${activeRide.status.toLowerCase()}`}>{activeRide.status}</span>
                  </div>

                  <div className="ride-details">
                    <div className="detail-item">
                      <span>Pickup:</span>
                      <strong>{activeRide.pickupLocation}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Destination:</span>
                      <strong>{activeRide.destination}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Rider Customer:</span>
                      <strong>{activeRide.rider?.name || 'Customer Partner'} ({activeRide.rider?.phone || 'No phone'})</strong>
                    </div>
                    <div className="detail-item fare">
                      <span>Earnings:</span>
                      <strong>${activeRide.fare.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="action-buttons">
                    {activeRide.status === 'ACCEPTED' && (
                      <button onClick={handleStart} className="btn btn-primary" style={{ width: '100%' }} disabled={actionLoading}>
                        {actionLoading ? 'Updating...' : 'Start Trip (Passenger Onboard)'}
                      </button>
                    )}
                    {activeRide.status === 'STARTED' && (
                      <button onClick={handleComplete} className="btn btn-secondary" style={{ width: '100%' }} disabled={actionLoading}>
                        {actionLoading ? 'Processing...' : 'Complete Trip'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="card text-center" style={{ padding: '60px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
                  <h3>No Active Trip</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '320px', marginTop: '6px' }}>
                    You are currently available. Check the incoming requests queue on the right to accept a ride.
                  </p>
                </div>
              )}
            </div>

            {/* Incoming Requests Queue */}
            <div className="requests-queue-panel">
              <div className="card">
                <h3>Incoming Requests Queue</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '16px' }}>Live matching queue near your area</p>

                {requests.length === 0 ? (
                  <div className="empty-queue">
                    <span>Searching for new ride requests...</span>
                    <div className="pulse-dot"></div>
                  </div>
                ) : (
                  <div className="requests-list">
                    {requests.map(req => (
                      <div key={req.id} className="request-card">
                        <div className="req-header">
                          <span>Fare: <strong>${req.fare.toFixed(2)}</strong></span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #{req.id}</span>
                        </div>
                        <div className="req-locations">
                          <p>📍 {req.pickupLocation}</p>
                          <p>🏁 {req.destination}</p>
                        </div>
                        <button
                          onClick={() => handleAccept(req.id)}
                          className="btn btn-primary btn-sm"
                          style={{ width: '100%', padding: '10px', fontSize: '0.85rem' }}
                          disabled={actionLoading || !!activeRide}
                        >
                          Accept Ride Request
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .driver-dashboard {
          max-width: 1100px;
          margin: 0 auto;
        }
        .max-w-600 {
          max-width: 600px;
          margin: 0 auto;
        }
        .credentials-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .flex-1 {
          flex: 1;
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
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          margin-bottom: 32px;
        }
        .stat-card {
          padding: 24px !important;
          display: flex;
          flex-direction: column;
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
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 32px;
        }
        .active-ride-card {
          border-color: var(--primary) !important;
        }
        .active-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border-light);
          padding-bottom: 12px;
        }
        .ride-details {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 28px;
        }
        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .detail-item span {
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .detail-item strong {
          color: var(--text-main);
          font-size: 0.95rem;
        }
        .detail-item.fare strong {
          color: var(--secondary);
          font-size: 1.3rem;
        }
        .empty-queue {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 40px 16px;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.85rem;
          border: 1px dashed var(--border-light);
          border-radius: var(--radius-md);
          background: rgba(255,255,255,0.01);
        }
        .pulse-dot {
          width: 8px;
          height: 8px;
          background: var(--primary);
          border-radius: 50%;
          animation: dot-pulse 1.2s infinite ease-in-out;
        }
        @keyframes dot-pulse {
          0% { transform: scale(0.8); opacity: 0.5; }
          50% { transform: scale(1.4); opacity: 1; }
          100% { transform: scale(0.8); opacity: 0.5; }
        }
        .requests-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 480px;
          overflow-y: auto;
        }
        .request-card {
          padding: 16px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: rgba(255,255,255,0.02);
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: var(--transition-smooth);
        }
        .request-card:hover {
          border-color: rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.04);
        }
        .req-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
        }
        .req-header strong {
          color: var(--secondary);
          font-size: 1rem;
        }
        .req-locations {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .req-locations p {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        @media (max-width: 992px) {
          .stats-row {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .dashboard-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }
      `}</style>
    </div>
  );
};

export default DriverDashboard;
