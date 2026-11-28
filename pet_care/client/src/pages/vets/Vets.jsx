import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { vetsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  FaSearch, FaStar, FaStarHalfAlt, FaRegStar,
  FaUserMd, FaPlus, FaEdit, FaCalendarAlt, FaCheck, FaClock, FaCertificate
} from 'react-icons/fa';
import VetModal from './VetModal';
import UsersTable from './UsersTable';

const Stars = ({ rating }) => {
  return (
    <div className="rating">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className="star">
          {rating >= i ? <FaStar /> : rating >= i - 0.5 ? <FaStarHalfAlt /> : <FaRegStar />}
        </span>
      ))}
      <span style={{ color: 'var(--text-muted)', marginLeft: '4px', fontSize: '12px', fontWeight: 600 }}>
        ({rating.toFixed(1)})
      </span>
    </div>
  );
};

const Vets = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [vets, setVets] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [myProfile, setMyProfile] = useState(null);
  const [activeTab, setActiveTab] = useState(location.pathname.includes('/users') ? 'users' : 'vets');

  useEffect(() => {
    if (location.pathname.includes('/users')) {
      setActiveTab('users');
    }
  }, [location.pathname]);

  const fetchVets = async () => {
    try {
      const res = user.role === 'admin' ? await vetsAPI.getAllAdmin() : await vetsAPI.getAll();
      setVets(res.data.vets || []);
      setFiltered(res.data.vets || []);
    } catch (err) {
      console.error('Fetch vets error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyProfile = async () => {
    if (user.role !== 'vet') return;
    try {
      const res = await vetsAPI.getMyProfile();
      setMyProfile(res.data.profile);
    } catch (err) {
      setMyProfile(null);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchVets();
      fetchMyProfile();
    }
  }, [user?._id, user?.role]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(vets.filter(v =>
      v.user?.name?.toLowerCase().includes(q) ||
      v.specialization?.toLowerCase().includes(q) ||
      v.bio?.toLowerCase().includes(q)
    ));
  }, [search, vets]);

  const handleSave = () => {
    setShowModal(false);
    fetchVets();
    fetchMyProfile();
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
          <h1 className="page-title">Veterinary Practitioners 👨‍⚕️</h1>
          <p className="page-subtitle">
            {vets.length} certified veterinarian{vets.length !== 1 ? 's' : ''} available on the clinical network
          </p>
        </div>

        {user.role === 'vet' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            {myProfile ? <><FaEdit /> Edit Practice Profile</> : <><FaPlus /> Register Practice Profile</>}
          </button>
        )}
      </div>

      {user.role === 'admin' && (
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'vets' ? 'active' : ''}`}
            onClick={() => setActiveTab('vets')}
          >
            Veterinarian Profiles
          </button>
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Access & Users Directory
          </button>
        </div>
      )}

      {activeTab === 'users' && user.role === 'admin' ? (
        <UsersTable />
      ) : (
        <>
          <div className="filter-row">
            <div className="search-bar" style={{ minWidth: '300px' }}>
              <FaSearch style={{ color: 'var(--text-muted)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by physician name, specialty, bio..."
              />
            </div>
          </div>

          {user.role === 'vet' && myProfile && (
            <div className="card" style={{ marginBottom: '24px', borderColor: 'var(--border-hover)', background: 'var(--bg-card2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div className="vet-avatar">
                  {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span className="vet-name">{user.name}</span>
                    <span className="badge badge-vet">Your Active Profile</span>
                  </div>
                  <div className="vet-spec">{myProfile.specialization}</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {myProfile.experience} years exp • ${myProfile.consultationFee} consult fee • {myProfile.availableDays?.join(', ')}
                  </div>
                </div>
                <Stars rating={myProfile.rating || 0} />
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👨‍⚕️</div>
              <div className="empty-title">No practitioners found</div>
              <div className="empty-text">No veterinarians currently match your search criteria.</div>
            </div>
          ) : (
            <div className="vets-grid">
              {filtered.map(vet => (
                <div key={vet._id} className="vet-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div className="vet-avatar">
                      {vet.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || <FaUserMd />}
                    </div>
                    <div>
                      <div className="vet-name">{vet.user?.name}</div>
                      <div className="vet-spec">{vet.specialization}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Stars rating={vet.rating || 0} />
                    <span style={{
                      fontSize: '11px',
                      color: 'var(--primary-light)',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <FaCertificate style={{ fontSize: '10px' }} /> Licensed
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '12.5px',
                    color: 'var(--text-secondary)',
                    padding: '10px 12px',
                    background: 'var(--bg-input)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)'
                  }}>
                    <div>🎓 {vet.experience} year{vet.experience !== 1 ? 's' : ''} clinical experience</div>
                    <div>💰 ${vet.consultationFee} standard consultation fee</div>
                    {vet.availableDays?.length > 0 && (
                      <div>📅 {vet.availableDays.slice(0, 3).join(', ')}{vet.availableDays.length > 3 ? '...' : ''}</div>
                    )}
                    <div>🕐 {vet.availableHours?.start || '09:00'} - {vet.availableHours?.end || '17:00'}</div>
                  </div>

                  {vet.bio && (
                    <div style={{
                      fontSize: '12.5px',
                      color: 'var(--text-muted)',
                      lineHeight: 1.5,
                      borderTop: '1px solid var(--border-light)',
                      paddingTop: '10px'
                    }}>
                      {vet.bio.length > 110 ? vet.bio.slice(0, 110) + '...' : vet.bio}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', gap: '10px' }}>
                    <span className={`badge ${vet.isAcceptingPatients ? 'badge-confirmed' : 'badge-cancelled'}`}>
                      {vet.isAcceptingPatients ? '● Accepting Patients' : '● Closed Schedule'}
                    </span>

                    {user.role === 'owner' && vet.isAcceptingPatients && (
                      <Link to="/appointments" className="btn btn-primary btn-sm">
                        <FaCalendarAlt style={{ fontSize: '11px' }} /> Book Visit
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {showModal && user.role === 'vet' && (
        <VetModal profile={myProfile} onClose={() => setShowModal(false)} onSave={handleSave} />
      )}
    </div>
  );
};

export default Vets;
