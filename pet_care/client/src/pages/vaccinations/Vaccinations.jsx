import { useEffect, useState } from 'react';
import { vaccinationsAPI, petsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaSyringe, FaCalendarAlt, FaUserMd } from 'react-icons/fa';
import { format } from 'date-fns';
import VaccinationModal from './VaccinationModal';

const Vaccinations = () => {
  const { user } = useAuth();
  const [vaccinations, setVaccinations] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [pets, setPets] = useState([]);
  const [search, setSearch] = useState('');
  const [petFilter, setPetFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editVacc, setEditVacc] = useState(null);

  const fetchData = async () => {
    try {
      const [vaccRes, petsRes] = await Promise.all([
        vaccinationsAPI.getAll(petFilter ? { petId: petFilter } : {}),
        petsAPI.getAll()
      ]);
      setVaccinations(vaccRes.data.vaccinations || []);
      setFiltered(vaccRes.data.vaccinations || []);
      setPets(petsRes.data.pets || []);
    } catch (err) {
      console.error('Fetch vaccination data error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchData();
    }
  }, [petFilter, user?._id]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(vaccinations.filter(v =>
      v.vaccineName?.toLowerCase().includes(q) ||
      v.pet?.name?.toLowerCase().includes(q) ||
      v.administeredBy?.name?.toLowerCase().includes(q)
    ));
  }, [search, vaccinations]);

  const handleDelete = async (id, vaccineName) => {
    if (!window.confirm(`Delete immunization record for "${vaccineName || 'this dose'}"?`)) return;
    try {
      await vaccinationsAPI.delete(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete record');
    }
  };

  const getStatus = (nextDueDate) => {
    if (!nextDueDate) return { label: 'Up to date', class: 'badge-completed' };
    const daysLeft = Math.ceil((new Date(nextDueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return { label: `${Math.abs(daysLeft)}d Overdue`, class: 'badge-overdue' };
    if (daysLeft <= 30) return { label: `Due in ${daysLeft}d`, class: 'badge-pending' };
    return { label: 'Protected', class: 'badge-completed' };
  };

  const handleSave = () => {
    setShowModal(false);
    setEditVacc(null);
    fetchData();
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Immunization Registry 💉</h1>
          <p className="page-subtitle">
            {filtered.length} verified vaccine record{filtered.length !== 1 ? 's' : ''} on file
          </p>
        </div>

        {(user.role === 'vet' || user.role === 'admin') && (
          <button className="btn btn-primary" onClick={() => { setEditVacc(null); setShowModal(true); }}>
            <FaPlus /> Log Vaccine Administration
          </button>
        )}
      </div>

      <div className="filter-row">
        <div className="search-bar" style={{ minWidth: '280px' }}>
          <FaSearch style={{ color: 'var(--text-muted)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by vaccine, pet, or practitioner..."
          />
        </div>

        <select
          className="form-input"
          style={{ width: 'auto', minWidth: '180px' }}
          value={petFilter}
          onChange={e => setPetFilter(e.target.value)}
        >
          <option value="">All Patients ({pets.length})</option>
          {pets.map(p => (
            <option key={p._id} value={p._id}>
              {p.name} ({p.species})
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💉</div>
          <div className="empty-title">No vaccination records found</div>
          <div className="empty-text">
            Immunization entries and vaccine booster schedules will be displayed here in real time.
          </div>
          {(user.role === 'vet' || user.role === 'admin') && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus /> Log Vaccine
            </button>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Vaccine Compound</th>
                <th>Administered Date</th>
                <th>Next Booster Due</th>
                <th>Status</th>
                <th>Administered By</th>
                {(user.role === 'vet' || user.role === 'admin') && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => {
                const status = getStatus(v.nextDueDate);
                return (
                  <tr key={v._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          background: 'var(--bg-card2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px'
                        }}>
                          {v.pet?.species === 'cat' ? '🐱' : v.pet?.species === 'bird' ? '🐦' : '🐶'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v.pet?.name || 'Unknown Pet'}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{v.pet?.species}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v.vaccineName}</div>
                      {v.batchNumber && (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Batch: {v.batchNumber}
                        </div>
                      )}
                    </td>

                    <td>
                      <div style={{ fontWeight: 500 }}>
                        {v.vaccinationDate ? format(new Date(v.vaccinationDate), 'MMM dd, yyyy') : '—'}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 500, color: status.class === 'badge-overdue' ? 'var(--danger)' : 'var(--text-primary)' }}>
                        {v.nextDueDate ? format(new Date(v.nextDueDate), 'MMM dd, yyyy') : 'No booster scheduled'}
                      </div>
                    </td>

                    <td>
                      <span className={`badge ${status.class}`}>
                        <span style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          backgroundColor: 'currentColor'
                        }} />
                        {status.label}
                      </span>
                    </td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                        <FaUserMd style={{ color: 'var(--primary-light)', fontSize: '11px' }} />
                        <span>{v.administeredBy?.name || 'Clinic Staff'}</span>
                      </div>
                    </td>

                    {(user.role === 'vet' || user.role === 'admin') && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn btn-secondary btn-sm btn-icon"
                            onClick={() => { setEditVacc(v); setShowModal(true); }}
                            title="Edit Record"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => handleDelete(v._id, v.vaccineName)}
                            title="Delete Record"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <VaccinationModal
          vaccination={editVacc}
          pets={pets}
          onClose={() => { setShowModal(false); setEditVacc(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Vaccinations;
