import React from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import BookRide from './BookRide';
import DriverDashboard from './DriverDashboard';
import AdminDashboard from './AdminDashboard';

const Home = () => {
  const { user } = useAuth();

  const renderContent = () => {
    switch (user?.role) {
      case 'RIDER':
        return <BookRide />;
      case 'DRIVER':
        return <DriverDashboard />;
      case 'ADMIN':
        return <AdminDashboard />;
      default:
        return <div style={{ padding: '24px' }}>Invalid Role or Session Expired</div>;
    }
  };

  return (
    <div className="home-layout">
      <Navbar />
      <div className="main-container">
        <Sidebar />
        <main className="content-area">
          {renderContent()}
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

        @media (max-width: 768px) {
          .content-area {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
