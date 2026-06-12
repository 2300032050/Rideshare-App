import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const data = await api.forgotPassword(email);
      setMessage(data.message || 'Password reset link sent to your email.');
    } catch (err) {
      setError(err.message || 'Email address not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card card animate-fade-in">
        <div className="auth-header">
          <h2>Reset Password</h2>
          <p>Enter your email to receive recovery instructions</p>
        </div>

        {error && <div className="error-alert">{error}</div>}
        {message && <div className="success-alert">{message}</div>}

        {!message ? (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
              {loading ? 'Sending Instructions...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>Back to Sign In</Link>
          </div>
        )}

        <div className="auth-footer" style={{ marginTop: '24px' }}>
          Remember your password? <Link to="/login">Sign In</Link>
        </div>
      </div>

      <style>{`
        .auth-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .auth-card {
          width: 100%;
          max-width: 440px;
        }
        .auth-header {
          text-align: center;
          margin-bottom: 24px;
        }
        .auth-header h2 {
          font-size: 1.8rem;
          margin-bottom: 8px;
        }
        .auth-header p {
          color: var(--text-muted);
          font-size: 0.95rem;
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
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        .auth-footer {
          text-align: center;
          font-size: 0.9rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
};

export default ForgotPassword;
