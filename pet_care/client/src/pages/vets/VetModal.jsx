import { useState } from 'react';
import { vetsAPI } from '../../services/api';
import { FaTimes } from 'react-icons/fa';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const VetModal = ({ profile, onClose, onSave }) => {
  const [form, setForm] = useState({
    specialization: profile?.specialization || '',
    licenseNumber: profile?.licenseNumber || '',
    experience: profile?.experience || '',
    availableDays: profile?.availableDays || [],
    availableHours: profile?.availableHours || { start: '09:00', end: '17:00' },
    consultationFee: profile?.consultationFee || '',
    bio: profile?.bio || '',
    isAcceptingPatients: profile?.isAcceptingPatients !== false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter(d => d !== day)
        : [...prev.availableDays, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (profile) {
        await vetsAPI.updateProfile(form);
      } else {
        await vetsAPI.createProfile(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">{profile ? 'Edit Vet Profile' : 'Create Vet Profile'} 👨‍⚕️</h2>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <input className="form-input" name="specialization" value={form.specialization} onChange={handleChange} required placeholder="e.g. Small Animal Surgery" />
              </div>
              <div className="form-group">
                <label className="form-label">License Number *</label>
                <input className="form-input" name="licenseNumber" value={form.licenseNumber} onChange={handleChange} required placeholder="e.g. VET-2024-001" disabled={!!profile} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Years of Experience *</label>
                <input className="form-input" name="experience" type="number" min="0" value={form.experience} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Consultation Fee ($)</label>
                <input className="form-input" name="consultationFee" type="number" min="0" value={form.consultationFee} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Available From</label>
                <input className="form-input" type="time" value={form.availableHours.start} onChange={e => setForm(prev => ({ ...prev, availableHours: { ...prev.availableHours, start: e.target.value } }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Available Until</label>
                <input className="form-input" type="time" value={form.availableHours.end} onChange={e => setForm(prev => ({ ...prev, availableHours: { ...prev.availableHours, end: e.target.value } }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Available Days</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {DAYS.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${form.availableDays.includes(day) ? 'var(--primary)' : 'var(--border)'}`,
                      background: form.availableDays.includes(day) ? 'rgba(99,102,241,0.2)' : 'var(--glass)',
                      color: form.availableDays.includes(day) ? 'var(--primary-light)' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-input" name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="Brief professional bio..." />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isAcceptingPatients} onChange={e => setForm(prev => ({ ...prev, isAcceptingPatients: e.target.checked }))} />
                <span className="form-label" style={{ margin: 0 }}>Currently accepting new patients</span>
              </label>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : profile ? 'Update Profile' : 'Create Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VetModal;
