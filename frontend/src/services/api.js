const API_BASE_URL = 'http://localhost:8080/api';

// Helper to get headers
const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  };
  const storedUser = localStorage.getItem('ride_share_user');
  if (storedUser) {
    const { token } = JSON.parse(storedUser);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Toggle for offline mockup fallback mode (true by default if server connection fails)
let useMock = false;

const request = async (endpoint, options = {}) => {
  if (useMock) {
    return handleMockRequest(endpoint, options);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Something went wrong');
    }

    return await response.json();
  } catch (err) {
    // If backend connection fails, log and fallback to local mock database
    if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
      console.warn(`API connection failed for ${endpoint}. Falling back to Local Mock Database.`);
      useMock = true;
      initializeMockDb();
      return handleMockRequest(endpoint, options);
    }
    throw err;
  }
};

/* ==========================================
   OFFLINE MOCK DATABASE SIMULATOR (FALLBACK)
   ========================================== */

const initializeMockDb = () => {
  if (!localStorage.getItem('mock_users')) {
    localStorage.setItem('mock_users', JSON.stringify([
      { id: 1, name: 'Alice Smith', email: 'alice@rideshare.com', password: 'password123', phone: '+15550101', role: 'RIDER', status: 'ACTIVE' },
      { id: 2, name: 'Bob Johnson', email: 'bob@rideshare.com', password: 'password123', phone: '+15550102', role: 'RIDER', status: 'ACTIVE' },
      { id: 3, name: 'Charlie Brown', email: 'charlie@rideshare.com', password: 'password123', phone: '+15550103', role: 'RIDER', status: 'BLOCKED' },
      { id: 4, name: 'David Miller', email: 'david@rideshare.com', password: 'password123', phone: '+15550104', role: 'DRIVER', status: 'ACTIVE' },
      { id: 5, name: 'Eva Green', email: 'eva@rideshare.com', password: 'password123', phone: '+15550105', role: 'DRIVER', status: 'ACTIVE' },
      { id: 6, name: 'Frank Wright', email: 'frank@rideshare.com', password: 'password123', phone: '+15550106', role: 'DRIVER', status: 'ACTIVE' },
      { id: 7, name: 'Admin Master', email: 'admin@rideshare.com', password: 'password123', phone: '+15550100', role: 'ADMIN', status: 'ACTIVE' }
    ]));
  }
  if (!localStorage.getItem('mock_drivers')) {
    localStorage.setItem('mock_drivers', JSON.stringify([
      { id: 1, userId: 4, licenseNumber: 'DL-89723512', vehicleType: 'Sedan', vehicleNumber: 'TX-77A-9988', status: 'APPROVED', isAvailable: true, currentLatitude: 40.7128, currentLongitude: -74.0060 },
      { id: 2, userId: 5, licenseNumber: 'DL-65239104', vehicleType: 'SUV', vehicleNumber: 'CA-55B-1122', status: 'APPROVED', isAvailable: true, currentLatitude: 34.0522, currentLongitude: -118.2437 },
      { id: 3, userId: 6, licenseNumber: 'DL-11223344', vehicleType: 'Sedan', vehicleNumber: 'NY-44C-5566', status: 'PENDING', isAvailable: false, currentLatitude: 40.7306, currentLongitude: -73.9352 }
    ]));
  }
  if (!localStorage.getItem('mock_rides')) {
    localStorage.setItem('mock_rides', JSON.stringify([
      { id: 1, riderId: 1, driverId: 4, pickupLocation: 'Times Square, New York, NY', destination: 'Central Park, New York, NY', pickupLatitude: 40.7580, pickupLongitude: -73.9855, destinationLatitude: 40.7851, destinationLongitude: -73.9683, fare: 18.50, status: 'COMPLETED', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 25 * 60 * 1000).toISOString() },
      { id: 2, riderId: 2, driverId: 5, pickupLocation: 'LAX Airport, Los Angeles, CA', destination: 'Santa Monica Pier, Los Angeles, CA', pickupLatitude: 33.9416, pickupLongitude: -118.4085, destinationLatitude: 34.0100, destinationLongitude: -118.4962, fare: 32.75, status: 'COMPLETED', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 40 * 60 * 1000).toISOString() },
      { id: 3, riderId: 1, driverId: 4, pickupLocation: 'Empire State Building, NY', destination: 'Brooklyn Bridge, NY', pickupLatitude: 40.7484, pickupLongitude: -73.9857, destinationLatitude: 40.7061, destinationLongitude: -73.9969, fare: 22.00, status: 'CANCELLED', createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() }
    ]));
  }
  if (!localStorage.getItem('mock_payments')) {
    localStorage.setItem('mock_payments', JSON.stringify([
      { id: 1, rideId: 1, amount: 18.50, status: 'COMPLETED', paymentMethod: 'CARD', createdAt: new Date().toISOString() },
      { id: 2, rideId: 2, amount: 32.75, status: 'COMPLETED', paymentMethod: 'UPI', createdAt: new Date().toISOString() }
    ]));
  }
  if (!localStorage.getItem('mock_ratings')) {
    localStorage.setItem('mock_ratings', JSON.stringify([
      { id: 1, rideId: 1, ratingValue: 5, comments: 'Great driver! Prompt and polite.', ratedBy: 'RIDER' },
      { id: 2, rideId: 2, ratingValue: 4, comments: 'Smooth ride, but route had heavy traffic.', ratedBy: 'RIDER' }
    ]));
  }
};

