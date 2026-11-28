import { useEffect, useState } from 'react';
import { appointmentsAPI, petsAPI, vetsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FaTimes } from 'react-icons/fa';

const TYPES = ['checkup', 'vaccination', 'surgery', 'grooming', 'dental', 'emergency', 'follow-up'];
const STATUSES = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];

const AppointmentModal = ({ appointment, onClose, onSave }) => {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [vets, setVets] = useState([]);
  const [form, setForm] = useState({
    petId: appointment?.pet?._id || '',
    vetId: appointment?.vet?._id || '',
    appointmentDate: appointment?.appointmentDate ? appointment.appointmentDate.split('T')[0] : '',
    appointmentTime: appointment?.appointmentTime || '09:00',
    type: appointment?.type || 'checkup',
    duration: appointment?.duration || 30,
    actualDuration: appointment?.actualDuration || '',
    reason: appointment?.reason || '',
    status: appointment?.status || 'pending',
    notes: appointment?.notes || '',
    diagnosis: appointment?.diagnosis || '',
    prescription: appointment?.prescription || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [petsRes, vetsRes] = await Promise.all([petsAPI.getAll(), vetsAPI.getAll()]);
        setPets(petsRes.data.pets);
        setVets(vetsRes.data.vets);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (appointment) {
        await appointmentsAPI.update(appointment._id, form);
      } else {
        await appointmentsAPI.create(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save appointment');
    } finally {
      setLoading(false);
    }
  };

  const isVetOrAdmin = user.role === 'vet' || user.role === 'admin';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">{appointment ? 'Update Appointment' : 'Book Appointment'}</h2>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            {!appointment && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Select Pet *</label>
                    <select className="form-input" name="petId" value={form.petId} onChange={handleChange} required>
                      <option value="">Choose a pet...</option>
                      {pets.map(p => <option key={p._id} value={p._id}>{p.name} ({p.species})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Select Veterinarian *</label>
                    <select className="form-input" name="vetId" value={form.vetId} onChange={handleChange} required>
                      <option value="">Choose a vet...</option>
                      {vets.map(v => <option key={v._id} value={v.user?._id}>{v.user?.name} - {v.specialization}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Appointment Date *</label>
                    <input className="form-input" name="appointmentDate" type="date" value={form.appointmentDate} onChange={handleChange} required min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Appointment Time *</label>
                    <input className="form-input" name="appointmentTime" type="time" value={form.appointmentTime} onChange={handleChange} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Appointment Type *</label>
                    <select className="form-input" name="type" value={form.type} onChange={handleChange}>
                      {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (minutes)</label>
                    <select className="form-input" name="duration" onChange={handleChange}>
                      <option value="15">15 min</option>
                      <option value="30" selected>30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason for Visit</label>
                  <textarea className="form-input" name="reason" value={form.reason} onChange={handleChange} rows={3} placeholder="Describe the reason..." />
                </div>
              </>
            )}

            {isVetOrAdmin && appointment && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-input" name="status" value={form.status} onChange={handleChange}>
                      {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Actual Pet Time (min)</label>
                    <input className="form-input" name="actualDuration" type="number" min="1" value={form.actualDuration} onChange={handleChange} placeholder="e.g. 25" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Follow-up Date</label>
                    <input className="form-input" name="followUpDate" type="date" onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Diagnosis</label>
                  <textarea className="form-input" name="diagnosis" value={form.diagnosis} onChange={handleChange} rows={2} placeholder="Clinical diagnosis..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Prescription</label>
                  <textarea className="form-input" name="prescription" value={form.prescription} onChange={handleChange} rows={2} placeholder="Medications and instructions..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-input" name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Additional notes..." />
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : appointment ? 'Update' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AppointmentModal;
