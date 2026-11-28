import { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import { FaBars, FaClock, FaShieldAlt } from 'react-icons/fa';

const AppLayout = () => {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const location = useLocation();

  // Real-time ticking clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close sidebar drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const formatClock = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Clinical Dashboard';
    if (path.includes('/pets')) return 'Patient & Pet Records';
    if (path.includes('/appointments')) return 'Appointment Scheduler';
    if (path.includes('/vaccinations')) return 'Immunization Registry';
    if (path.includes('/vets')) return 'Veterinarians & Specialists';
    if (path.includes('/users')) return 'Access Management';
    if (path.includes('/profile')) return 'Account & Security';
    return 'PetCare Telemetry';
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(prev => !prev)}
              aria-label="Toggle Navigation Menu"
            >
              <FaBars />
            </button>
            <div className="topbar-title">
              <span>{getPageTitle()}</span>
            </div>
          </div>

          <div className="topbar-actions">
            {/* Real-time Telemetry Pill */}
            <div className="realtime-telemetry-pill">
              <span className="realtime-beacon" />
              <span>Realtime Telemetry Active</span>
            </div>

            {/* Live Ticking Clock */}
            <div className="topbar-clock">
              <FaClock style={{ fontSize: '11px', color: 'var(--primary-light)' }} />
              <span>{formatClock(currentTime)}</span>
            </div>

            {/* User Quick Chip */}
            <div className="user-quick-chip">
              <div className="user-quick-avatar">{initials}</div>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
