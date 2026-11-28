import { useState } from 'react';
import { vaccinationsAPI } from '../../services/api';
import { FaTimes } from 'react-icons/fa';

const VaccinationModal = ({ vaccination: vacc, pets, onClose, onSave }) => {
  const [form, setForm] = useState({
    petId: vacc?.pet?._id || '',
    ownerId: vacc?.owner?._id || '',
    vaccineName: vacc?.vaccineName || '',
    vaccineType: vacc?.vaccineType || 'core',
    dateAdministered: vacc?.dateAdministered ? vacc.dateAdministered.split('T')[0] : new Date().toISOString().split('T')[0],
    nextDueDate: vacc?.nextDueDate ? vacc.nextDueDate.split('T')[0] : '',
    batchNumber: vacc?.batchNumber || '',
    manufacturer: vacc?.manufacturer || '',
    notes: vacc?.notes || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handlePetChange = (e) => {
    const petId = e.target.value;
    const pet = pets.find(p => p._id === petId);
    setForm(prev => ({ ...prev, petId, ownerId: pet?.owner?._id || pet?.owner || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (vacc) {
        await vaccinationsAPI.update(vacc._id, form);
      } else {
        await vaccinationsAPI.create(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{vacc ? 'Edit' : 'Add'} Vaccination Record 💉</h2>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            {!vacc && (
              <div className="form-group">
                <label className="form-label">Select Pet *</label>
                <select className="form-input" value={form.petId} onChange={handlePetChange} required>
                  <option value="">Choose a pet...</option>
                  {pets.map(p => <option key={p._id} value={p._id}>{p.name} ({p.species})</option>)}
                </select>
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Vaccine Name *</label>
                <input className="form-input" name="vaccineName" value={form.vaccineName} onChange={handleChange} required placeholder="e.g. Rabies" />
              </div>
              <div className="form-group">
                <label className="form-label">Vaccine Type</label>
                <select className="form-input" name="vaccineType" value={form.vaccineType} onChange={handleChange}>
                  <option value="core">Core</option>
                  <option value="non-core">Non-Core</option>
                  <option value="lifestyle">Lifestyle</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date Administered *</label>
                <input className="form-input" name="dateAdministered" type="date" value={form.dateAdministered} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Next Due Date *</label>
                <input className="form-input" name="nextDueDate" type="date" value={form.nextDueDate} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Batch Number</label>
                <input className="form-input" name="batchNumber" value={form.batchNumber} onChange={handleChange} placeholder="Optional" />
              </div>
              <div className="form-group">
                <label className="form-label">Manufacturer</label>
                <input className="form-input" name="manufacturer" value={form.manufacturer} onChange={handleChange} placeholder="Optional" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-input" name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any additional notes..." />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : vacc ? 'Update' : 'Add Record'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VaccinationModal;
