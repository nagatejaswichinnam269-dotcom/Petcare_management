import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaPhone, FaMapMarkerAlt, FaShieldAlt, FaKey, FaCheckCircle } from 'react-icons/fa';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      setProfileMsg({ type: 'success', text: 'Profile information updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      return setPwdMsg({ type: 'error', text: 'New passwords do not match' });
    }
    if (pwdForm.newPassword.length < 6) {
      return setPwdMsg({ type: 'error', text: 'Password must be at least 6 characters' });
    }
    setPwdLoading(true);
    setPwdMsg({ type: '', text: '' });
    try {
      await authAPI.changePassword({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
      setPwdMsg({ type: 'success', text: 'Password updated successfully.' });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Account & Security ⚙️</h1>
          <p className="page-subtitle">Manage personal profile details and clinical security credentials</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* User Card & Security Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{
              width: '84px',
              height: '84px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 700,
              margin: '0 auto 16px',
              color: '#fff',
              border: '1px solid var(--border)'
            }}>
              {initials}
            </div>

            <div style={{ fontFamily: 'Outfit', fontSize: '18px', fontWeight: 700, marginBottom: '4px', color: 'var(--text-primary)' }}>
              {user?.name}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <span className={`badge badge-${user?.role}`}>
                ● {user?.role}
              </span>
            </div>

            <div style={{
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '14px',
              background: 'var(--bg-input)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              textAlign: 'left'
            }}>
              <div>📧 <strong>Email:</strong> {user?.email}</div>
              <div>📞 <strong>Phone:</strong> {user?.phone || 'Not provided'}</div>
              <div>📍 <strong>Address:</strong> {user?.address || 'Not provided'}</div>
            </div>
          </div>

          {/* Security Telemetry Badge */}
          <div className="card" style={{ padding: '18px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FaShieldAlt style={{ color: 'var(--primary-light)' }} /> Security & Encryption Telemetry
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Account Status:</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Verified & Active</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Session Security:</span>
                <span style={{ color: 'var(--text-secondary)' }}>256-bit TLS Encrypted</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Data Isolation:</span>
                <span style={{ color: 'var(--text-secondary)' }}>Role Protected (RBAC)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile & Password Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div className="card">
            <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, marginBottom: '18px', fontSize: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaUser style={{ color: 'var(--primary-light)' }} /> Personal Details
            </h3>

            {profileMsg.text && (
              <div className={profileMsg.type === 'success' ? 'success-msg' : 'error-msg'}>{profileMsg.text}</div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>

              <div className="form-group">
                <label className="form-label">Registered Email</label>
                <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone Contact</label>
                  <input className="form-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1-555-0199" />
                </div>
                <div className="form-group">
                  <label className="form-label">Practice or Residential Address</label>
                  <input className="form-input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="City, Street" />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={profileLoading}>
                  {profileLoading ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, marginBottom: '18px', fontSize: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaKey style={{ color: 'var(--accent)' }} /> Security Credentials
            </h3>

            {pwdMsg.text && (
              <div className={pwdMsg.type === 'success' ? 'success-msg' : 'error-msg'}>{pwdMsg.text}</div>
            )}

            <form onSubmit={handlePwdSubmit}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input className="form-input" type="password" value={pwdForm.currentPassword} onChange={e => setPwdForm(p => ({ ...p, currentPassword: e.target.value }))} required />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-input" type="password" value={pwdForm.newPassword} onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input className="form-input" type="password" value={pwdForm.confirmPassword} onChange={e => setPwdForm(p => ({ ...p, confirmPassword: e.target.value }))} required />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={pwdLoading}>
                  {pwdLoading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
