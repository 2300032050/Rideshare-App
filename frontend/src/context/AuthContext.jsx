import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('ride_share_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('ride_share_user');
      }
    }
    setLoading(false);
  }, []);

  const loginUser = (userData) => {
    localStorage.setItem('ride_share_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logoutUser = () => {
    localStorage.removeItem('ride_share_user');
    setUser(null);
  };

  const updateProfileState = (newName, newPhone) => {
    if (user) {
      const updated = { ...user, name: newName || user.name, phone: newPhone || user.phone };
      localStorage.setItem('ride_share_user', JSON.stringify(updated));
      setUser(updated);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser, updateProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
