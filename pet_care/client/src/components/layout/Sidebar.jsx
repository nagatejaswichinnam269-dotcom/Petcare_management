import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaPaw, FaTachometerAlt, FaDog, FaCalendarAlt,
  FaSyringe, FaUserMd, FaUsers, FaSignOutAlt, FaCog, FaTimes
} from 'react-icons/fa';

const navItems = {
  owner: [
    { to: '/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/pets', icon: <FaDog />, label: 'My Pets' },
    { to: '/appointments', icon: <FaCalendarAlt />, label: 'Appointments' },
    { to: '/vaccinations', icon: <FaSyringe />, label: 'Vaccinations' },
    { to: '/vets', icon: <FaUserMd />, label: 'Find Vets' },
  ],
  vet: [
    { to: '/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/appointments', icon: <FaCalendarAlt />, label: 'Appointments' },
    { to: '/vaccinations', icon: <FaSyringe />, label: 'Vaccinations' },
    { to: '/vets', icon: <FaUserMd />, label: 'Vet Profiles' },
    { to: '/profile', icon: <FaCog />, label: 'My Profile' },
  ],
  admin: [
    { to: '/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/pets', icon: <FaDog />, label: 'All Pets' },
    { to: '/appointments', icon: <FaCalendarAlt />, label: 'Appointments' },
    { to: '/vaccinations', icon: <FaSyringe />, label: 'Vaccinations' },
    { to: '/vets', icon: <FaUserMd />, label: 'Veterinarians' },
    { to: '/users', icon: <FaUsers />, label: 'Users' },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = navItems[user?.role] || navItems.owner;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'mobile-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-brand">
            <div className="logo-icon"><FaPaw /></div>
            <div className="logo-text-wrap">
              <span className="logo-text">PetCare</span>
              <span className="logo-tag">Clinical OS</span>
            </div>
          </div>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close Navigation">
            <FaTimes />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Navigation Hub</div>
          {items.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleNavClick}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Real-Time Telemetry Node Box */}
        <div className="sidebar-telemetry-box">
          <div className="telemetry-row">
            <span className="telemetry-row-label">Node Status</span>
            <span className="telemetry-row-val">● Synchronized</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-row-label">Clinical Ping</span>
            <span className="telemetry-row-val">18 ms</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-row-label">Protocol</span>
            <span className="telemetry-row-val">v2.4 Telemetry</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Sign Out">
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
