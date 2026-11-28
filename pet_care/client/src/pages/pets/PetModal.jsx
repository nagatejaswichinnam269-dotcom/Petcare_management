import { useState } from 'react';
import { petsAPI } from '../../services/api';
import { FaTimes } from 'react-icons/fa';

const SPECIES = ['dog', 'cat', 'bird', 'rabbit', 'hamster', 'fish', 'reptile', 'other'];

const PetModal = ({ pet, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: pet?.name || '',
    species: pet?.species || 'dog',
    breed: pet?.breed || '',
    age: pet?.age || '',
    gender: pet?.gender || 'male',
    weight: pet?.weight || '',
    color: pet?.color || '',
    microchipId: pet?.microchipId || '',
  });
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => v && formData.append(k, v));
      if (image) formData.append('image', image);

      if (pet) {
        await petsAPI.update(pet._id, formData);
      } else {
        await petsAPI.create(formData);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save pet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{pet ? 'Edit Pet' : 'Add New Pet'} 🐾</h2>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>
        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Pet Name *</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Buddy" />
              </div>
              <div className="form-group">
                <label className="form-label">Species *</label>
                <select className="form-input" name="species" value={form.species} onChange={handleChange}>
                  {SPECIES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Breed</label>
                <input className="form-input" name="breed" value={form.breed} onChange={handleChange} placeholder="e.g. Golden Retriever" />
              </div>
              <div className="form-group">
                <label className="form-label">Age (years) *</label>
                <input className="form-input" name="age" type="number" min="0" value={form.age} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select className="form-input" name="gender" value={form.gender} onChange={handleChange}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-input" name="weight" type="number" step="0.1" min="0" value={form.weight} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Color</label>
                <input className="form-input" name="color" value={form.color} onChange={handleChange} placeholder="e.g. Golden" />
              </div>
              <div className="form-group">
                <label className="form-label">Microchip ID</label>
                <input className="form-input" name="microchipId" value={form.microchipId} onChange={handleChange} placeholder="Optional" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Pet Photo</label>
              <input
                className="form-input"
                type="file"
                accept="image/*"
                onChange={e => setImage(e.target.files[0])}
                style={{ cursor: 'pointer' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : pet ? 'Update Pet' : 'Add Pet'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PetModal;