const handleMockRequest = (endpoint, options) => {
  initializeMockDb();
  const getMockData = (key) => JSON.parse(localStorage.getItem(key));
  const setMockData = (key, data) => localStorage.setItem(key, JSON.stringify(data));
  
  const body = options.body ? JSON.parse(options.body) : null;
  const loggedInUser = JSON.parse(localStorage.getItem('ride_share_user'));

  // Auth Operations
  if (endpoint === '/auth/register') {
    const users = getMockData('mock_users');
    if (users.find(u => u.email === body.email)) {
      throw new Error('Email already exists!');
    }
    const newUser = {
      id: users.length + 1,
      name: body.name,
      email: body.email,
      password: body.password,
      phone: body.phone,
      role: body.role.toUpperCase(),
      status: 'ACTIVE'
    };
    users.push(newUser);
    setMockData('mock_users', users);

    if (newUser.role === 'DRIVER') {
      const drivers = getMockData('mock_drivers');
      drivers.push({
        id: drivers.length + 1,
        userId: newUser.id,
        licenseNumber: 'PENDING_' + newUser.id,
        vehicleType: 'Sedan',
        vehicleNumber: 'PENDING_' + newUser.id,
        status: 'PENDING',
        isAvailable: false,
        currentLatitude: 0,
        currentLongitude: 0
      });
      setMockData('mock_drivers', drivers);
    }
    return { message: 'User registered successfully!', userId: newUser.id };
  }

  if (endpoint === '/auth/login') {
    const users = getMockData('mock_users');
    const user = users.find(u => u.email === body.email && u.password === body.password);
    if (!user) {
      throw new Error('Invalid email or password!');
    }
    if (user.status === 'BLOCKED') {
      throw new Error('Your account has been blocked by the Administrator!');
    }
    return {
      token: 'mock-jwt-token-xyz-12345',
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };
  }

  if (endpoint === '/auth/forgot-password') {
    const users = getMockData('mock_users');
    const user = users.find(u => u.email === body.email);
    if (!user) throw new Error('Email address not found!');
    return { message: 'Password reset instructions sent to your email!' };
  }

  // Rider Operations
  if (endpoint === '/rides/estimate') {
    const latDistance = Math.abs(body.pickupLatitude - body.destinationLatitude);
    const lonDistance = Math.abs(body.pickupLongitude - body.destinationLongitude);
    const distanceKm = Math.round((latDistance + lonDistance) * 111.0 * 100.0) / 100.0;
    return {
      distanceKm,
      fareSedan: (5.00 + distanceKm * 1.50).toFixed(2),
      fareSUV: (8.00 + distanceKm * 2.20).toFixed(2),
      fareBike: (2.50 + distanceKm * 0.80).toFixed(2)
    };
  }

  if (endpoint === '/rides/book') {
    const rides = getMockData('mock_rides');
    const newRide = {
      id: rides.length + 1,
      riderId: loggedInUser.id,
      driverId: null,
      pickupLocation: body.pickupLocation,
      destination: body.destination,
      pickupLatitude: body.pickupLatitude,
      pickupLongitude: body.pickupLongitude,
      destinationLatitude: body.destinationLatitude,
      destinationLongitude: body.destinationLongitude,
      fare: parseFloat(body.fare),
      status: 'REQUESTED',
      createdAt: new Date().toISOString()
    };
    rides.push(newRide);
    setMockData('mock_rides', rides);
    return newRide;
  }

  if (endpoint.startsWith('/rides/') && endpoint.endsWith('/cancel')) {
    const rideId = parseInt(endpoint.split('/')[2]);
    const rides = getMockData('mock_rides');
    const ride = rides.find(r => r.id === rideId);
    if (!ride) throw new Error('Ride not found');
    ride.status = 'CANCELLED';
    setMockData('mock_rides', rides);
    return ride;
  }

  if (endpoint === '/rides/rider/history') {
    const rides = getMockData('mock_rides');
    const users = getMockData('mock_users');
    const riderRides = rides.filter(r => r.riderId === loggedInUser.id);
    
    // Attach driver names to rides
    return riderRides.map(r => {
      const driverUser = r.driverId ? users.find(u => u.id === r.driverId) : null;
      return {
        ...r,
        driver: driverUser ? { name: driverUser.name, phone: driverUser.phone } : null
      };
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  if (endpoint === '/rides/rider/profile') {
    const users = getMockData('mock_users');
    const user = users.find(u => u.id === loggedInUser.id);
    if (body.name) user.name = body.name;
    if (body.phone) user.phone = body.phone;
    setMockData('mock_users', users);
    return user;
  }

  if (endpoint.startsWith('/rides/')) {
    const rideId = parseInt(endpoint.split('/')[2]);
    const rides = getMockData('mock_rides');
    const users = getMockData('mock_users');
    const ride = rides.find(r => r.id === rideId);
    if (!ride) throw new Error('Ride not found');

    const driverUser = ride.driverId ? users.find(u => u.id === ride.driverId) : null;
    return {
      ...ride,
      driver: driverUser ? { name: driverUser.name, phone: driverUser.phone } : null
    };
  }

  // Driver Operations
  if (endpoint === '/drivers/profile') {
    const drivers = getMockData('mock_drivers');
    const driver = drivers.find(d => d.userId === loggedInUser.id);
    if (!driver) throw new Error('Driver profile not found');
    
    if (options.method === 'PUT') {
      if (body.name) {
        const users = getMockData('mock_users');
        const user = users.find(u => u.id === loggedInUser.id);
        user.name = body.name;
        user.phone = body.phone;
        setMockData('mock_users', users);
      }
      if (body.vehicleType) driver.vehicleType = body.vehicleType;
      if (body.vehicleNumber) driver.vehicleNumber = body.vehicleNumber;
      if (body.licenseNumber) driver.licenseNumber = body.licenseNumber;
      if (body.isAvailable !== undefined) driver.isAvailable = body.isAvailable;
      if (body.currentLatitude !== undefined) driver.currentLatitude = body.currentLatitude;
      if (body.currentLongitude !== undefined) driver.currentLongitude = body.currentLongitude;
      setMockData('mock_drivers', drivers);
    }
    return driver;
  }

  if (endpoint === '/drivers/license') {
    const drivers = getMockData('mock_drivers');
    const driver = drivers.find(d => d.userId === loggedInUser.id);
    driver.licenseNumber = body.licenseNumber;
    driver.vehicleType = body.vehicleType;
    driver.vehicleNumber = body.vehicleNumber;
    driver.status = 'PENDING';
    setMockData('mock_drivers', drivers);
    return driver;
  }

  if (endpoint === '/drivers/requests') {
    const rides = getMockData('mock_rides');
    const users = getMockData('mock_users');
    const requested = rides.filter(r => r.status === 'REQUESTED');
    return requested.map(r => {
      const riderUser = users.find(u => u.id === r.riderId);
      return {
        ...r,
        rider: { name: riderUser.name, phone: riderUser.phone }
      };
    });
  }

  if (endpoint.startsWith('/drivers/rides/') && endpoint.endsWith('/accept')) {
    const rideId = parseInt(endpoint.split('/')[4]);
    const rides = getMockData('mock_rides');
    const ride = rides.find(r => r.id === rideId);
    if (ride.status !== 'REQUESTED') throw new Error('Ride already accepted');
    
    ride.status = 'ACCEPTED';
    ride.driverId = loggedInUser.id;
    setMockData('mock_rides', rides);

    const drivers = getMockData('mock_drivers');
    const driver = drivers.find(d => d.userId === loggedInUser.id);
    driver.isAvailable = false;
    setMockData('mock_drivers', drivers);

    return ride;
  }

  if (endpoint.startsWith('/drivers/rides/') && endpoint.endsWith('/start')) {
    const rideId = parseInt(endpoint.split('/')[4]);
    const rides = getMockData('mock_rides');
    const ride = rides.find(r => r.id === rideId);
    ride.status = 'STARTED';
    setMockData('mock_rides', rides);
    return ride;
  }

  if (endpoint.startsWith('/drivers/rides/') && endpoint.endsWith('/complete')) {
    const rideId = parseInt(endpoint.split('/')[4]);
    const rides = getMockData('mock_rides');
    const ride = rides.find(r => r.id === rideId);
    ride.status = 'COMPLETED';
    ride.completedAt = new Date().toISOString();
    setMockData('mock_rides', rides);

    const payments = getMockData('mock_payments');
    payments.push({
      id: payments.length + 1,
      rideId: ride.id,
      amount: ride.fare,
      status: 'COMPLETED',
      paymentMethod: 'CASH',
      createdAt: new Date().toISOString()
    });
    setMockData('mock_payments', payments);

    const drivers = getMockData('mock_drivers');
    const driver = drivers.find(d => d.userId === loggedInUser.id);
    driver.isAvailable = true;
    setMockData('mock_drivers', drivers);

    return ride;
  }

  if (endpoint === '/drivers/earnings') {
    const rides = getMockData('mock_rides');
    const ratings = getMockData('mock_ratings');
    const driverRides = rides.filter(r => r.driverId === loggedInUser.id && r.status === 'COMPLETED');
    
    const totalEarnings = driverRides.reduce((sum, r) => sum + r.fare, 0);
    const rideIds = driverRides.map(r => r.id);
    const driverRatings = ratings.filter(rt => rideIds.includes(rt.rideId));
    const averageRating = driverRatings.length > 0
      ? Math.round((driverRatings.reduce((sum, r) => sum + r.ratingValue, 0) / driverRatings.length) * 10) / 10
      : 5.0;

    return {
      totalEarnings,
      totalRides: driverRides.length,
      averageRating
    };
  }

  if (endpoint === '/drivers/history') {
    const rides = getMockData('mock_rides');
    const users = getMockData('mock_users');
    const driverRides = rides.filter(r => r.driverId === loggedInUser.id);
    return driverRides.map(r => {
      const riderUser = users.find(u => u.id === r.riderId);
      return {
        ...r,
        rider: { name: riderUser.name, phone: riderUser.phone }
      };
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Admin Operations
  if (endpoint === '/admin/dashboard') {
    const users = getMockData('mock_users');
    const rides = getMockData('mock_rides');
    const payments = getMockData('mock_payments');

    const totalRiders = users.filter(u => u.role === 'RIDER').length;
    const totalDrivers = users.filter(u => u.role === 'DRIVER').length;
    const totalRides = rides.length;
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    return { totalRiders, totalDrivers, totalRides, totalRevenue };
  }

  if (endpoint === '/admin/users') {
    return getMockData('mock_users');
  }

  if (endpoint.startsWith('/admin/users/') && endpoint.endsWith('/block')) {
    const userId = parseInt(endpoint.split('/')[3]);
    const users = getMockData('mock_users');
    const user = users.find(u => u.id === userId);
    user.status = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    setMockData('mock_users', users);
    return user;
  }

  if (endpoint === '/admin/drivers/pending') {
    const drivers = getMockData('mock_drivers');
    const users = getMockData('mock_users');
    const pending = drivers.filter(d => d.status === 'PENDING');
    return pending.map(d => {
      const u = users.find(usr => usr.id === d.userId);
      return { ...d, user: u };
    });
  }

  if (endpoint.startsWith('/admin/drivers/') && endpoint.endsWith('/approve')) {
    const driverId = parseInt(endpoint.split('/')[3]);
    const approve = options.method === 'PUT' && options.body && JSON.parse(options.body).approve;
    const drivers = getMockData('mock_drivers');
    const driver = drivers.find(d => d.id === driverId);
    driver.status = approve ? 'APPROVED' : 'REJECTED';
    if (approve) driver.isAvailable = true;
    setMockData('mock_drivers', drivers);
    return driver;
  }

  if (endpoint === '/admin/rides') {
    const rides = getMockData('mock_rides');
    const users = getMockData('mock_users');
    return rides.map(r => {
      const rider = users.find(u => u.id === r.riderId);
      const driver = r.driverId ? users.find(u => u.id === r.driverId) : null;
      return {
        ...r,
        rider: { name: rider.name },
        driver: driver ? { name: driver.name } : null
      };
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  if (endpoint === '/admin/analytics/revenue') {
    return getMockData('mock_payments');
  }

  throw new Error(`Endpoint ${endpoint} not supported in mock mode`);
};

/* ==========================================
   EXPORTED API SERVICE INTERFACE
   ========================================== */

const api = {
  // Auth
  register: (name, email, password, phone, role) => 
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone, role })
    }),

  login: (email, password) => 
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  forgotPassword: (email) => 
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),

  // Rider
  getFareEstimate: (pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude) => 
    request('/rides/estimate', {
      method: 'POST',
      body: JSON.stringify({ pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude })
    }),

  bookRide: (pickupLocation, destination, pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude, fare) => 
    request('/rides/book', {
      method: 'POST',
      body: JSON.stringify({ pickupLocation, destination, pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude, fare })
    }),

  cancelRide: (rideId) => 
    request(`/rides/${rideId}/cancel`, {
      method: 'PUT'
    }),

  getRideDetails: (rideId) => 
    request(`/rides/${rideId}`),

  getRiderHistory: () => 
    request('/rides/rider/history'),

  updateRiderProfile: (name, phone) => 
    request('/rides/rider/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, phone })
    }),

  // Driver
  getDriverProfile: () => 
    request('/drivers/profile'),

  updateDriverProfile: (details) => 
    request('/drivers/profile', {
      method: 'PUT',
      body: JSON.stringify(details)
    }),

  uploadDriverLicense: (licenseNumber, vehicleType, vehicleNumber) => 
    request('/drivers/license', {
      method: 'PUT',
      body: JSON.stringify({ licenseNumber, vehicleType, vehicleNumber })
    }),

  getDriverRequests: () => 
    request('/drivers/requests'),

  acceptRide: (rideId) => 
    request(`/drivers/rides/${rideId}/accept`, {
      method: 'PUT'
    }),

  startRide: (rideId) => 
    request(`/drivers/rides/${rideId}/start`, {
      method: 'PUT'
    }),

  completeRide: (rideId) => 
    request(`/drivers/rides/${rideId}/complete`, {
      method: 'PUT'
    }),

  getDriverEarnings: () => 
    request('/drivers/earnings'),

  getDriverHistory: () => 
    request('/drivers/history'),

  // Admin
  getAdminDashboardStats: () => 
    request('/admin/dashboard'),

  getAdminUsers: () => 
    request('/admin/users'),

  toggleUserBlock: (userId) => 
    request(`/admin/users/${userId}/block`, {
      method: 'PUT'
    }),

  getPendingDrivers: () => 
    request('/admin/drivers/pending'),

  approveDriver: (driverId, approve) => 
    request(`/admin/drivers/${driverId}/approve?approve=${approve}`, {
      method: 'PUT',
      body: JSON.stringify({ approve })
    }),

  getAdminRides: () => 
    request('/admin/rides'),

  getRevenueAnalytics: () => 
    request('/admin/analytics/revenue')
};

export default api;
