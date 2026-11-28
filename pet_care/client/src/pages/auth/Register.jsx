import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaPaw, FaUser, FaEnvelope, FaLock, FaPhone, FaMapMarkerAlt,
  FaUserMd, FaCheck, FaEye, FaEyeSlash, FaStethoscope,
  FaCalendarAlt, FaSyringe, FaShieldAlt, FaNotesMedical, FaClock
} from 'react-icons/fa';

const ROLES = [
  {
    id: 'owner',
    title: 'Pet Owner',
    tag: 'Pet Parent',
    desc: 'Manage your pets, track vaccines & book appointments',
    icon: FaPaw,
    accent: 'var(--primary)'
  },
  {
    id: 'vet',
    title: 'Veterinarian',
    tag: 'Licensed Pro',
    desc: 'Consult patients, manage bookings & clinical logs',
    icon: FaUserMd,
    accent: 'var(--secondary)'
  }
];

const OWNER_FEATURES = [
  {
    icon: FaPaw,
    title: 'Comprehensive Pet Records',
    desc: 'Store pet profiles, breeds, age, weight, and photo galleries in one place.'
  },
  {
    icon: FaCalendarAlt,
    title: 'Hassle-Free Appointments',
    desc: 'Browse certified vets, select available hours, and book instant visits.'
  },
  {
    icon: FaSyringe,
    title: 'Vaccination Lifecycle',
    desc: 'Keep track of past vaccinations and get reminders for upcoming doses.'
  }
];

const VET_FEATURES = [
  {
    icon: FaStethoscope,
    title: 'Clinical Practice Hub',
    desc: 'Receive appointment requests and update patient visit statuses in real time.'
  },
  {
    icon: FaNotesMedical,
    title: 'Digital Treatment Logs',
    desc: 'Create vaccination records and record consultation diagnostics securely.'
  },
  {
    icon: FaClock,
    title: 'Working Schedule Control',
    desc: 'Set your consultation hours, working days, and consultation fees.'
  }
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'owner',
    phone: '',
    address: '',
    specialization: '',
    licenseNumber: '',
    experience: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const getPasswordStrength = () => {
    const pwd = form.password;
    if (!pwd) return { percent: 0, text: '', color: 'transparent' };
    if (pwd.length < 6) return { percent: 30, text: 'Weak', color: 'var(--danger)' };
    if (pwd.length < 10) return { percent: 65, text: 'Moderate', color: 'var(--warning)' };
    return { percent: 100, text: 'Strong', color: 'var(--success)' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      return setError('Password must contain at least 6 characters');
    }
    if (form.role === 'vet' && form.experience && isNaN(Number(form.experience))) {
      return setError('Years of experience must be a valid number');
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />

      <div className="auth-split-card">
        <div className="auth-hero-panel">
          <div>
            <div className="auth-logo" style={{ justifyContent: 'flex-start', marginBottom: '24px' }}>
              <div className="logo-icon"><FaPaw /></div>
              <span className="logo-text">PetCare</span>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', lineHeight: '1.25', marginBottom: '10px' }}>
              {form.role === 'owner' ? 'Caring for your beloved companions made simple' : 'Empowering modern veterinary medical practice'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.5' }}>
              {form.role === 'owner'
                ? 'Create your free account today to connect with certified doctors and manage every aspect of your pet health.'
                : 'Join our veterinary network to receive client appointments, record treatments, and grow your practice.'}
            </p>

            <div className="hero-feature-list">
              {(form.role === 'owner' ? OWNER_FEATURES : VET_FEATURES).map((f, idx) => {
                const IconComponent = f.icon;
                return (
                  <div key={idx} className="hero-feature-item">
                    <div className="hero-feature-icon">
                      <IconComponent />
                    </div>
                    <div>
                      <div className="hero-feature-title">{f.title}</div>
                      <div className="hero-feature-desc">{f.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hero-footer-badge">
            <FaShieldAlt style={{ fontSize: '16px', flexShrink: 0 }} />
            <span>Secure &amp; Role-Protected Access • Free Registration</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <div style={{ marginBottom: '20px' }}>
            <h1 className="auth-title" style={{ textAlign: 'left', fontSize: '24px' }}>Create Account</h1>
            <p className="auth-subtitle" style={{ textAlign: 'left', marginBottom: '16px' }}>
              Select whether you are joining as a Pet Parent or a Veterinarian
            </p>

            <div className="role-selector-improvised">
              {ROLES.map((r) => {
                const RoleIcon = r.icon;
                const isSelected = form.role === r.id;
                return (
                  <div
                    key={r.id}
                    className={`role-card-pro ${isSelected ? 'selected' : ''}`}
                    onClick={() => setForm(prev => ({ ...prev, role: r.id }))}
                  >
                    <div className="role-card-header">
                      <div className="role-card-icon-wrap">
                        <RoleIcon />
                      </div>
                      <div className="role-badge-pill">{r.tag}</div>
                    </div>
                    <div className="role-card-title">{r.title}</div>
                    <div className="role-card-desc">{r.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <div className="search-bar" style={{ minWidth: 0 }}>
                  <FaUser style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={form.role === 'vet' ? 'Dr. Sarah Connor' : 'Alice Johnson'}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="search-bar" style={{ minWidth: 0 }}>
                  <FaPhone style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555 123 4567"
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div className="search-bar">
                <FaEnvelope style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={form.role === 'vet' ? 'vet.sarah@clinic.com' : 'alice@example.com'}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <div className="search-bar">
                <FaLock style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(prev => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {form.password && (
                <div className="password-strength-wrap">
                  <div className="password-strength-bar">
                    <div
                      className="password-strength-fill"
                      style={{ width: `${strength.percent}%`, backgroundColor: strength.color }}
                    />
                  </div>
                  <span className="password-strength-label" style={{ color: strength.color }}>
                    {strength.text}
                  </span>
                </div>
              )}
            </div>

            {form.role === 'vet' && (
              <div className="vet-section-box">
                <div className="vet-section-title">
                  <FaStethoscope /> Professional Medical Details
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '12px' }}>Specialization</label>
                    <div className="search-bar" style={{ minWidth: 0, height: '38px' }}>
                      <input
                        name="specialization"
                        value={form.specialization}
                        onChange={handleChange}
                        placeholder="e.g. Surgery, Canine Health"
                      />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '12px' }}>License Number</label>
                    <div className="search-bar" style={{ minWidth: 0, height: '38px' }}>
                      <input
                        name="licenseNumber"
                        value={form.licenseNumber}
                        onChange={handleChange}
                        placeholder="e.g. VET-2024-998"
                      />
                    </div>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '12px' }}>Years of Experience</label>
                  <div className="search-bar" style={{ height: '38px' }}>
                    <input
                      name="experience"
                      type="number"
                      min="0"
                      value={form.experience}
                      onChange={handleChange}
                      placeholder="e.g. 5"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">City / Address</label>
              <div className="search-bar">
                <FaMapMarkerAlt style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder={form.role === 'vet' ? 'Clinic location or street address' : 'Your home address'}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '13px',
                marginTop: '6px',
                fontSize: '14px',
                fontWeight: '700'
              }}
              disabled={loading}
            >
              {loading ? (
                'Creating Account...'
              ) : (
                <>
                  <FaCheck style={{ marginRight: '6px' }} />
                  {form.role === 'vet' ? 'Register as Veterinarian' : 'Register as Pet Owner'}
                </>
              )}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in here</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
