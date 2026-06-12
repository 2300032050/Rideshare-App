import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import StarRating from '../components/StarRating';

const BookRide = () => {
  // Booking States: 'IDLE', 'ESTIMATING', 'BOOKING', 'REQUESTED', 'ACCEPTED', 'STARTED', 'COMPLETED', 'RATED'
  const [step, setStep] = useState('IDLE');
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [estimates, setEstimates] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState('Sedan');
  const [currentRide, setCurrentRide] = useState(null);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Map Animation Coordinates
  const canvasRef = useRef(null);
  const [routeCoords, setRouteCoords] = useState({
    pickup: { x: 120, y: 280 },
    destination: { x: 380, y: 100 },
    driver: { x: 50, y: 50 }
  });
  
  // Animation loop variables
  const animationFrameId = useRef(null);
  const progressRef = useRef(0);

  // Pre-configured locations for easy coordinate lookup
  const locationsList = {
    'Times Square, New York': { lat: 40.7580, lng: -73.9855, x: 100, y: 320 },
    'Central Park, New York': { lat: 40.7851, lng: -73.9683, x: 280, y: 120 },
    'LAX Airport, Los Angeles': { lat: 33.9416, lng: -118.4085, x: 80, y: 280 },
    'Santa Monica Pier, LA': { lat: 34.0100, lng: -118.4962, x: 340, y: 150 },
    'Wall Street, New York': { lat: 40.7074, lng: -74.0113, x: 150, y: 380 },
    'SoHo, New York': { lat: 40.7233, lng: -74.0030, x: 220, y: 260 },
    'Empire State Building, NY': { lat: 40.7484, lng: -73.9857, x: 180, y: 220 },
    'Brooklyn Bridge, NY': { lat: 40.7061, lng: -73.9969, x: 300, y: 340 }
  };

  // Populate coordinates when locations are typed or selected
  const handleEstimate = async (e) => {
    e.preventDefault();
    if (!pickup || !destination) {
      setError('Please enter both pickup and destination locations');
      return;
    }

    setError('');
    setLoading(true);

    // Get mock coords or randomize if custom text is typed
    const startLoc = locationsList[pickup] || { lat: 40.7128 + Math.random()*0.02, lng: -74.0060 + Math.random()*0.02, x: 100 + Math.random()*100, y: 250 + Math.random()*100 };
    const endLoc = locationsList[destination] || { lat: 40.7580 - Math.random()*0.02, lng: -73.9857 - Math.random()*0.02, x: 250 + Math.random()*150, y: 80 + Math.random()*100 };

    setRouteCoords({
      pickup: { x: startLoc.x, y: startLoc.y },
      destination: { x: endLoc.x, y: endLoc.y },
      driver: { x: startLoc.x - 60, y: startLoc.y + 40 } // Spawn driver nearby
    });

    try {
      const data = await api.getFareEstimate(startLoc.lat, startLoc.lng, endLoc.lat, endLoc.lng);
      setEstimates(data);
      setStep('ESTIMATING');
    } catch (err) {
      setError(err.message || 'Failed to estimate fare');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    if (!estimates) return;
    setLoading(true);
    setError('');

    const fare = selectedVehicle === 'Sedan' ? estimates.fareSedan : selectedVehicle === 'SUV' ? estimates.fareSUV : estimates.fareBike;
    const startLoc = locationsList[pickup] || { lat: 40.7128, lng: -74.0060 };
    const endLoc = locationsList[destination] || { lat: 40.7580, lng: -73.9857 };

    try {
      const ride = await api.bookRide(pickup, destination, startLoc.lat, startLoc.lng, endLoc.lat, endLoc.lng, fare);
      setCurrentRide(ride);
      setStep('REQUESTED');
      progressRef.current = 0;
    } catch (err) {
      setError(err.message || 'Failed to book ride');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!currentRide) return;
    setLoading(true);
    try {
      await api.cancelRide(currentRide.id);
      setStep('IDLE');
      setCurrentRide(null);
      setEstimates(null);
    } catch (err) {
      setError(err.message || 'Failed to cancel ride');
    } finally {
      setLoading(false);
    }
  };

  // Poll ride status (simulates checking backend updates)
  useEffect(() => {
    let interval;
    if (step === 'REQUESTED' || step === 'ACCEPTED' || step === 'STARTED') {
      interval = setInterval(async () => {
        try {
          const updatedRide = await api.getRideDetails(currentRide.id);
          setCurrentRide(updatedRide);
          
          if (updatedRide.status === 'ACCEPTED' && step === 'REQUESTED') {
            setStep('ACCEPTED');
          } else if (updatedRide.status === 'STARTED' && step === 'ACCEPTED') {
            setStep('STARTED');
          } else if (updatedRide.status === 'COMPLETED' && step === 'STARTED') {
            setStep('COMPLETED');
          } else if (updatedRide.status === 'CANCELLED') {
            setStep('IDLE');
            setError('The ride was cancelled.');
            setCurrentRide(null);
          }
        } catch (err) {
          console.error('Error fetching ride status', err);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [step, currentRide]);

  // Handle Mock simulation sequence (in offline fallback mode)
  useEffect(() => {
    // If we've booked and are requesting, let's simulate a driver accepting after 6 seconds in mock mode
    let t1, t2, t3;
    const isMock = localStorage.getItem('ride_share_user') && JSON.parse(localStorage.getItem('ride_share_user')).token === 'mock-jwt-token-xyz-12345';
    
    if (isMock && step === 'REQUESTED') {
      t1 = setTimeout(() => {
        // Automatically accept requested ride
        const mockRides = JSON.parse(localStorage.getItem('mock_rides'));
        const activeRide = mockRides.find(r => r.id === currentRide.id);
        if (activeRide) {
          activeRide.status = 'ACCEPTED';
          activeRide.driverId = 4; // Assign David Miller
          localStorage.setItem('mock_rides', JSON.stringify(mockRides));
        }
      }, 5000);
    }
    
    if (isMock && step === 'ACCEPTED') {
      t2 = setTimeout(() => {
        const mockRides = JSON.parse(localStorage.getItem('mock_rides'));
        const activeRide = mockRides.find(r => r.id === currentRide.id);
        if (activeRide) {
          activeRide.status = 'STARTED';
          localStorage.setItem('mock_rides', JSON.stringify(mockRides));
        }
      }, 5000);
    }
    
    if (isMock && step === 'STARTED') {
      t3 = setTimeout(() => {
        const mockRides = JSON.parse(localStorage.getItem('mock_rides'));
        const activeRide = mockRides.find(r => r.id === currentRide.id);
        if (activeRide) {
          activeRide.status = 'COMPLETED';
          activeRide.completedAt = new Date().toISOString();
          localStorage.setItem('mock_rides', JSON.stringify(mockRides));

          const mockPayments = JSON.parse(localStorage.getItem('mock_payments')) || [];
          mockPayments.push({
            id: mockPayments.length + 1,
            rideId: activeRide.id,
            amount: activeRide.fare,
            status: 'COMPLETED',
            paymentMethod: 'CASH',
            createdAt: new Date().toISOString()
          });
          localStorage.setItem('mock_payments', JSON.stringify(mockPayments));
        }
      }, 8000);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [step, currentRide]);

  // Canvas Map Rendering and Animations
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Grid streets
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 2;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // 2. Draw route path if estimating or booked
      if (step !== 'IDLE') {
        ctx.beginPath();
        ctx.strokeStyle = 'var(--primary)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 3;
        ctx.moveTo(routeCoords.pickup.x, routeCoords.pickup.y);
        ctx.lineTo(routeCoords.destination.x, routeCoords.destination.y);
        ctx.stroke();
        ctx.setLineDash([]); // Reset
      }

      // 3. Draw Pins
      if (step !== 'IDLE') {
        // Pickup Pin (Blue)
        ctx.beginPath();
        ctx.arc(routeCoords.pickup.x, routeCoords.pickup.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = 'var(--secondary)';
        ctx.shadowColor = 'var(--secondary-glow)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.font = 'bold 10px Outfit';
        ctx.fillText('A', routeCoords.pickup.x - 3, routeCoords.pickup.y + 3);

        // Destination Pin (Purple)
        ctx.beginPath();
        ctx.arc(routeCoords.destination.x, routeCoords.destination.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = 'var(--primary)';
        ctx.shadowColor = 'var(--primary-glow)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.fillText('B', routeCoords.destination.x - 3, routeCoords.destination.y + 3);
        ctx.shadowBlur = 0; // Reset
      }

      // 4. Draw Driver Car Icon (simulated movement)
      if (step === 'ACCEPTED' || step === 'STARTED') {
        const dx = routeCoords.driver.x;
        const dy = routeCoords.driver.y;

        ctx.beginPath();
        ctx.arc(dx, dy, 10, 0, 2 * Math.PI);
        ctx.fillStyle = 'var(--warning)';
        ctx.fill();
        
        // Draw cute car shape
        ctx.fillStyle = 'var(--bg-main)';
        ctx.fillRect(dx - 6, dy - 3, 12, 6);
        ctx.fillStyle = 'white';
        ctx.fillRect(dx - 3, dy - 2, 4, 4);

        // Text tag
        ctx.fillStyle = 'var(--text-main)';
        ctx.font = '10px Outfit';
        ctx.fillText('Driver', dx - 14, dy - 14);
      }
    };

    // Animate Driver Coordinates
    const animate = () => {
      let speed = 0.005;
      if (step === 'ACCEPTED') {
        // Driver moves from initial spawn point towards pickup
        const dx = routeCoords.pickup.x - routeCoords.driver.x;
        const dy = routeCoords.pickup.y - routeCoords.driver.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 5) {
          setRouteCoords(prev => ({
            ...prev,
            driver: {
              x: prev.driver.x + (dx / dist) * 1.5,
              y: prev.driver.y + (dy / dist) * 1.5
            }
          }));
        }
      } else if (step === 'STARTED') {
        // Driver moves from pickup towards destination
        const dx = routeCoords.destination.x - routeCoords.pickup.x;
        const dy = routeCoords.destination.y - routeCoords.pickup.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (progressRef.current < 1) {
          progressRef.current += speed;
          setRouteCoords(prev => ({
            ...prev,
            driver: {
              x: prev.pickup.x + dx * progressRef.current,
              y: prev.pickup.y + dy * progressRef.current
            }
          }));
        }
      }

      render();
      animationFrameId.current = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationFrameId.current);
  }, [step, routeCoords]);

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // In our simplified app, rating is simulated and succeeded locally
    setTimeout(() => {
      setStep('RATED');
      setLoading(false);
      // Reset
      setPickup('');
      setDestination('');
      setEstimates(null);
    }, 1000);
  };

  return (
    <div className="book-ride-container animate-fade-in">
      <div className="layout-grid">
        {/* Left Side: Ride control panel */}
        <div className="control-panel">
          {step === 'IDLE' && (
            <div className="card">
              <h3>Where are you heading?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>Enter details below for an instant ride estimation</p>
              
              {error && <div className="error-alert" style={{ marginBottom: '16px' }}>{error}</div>}

              <form onSubmit={handleEstimate} className="ride-form">
                <div className="form-group">
                  <label>Pickup Location</label>
                  <input
                    type="text"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="e.g. Times Square, New York"
                    list="locations"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Destination Location</label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Central Park, New York"
                    list="locations"
                    required
                  />
                </div>

                <datalist id="locations">
                  {Object.keys(locationsList).map(l => <option key={l} value={l} />)}
                </datalist>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                  {loading ? 'Finding route...' : 'Get Fare Estimate'}
                </button>
              </form>
            </div>
          )}

          {step === 'ESTIMATING' && estimates && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3>Choose a Ride</h3>
                <span className="badge badge-requested">{estimates.distanceKm} km</span>
              </div>

              <div className="vehicle-options">
                <div className={`vehicle-option ${selectedVehicle === 'Sedan' ? 'active' : ''}`} onClick={() => setSelectedVehicle('Sedan')}>
                  <div className="vehicle-icon">🚗</div>
                  <div className="vehicle-info">
                    <h4>Ride Sedan</h4>
                    <p>Comfortable everyday sedan</p>
                  </div>
                  <div className="vehicle-price">${estimates.fareSedan}</div>
                </div>

                <div className={`vehicle-option ${selectedVehicle === 'SUV' ? 'active' : ''}`} onClick={() => setSelectedVehicle('SUV')}>
                  <div className="vehicle-icon">🚙</div>
                  <div className="vehicle-info">
                    <h4>Ride SUV</h4>
                    <p>Spacious, perfect for groups</p>
                  </div>
                  <div className="vehicle-price">${estimates.fareSUV}</div>
                </div>

                <div className={`vehicle-option ${selectedVehicle === 'Bike' ? 'active' : ''}`} onClick={() => setSelectedVehicle('Bike')}>
                  <div className="vehicle-icon">🏍️</div>
                  <div className="vehicle-info">
                    <h4>Ride Bike</h4>
                    <p>Fast, traffic-avoiding transit</p>
                  </div>
                  <div className="vehicle-price">${estimates.fareBike}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button onClick={() => setStep('IDLE')} className="btn btn-outline" style={{ flex: 1 }}>Back</button>
                <button onClick={handleBook} className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                  {loading ? 'Requesting...' : 'Request Ride'}
                </button>
              </div>
            </div>
          )}

          {(step === 'REQUESTED' || step === 'ACCEPTED' || step === 'STARTED') && (
            <div className="card">
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div className="pulsing-circle"></div>
                <h3 style={{ textTransform: 'capitalize' }}>Ride Status: {step.toLowerCase()}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '6px' }}>
                  {step === 'REQUESTED' && 'Waiting for nearby drivers to accept...'}
                  {step === 'ACCEPTED' && 'Driver is en-route to your pickup location'}
                  {step === 'STARTED' && 'On trip: Heading to your destination'}
                </p>
              </div>

              <div className="ride-summary">
                <div className="summary-row">
                  <span>Pickup:</span>
                  <strong>{pickup}</strong>
                </div>
                <div className="summary-row">
                  <span>Destination:</span>
                  <strong>{destination}</strong>
                </div>
                {currentRide?.driver && (
                  <div className="driver-card">
                    <div className="driver-avatar">🤵</div>
                    <div style={{ flex: 1 }}>
                      <h4>{currentRide.driver.name}</h4>
                      <p>{currentRide.driver.phone || 'Driver Partner'}</p>
                    </div>
                  </div>
                )}
                <div className="summary-row price">
                  <span>Total Fare:</span>
                  <strong>${currentRide?.fare || '0.00'}</strong>
                </div>
              </div>

              {(step === 'REQUESTED' || step === 'ACCEPTED') && (
                <button onClick={handleCancel} className="btn btn-danger" style={{ width: '100%', marginTop: '24px' }} disabled={loading}>
                  Cancel Booking
                </button>
              )}
            </div>
          )}

          {step === 'COMPLETED' && (
            <div className="card">
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ fontSize: '3rem' }}>🎉</div>
                <h3>Ride Completed!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>You have arrived at your destination.</p>
              </div>

              <form onSubmit={handleRatingSubmit} className="rating-form">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Rate your Experience</label>
                  <StarRating rating={rating} onChange={setRating} interactive={true} />
                </div>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label>Add a comment</label>
                  <textarea
                    rows="3"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Provide feedback on the ride..."
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Rating'}
                </button>
              </form>
            </div>
          )}

          {step === 'RATED' && (
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', color: 'var(--success)' }}>✔️</div>
              <h3>Thank You!</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '12px 0 24px 0' }}>Your feedback has been submitted successfully.</p>
              <button onClick={() => setStep('IDLE')} className="btn btn-primary" style={{ width: '100%' }}>Book Another Ride</button>
            </div>
          )}
        </div>

        {/* Right Side: Visual Map Simulation */}
        <div className="map-panel card" style={{ padding: '8px', overflow: 'hidden' }}>
          <div className="map-header">
            <span>Simulation Map Radar</span>
            <div className="map-badge">GPS Enabled</div>
          </div>
          <canvas
            ref={canvasRef}
            width={480}
            height={400}
            style={{ width: '100%', height: '100%', display: 'block', background: 'rgba(0,0,0,0.2)', borderRadius: '14px' }}
          />
        </div>
      </div>

      <style>{`
        .book-ride-container {
          max-width: 1100px;
          margin: 0 auto;
        }
        .layout-grid {
          display: grid;
          grid-template-columns: 420px 1fr;
          gap: 32px;
        }
        .ride-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .vehicle-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }
        .vehicle-option {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: rgba(255,255,255,0.02);
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .vehicle-option:hover {
          border-color: rgba(255,255,255,0.15);
          background: rgba(255,255,255,0.04);
        }
        .vehicle-option.active {
          border-color: var(--primary);
          background: rgba(263, 85, 65, 0.08);
          box-shadow: 0 0 12px var(--primary-glow);
        }
        .vehicle-icon {
          font-size: 1.8rem;
        }
        .vehicle-info {
          flex: 1;
        }
        .vehicle-info h4 {
          font-size: 0.95rem;
          margin-bottom: 2px;
        }
        .vehicle-info p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .vehicle-price {
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--text-main);
        }
        .pulsing-circle {
          width: 50px;
          height: 50px;
          background: var(--primary);
          border-radius: 50%;
          margin: 0 auto 16px auto;
          box-shadow: 0 0 0 0 var(--primary-glow);
          animation: pulse 1.5s infinite ease-out;
        }
        @keyframes pulse {
          0% { transform: scale(0.9); box-shadow: 0 0 0 0 var(--primary-glow); }
          70% { transform: scale(1.1); box-shadow: 0 0 0 15px rgba(263, 85, 65, 0); }
          100% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(263, 85, 65, 0); }
        }
        .ride-summary {
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          padding: 16px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          font-size: 0.9rem;
        }
        .summary-row:last-child {
          border-bottom: none;
        }
        .summary-row span {
          color: var(--text-muted);
        }
        .summary-rowstrong {
          color: var(--text-main);
        }
        .summary-row.price {
          border-top: 1px solid var(--border-light);
          margin-top: 8px;
          padding-top: 12px;
          font-size: 1rem;
        }
        .summary-row.price strong {
          color: var(--secondary);
          font-size: 1.2rem;
        }
        .driver-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .driver-avatar {
          font-size: 1.8rem;
          background: rgba(255,255,255,0.05);
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .driver-card h4 {
          font-size: 0.95rem;
          margin-bottom: 2px;
        }
        .driver-card p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .map-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 420px;
        }
        .map-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          font-size: 0.85rem;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border-light);
        }
        .map-badge {
          background: rgba(145, 80, 45, 0.15);
          color: var(--success);
          padding: 2px 8px;
          border-radius: 50px;
          font-weight: 700;
          font-size: 0.7rem;
        }
        
        @media (max-width: 992px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default BookRide;
