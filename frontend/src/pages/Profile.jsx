import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const Profile = () => {
  const { user, updateProfileState } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  // Driver specific fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [isAvailable, setIsAvailable] = useState(false);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      try {
        setName(user.name);
        setPhone(user.phone || '');

        if (user.role === 'DRIVER') {
          const drvProfile = await api.getDriverProfile();
          setLicenseNumber(drvProfile.licenseNumber);
          setVehicleType(drvProfile.vehicleType);
          setVehicleNumber(drvProfile.vehicleNumber);
          setIsAvailable(drvProfile.isAvailable);
        }
      } catch (err) {
        setError(err.message || 'Failed to load profile details.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setActionLoading(true);

    try {
      if (user.role === 'DRIVER') {
        const payload = {
          name,
          phone,
          licenseNumber,
          vehicleType,
          vehicleNumber,
          isAvailable
        };
        await api.updateDriverProfile(payload);
      } else {
        await api.updateRiderProfile(name, phone);
      }
      
      updateProfileState(name, phone);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="home-layout">
      <Navbar />
      <div className="main-container">
        <Sidebar />
        <main className="content-area">
          <div className="profile-container animate-fade-in">
            <div style={{ marginBottom: '28px' }}>
              <h2>My Profile</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>View and update your personal details and app configuration</p>
            </div>

            {error && <div className="error-alert">{error}</div>}
            {success && <div className="success-alert">{success}</div>}

            {loading ? (
              <div className="loader-container card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px' }}>
                <div className="spinner" style={{ border: '4px solid rgba(255,255,255,0.1)', borderTop: '4px solid var(--primary)', borderRadius: '50%', width: '30px', height: '30px', animation: 'spin 1s linear infinite' }}></div>
              </div>
            ) : (
              <div className="card max-w-600">
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address (read-only)</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      style={{ opacity: 0.5, cursor: 'not-allowed' }}
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  {user?.role === 'DRIVER' && (
                    <fieldset className="driver-fields">
                      <legend>Driver & Vehicle Details</legend>
                      
                      <div className="form-group">
                        <label>License Number</label>
                        <input
                          type="text"
                          value={licenseNumber}
                          onChange={(e) => setLicenseNumber(e.target.value)}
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
                          <label>Vehicle Plate</label>
                          <input
                            type="text"
                            value={vehicleNumber}
                            onChange={(e) => setVehicleNumber(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-group toggle-group" style={{ marginTop: '12px' }}>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={isAvailable}
                            onChange={(e) => setIsAvailable(e.target.checked)}
                            style={{ width: 'auto', marginRight: '10px', backdropFilter: 'none' }}
                          />
                          Available for Hire (Accept Requests)
                        </label>
                      </div>
                    </fieldset>
                  )}

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }} disabled={actionLoading}>
                    {actionLoading ? 'Saving changes...' : 'Save Profile Details'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>

      <style>{`
        .home-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .main-container {
          display: flex;
          flex: 1;
        }
        .content-area {
          flex: 1;
          padding: 32px;
          overflow-y: auto;
          background: rgba(22, 26, 37, 0.2);
        }
        .profile-container {
          max-width: 1100px;
          margin: 0 auto;
        }
        .max-w-600 {
          max-width: 600px;
          margin: 0 auto;
        }
        .profile-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        .form-row {
          display: flex;
          gap: 16px;
        }
        .flex-1 {
          flex: 1;
        }
        .driver-fields {
          border: 1px solid var(--border-light);
          padding: 20px;
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: rgba(255,255,255,0.01);
        }
        .driver-fields legend {
          padding: 0 10px;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .checkbox-label {
          display: flex;
          align-items: center;
          text-transform: none;
          letter-spacing: normal;
          color: var(--text-main);
          font-size: 0.95rem;
          cursor: pointer;
        }
        .loader-container {
          display: flex;
          justify-content: center;
          padding: 40px !important;
        }
        .spinner {
          border: 3px solid rgba(255,255,255,0.1);
          border-top: 3px solid var(--primary);
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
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
      `}</style>
    </div>
  );
};

export default Profile;
