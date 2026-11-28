import { useEffect, useState } from 'react';
import { petsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FaPlus, FaEdit, FaTrash, FaPaw, FaSearch, FaWeight, FaCalendarCheck } from 'react-icons/fa';
import PetModal from './PetModal';

const SPECIES_EMOJI = {
  dog: '🐶', cat: '🐱', bird: '🐦', rabbit: '🐰',
  hamster: '🐹', fish: '🐠', reptile: '🦎', other: '🐾'
};

const SPECIES_TABS = [
  { id: 'all', label: 'All Patients' },
  { id: 'dog', label: 'Dogs 🐶' },
  { id: 'cat', label: 'Cats 🐱' },
  { id: 'bird', label: 'Birds 🐦' },
  { id: 'other', label: 'Other 🐾' },
];

const Pets = () => {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [speciesTab, setSpeciesTab] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editPet, setEditPet] = useState(null);

  const fetchPets = async () => {
    try {
      const res = await petsAPI.getAll();
      setPets(res.data.pets || []);
      setFiltered(res.data.pets || []);
    } catch (err) {
      console.error('Fetch pets error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchPets();
    }
  }, [user?._id]);

  useEffect(() => {
    let result = [...pets];
    if (speciesTab !== 'all') {
      if (speciesTab === 'other') {
        result = result.filter(p => !['dog', 'cat', 'bird'].includes(p.species));
      } else {
        result = result.filter(p => p.species === speciesTab);
      }
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.species?.toLowerCase().includes(q) ||
        p.breed?.toLowerCase().includes(q) ||
        p.owner?.name?.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [search, speciesTab, pets]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name || 'this pet'} from the telemetry registry?`)) return;
    try {
      await petsAPI.delete(id);
      fetchPets();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove pet');
    }
  };

  const handleSave = () => {
    setShowModal(false);
    setEditPet(null);
    fetchPets();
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
          <h1 className="page-title">
            {user.role === 'owner' ? 'My Pets' : 'Patient Roster'} 🐾
          </h1>
          <p className="page-subtitle">
            {pets.length} active animal patient{pets.length !== 1 ? 's' : ''} in telemetry registry
          </p>
        </div>

        {(user.role === 'owner' || user.role === 'admin') && (
          <button className="btn btn-primary" onClick={() => { setEditPet(null); setShowModal(true); }}>
            <FaPlus /> Register New Pet
          </button>
        )}
      </div>

      {/* Filter Row & Species Tabs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
        <div className="filter-row" style={{ marginBottom: 0 }}>
          <div className="search-bar" style={{ minWidth: '280px' }}>
            <FaSearch style={{ color: 'var(--text-muted)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, breed, or species..."
            />
          </div>

          <div className="tabs" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            {SPECIES_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${speciesTab === tab.id ? 'active' : ''}`}
                onClick={() => setSpeciesTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🐾</div>
          <div className="empty-title">No patient records found</div>
          <div className="empty-text">
            {user.role === 'owner'
              ? 'Add your first pet to start tracking vaccinations and appointments in real time.'
              : 'No pets match your current search query.'}
          </div>
          {user.role === 'owner' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus /> Register Pet
            </button>
          )}
        </div>
      ) : (
        <div className="pets-grid">
          {filtered.map(pet => (
            <div key={pet._id} className="pet-card">
              <div className="pet-card-img">
                {pet.image ? (
                  <img
                    src={`http://localhost:5000${pet.image}`}
                    alt={pet.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>{SPECIES_EMOJI[pet.species] || '🐾'}</span>
                )}
              </div>

              <div className="pet-card-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <div className="pet-card-name">{pet.name}</div>
                  <span className="badge badge-confirmed" style={{ fontSize: '10px' }}>
                    {pet.species}
                  </span>
                </div>

                <div className="pet-card-meta">
                  {pet.breed || 'Mixed Breed'} • {pet.age} yr{pet.age !== 1 ? 's' : ''} • {pet.gender}
                </div>

                {/* Patient Telemetry Metrics */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '8px 12px',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  marginBottom: '14px',
                  fontSize: '11.5px',
                  color: 'var(--text-secondary)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <FaWeight style={{ color: 'var(--primary-light)' }} />
                    <span>{pet.weight ? `${pet.weight} kg` : 'Weight unrecorded'}</span>
                  </div>
                  {pet.color && <div>• {pet.color}</div>}
                </div>

                {user.role !== 'owner' && pet.owner && (
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Parent: <strong style={{ color: 'var(--text-secondary)' }}>{pet.owner?.name}</strong>
                  </div>
                )}

                <div className="pet-card-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setEditPet(pet); setShowModal(true); }}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <FaEdit /> Edit Record
                  </button>
                  <button
                    className="btn btn-danger btn-sm btn-icon"
                    onClick={() => handleDelete(pet._id, pet.name)}
                    title="Remove Pet"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <PetModal
          pet={editPet}
          onClose={() => { setShowModal(false); setEditPet(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Pets;
