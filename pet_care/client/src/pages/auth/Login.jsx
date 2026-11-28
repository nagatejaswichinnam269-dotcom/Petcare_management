import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaPaw, FaEnvelope, FaLock, FaEye, FaEyeSlash,
  FaShieldAlt, FaHeartbeat, FaStethoscope, FaUserShield
} from 'react-icons/fa';

const DEMO_ACCOUNTS = [
  {
    role: 'owner',
    title: 'Pet Parent',
    desc: 'Patient care & booking',
    email: 'alice@example.com',
    password: 'owner123',
    icon: FaPaw,
  },
  {
    role: 'vet',
    title: 'Veterinarian',
    desc: 'Clinical logs & consults',
    email: 'sarah@petcare.com',
    password: 'vet1234',
    icon: FaStethoscope,
  },
  {
    role: 'admin',
    title: 'Clinic Admin',
    desc: 'System & user oversight',
    email: 'admin@petcare.com',
    password: 'admin123',
    icon: FaUserShield,
  },
];

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleQuickSelect = (acc) => {
    setForm({ email: acc.email, password: acc.password });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />

      <div className="auth-split-card">
        {/* Left Hero Panel (Calm Real-Time Telemetry) */}
        <div className="auth-hero-panel">
          <div>
            <div className="sidebar-logo-brand" style={{ marginBottom: '28px' }}>
              <div className="logo-icon"><FaPaw /></div>
              <div className="logo-text-wrap">
                <span className="logo-text">PetCare</span>
                <span className="logo-tag">Clinical Telemetry OS</span>
              </div>
            </div>

            <h2 style={{
              fontFamily: 'Outfit',
              fontSize: '28px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1.25,
              marginBottom: '12px'
            }}>
              Restful Care.<br />Real-time Precision.
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              A unified, calm operational platform for pet parents, clinical veterinarians, and practice managers.
            </p>

            <div className="hero-feature-list">
              <div className="hero-feature-item">
                <div className="hero-feature-icon"><FaHeartbeat /></div>
                <div>
                  <div className="hero-feature-title">Real-Time Patient Stream</div>
                  <div className="hero-feature-desc">Continuous telemetry monitoring and clinical scheduling across all patient files.</div>
                </div>
              </div>

              <div className="hero-feature-item">
                <div className="hero-feature-icon"><FaShieldAlt /></div>
                <div>
                  <div className="hero-feature-title">Protected Medical Records</div>
                  <div className="hero-feature-desc">HIPAA & Vet-Spec compliant immunization history and cryptographic verification.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-footer-badge">
            <span className="realtime-beacon" />
            <span>● Live Clinical Telemetry Network: Operational (24ms)</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-form-panel">
          <h1 className="auth-title">Welcome to PetCare</h1>
          <p className="auth-subtitle">Sign in to your clinical management console</p>

          {/* Quick Demo Access Buttons */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              marginBottom: '8px'
            }}>
              ⚡ Quick Demo Sign-in
            </div>
            <div className="demo-role-grid">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const isSelected = form.email === acc.email;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    className="demo-role-card"
                    onClick={() => handleQuickSelect(acc)}
                    style={{
                      borderColor: isSelected ? 'var(--primary-light)' : 'var(--border)',
                      background: isSelected ? 'var(--primary-tint)' : 'var(--bg-input)'
                    }}
                  >
                    <Icon className="demo-role-icon" style={{ color: isSelected ? 'var(--primary-light)' : 'var(--text-secondary)' }} />
                    <span className="demo-role-title">{acc.title}</span>
                    <span className="demo-role-desc">{acc.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="search-bar">
                <FaEnvelope style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@clinic.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="search-bar">
                <FaLock style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(prev => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  <span>Authenticating...</span>
                </>
              ) : (
                'Sign In to Console'
              )}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account? <Link to="/register">Create a new account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
