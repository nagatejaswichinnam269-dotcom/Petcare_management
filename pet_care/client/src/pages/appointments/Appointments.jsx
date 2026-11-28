import { useEffect, useState } from 'react';
import { appointmentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  FaPlus, FaSearch, FaEdit, FaTimes, FaEye,
  FaCalendarAlt, FaClock, FaCheckCircle, FaUserMd,
  FaPlay, FaStop, FaHourglassHalf
} from 'react-icons/fa';
import { format } from 'date-fns';
import AppointmentModal from './AppointmentModal';
import AppointmentDetailModal from './AppointmentDetailModal';
import SessionStopModal from './SessionStopModal';

const STATUS_TABS = [
  { id: '', label: 'All Bookings' },
  { id: 'in-progress', label: 'In Session ⏱️' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editAppt, setEditAppt] = useState(null);
  const [stopSessionAppt, setStopSessionAppt] = useState(null);

  const fetchAppointments = async () => {
    try {
      const res = await appointmentsAPI.getAll({});
      setAppointments(res.data.appointments || []);
      setFiltered(res.data.appointments || []);
    } catch (err) {
      console.error('Fetch appointments error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchAppointments();
    }
  }, [user?._id]);

  useEffect(() => {
    let data = [...appointments];
    if (statusFilter) {
      data = data.filter(a => a.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(a =>
        a.pet?.name?.toLowerCase().includes(q) ||
        a.vet?.name?.toLowerCase().includes(q) ||
        a.type?.toLowerCase().includes(q) ||
        a.reason?.toLowerCase().includes(q)
      );
    }
    setFiltered(data);
  }, [statusFilter, search, appointments]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this consultation booking?')) return;
    try {
      await appointmentsAPI.cancel(id);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const handleStartSession = async (id) => {
    try {
      await appointmentsAPI.startSession(id);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start session');
    }
  };

  const handleSave = () => {
    setShowModal(false);
    setEditAppt(null);
    fetchAppointments();
  };

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  const isVetOrAdmin = user?.role === 'vet' || user?.role === 'admin';

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {user.role === 'vet' ? 'Clinical Appointments' : user.role === 'admin' ? 'All Practice Appointments' : 'My Pet Bookings'} 📅
          </h1>
          <p className="page-subtitle">
            {appointments.length} scheduled patient care consultation{appointments.length !== 1 ? 's' : ''} with live doctor session tracking
          </p>
        </div>

        {user.role === 'owner' && (
          <button className="btn btn-primary" onClick={() => { setEditAppt(null); setShowModal(true); }}>
            <FaPlus /> Book Consultation
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div className="search-bar" style={{ minWidth: '260px', flex: 1, maxWidth: '400px' }}>
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by pet, vet, or care type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="tabs" style={{ marginBottom: 0 }}>
            {STATUS_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${statusFilter === tab.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <div className="empty-title">No appointments found</div>
          <div className="empty-text">
            {statusFilter
              ? `No consultations currently marked as "${statusFilter}".`
              : 'Book a consultation with a certified practitioner to get started.'}
          </div>
          {user.role === 'owner' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus /> Book Consultation
            </button>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Care Type</th>
                <th>Practitioner</th>
                <th>Scheduled Time</th>
                <th>Status & Pet Time</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(appt => (
                <tr key={appt._id} style={appt.status === 'in-progress' ? { background: 'rgba(82, 121, 111, 0.08)' } : {}}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'var(--bg-card2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        flexShrink: 0
                      }}>
                        {appt.pet?.species === 'cat' ? '🐱' : appt.pet?.species === 'bird' ? '🐦' : '🐶'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{appt.pet?.name || 'Unknown Pet'}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {appt.pet?.species} • {appt.pet?.breed || 'Breed unlisted'}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span style={{
                      display: 'inline-block',
                      textTransform: 'capitalize',
                      fontWeight: 500,
                      color: 'var(--text-secondary)'
                    }}>
                      {appt.type}
                    </span>
                  </td>

                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FaUserMd style={{ color: 'var(--primary-light)', fontSize: '12px' }} />
                      <span style={{ fontWeight: 500 }}>{appt.vet?.name || 'Assigned Vet'}</span>
                    </div>
                  </td>

                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {appt.appointmentDate ? format(new Date(appt.appointmentDate), 'MMM dd, yyyy') : 'Date unassigned'}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FaClock style={{ fontSize: '10px' }} />
                      {appt.appointmentTime || '09:00 AM'}
                    </div>
                  </td>

                  <td>
                    {appt.status === 'in-progress' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span className="badge badge-in-progress">
                          <span className="live-timer-dot" style={{ width: '5px', height: '5px' }} />
                          In Session
                        </span>
                        {appt.sessionStartTime && (
                          <span style={{ fontSize: '10.5px', color: 'var(--primary-light)', fontFamily: 'monospace' }}>
                            Started {format(new Date(appt.sessionStartTime), 'hh:mm a')}
                          </span>
                        )}
                      </div>
                    ) : appt.status === 'completed' ? (
                      <div>
                        <span className="badge badge-completed">
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'currentColor' }} />
                          Completed
                        </span>
                        {appt.actualDuration && (
                          <div style={{ fontSize: '11px', color: 'var(--success)', marginTop: '2px', fontWeight: 600 }}>
                            ⏱️ {appt.actualDuration}m with pet
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className={`badge badge-${appt.status}`}>
                        <span style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          backgroundColor: 'currentColor'
                        }} />
                        {appt.status}
                      </span>
                    )}
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                      {/* Doctor Live Session Controls */}
                      {isVetOrAdmin && appt.status === 'in-progress' && (
                        <button
                          className="btn btn-sm btn-primary"
                          style={{
                            background: 'var(--danger)',
                            borderColor: 'var(--danger)',
                            padding: '4px 10px',
                            fontSize: '11.5px',
                            fontWeight: 700
                          }}
                          onClick={() => setStopSessionAppt(appt)}
                          title="Doctor complete work and stop session"
                        >
                          <FaStop /> Stop Session
                        </button>
                      )}

                      {isVetOrAdmin && ['confirmed', 'pending'].includes(appt.status) && (
                        <button
                          className="btn btn-sm btn-primary"
                          style={{ padding: '4px 10px', fontSize: '11.5px', fontWeight: 600 }}
                          onClick={() => handleStartSession(appt._id)}
                          title="Start consultation session with this pet"
                        >
                          <FaPlay /> Start
                        </button>
                      )}

                      <button
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => setShowDetail(appt)}
                        title="View Clinical Details"
                      >
                        <FaEye />
                      </button>

                      {isVetOrAdmin && (
                        <button
                          className="btn btn-secondary btn-sm btn-icon"
                          onClick={() => { setEditAppt(appt); setShowModal(true); }}
                          title="Update Consultation Status"
                        >
                          <FaEdit />
                        </button>
                      )}

                      {!['completed', 'cancelled', 'in-progress'].includes(appt.status) && (
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          onClick={() => handleCancel(appt._id)}
                          title="Cancel Consultation"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <AppointmentModal
          appointment={editAppt}
          onClose={() => { setShowModal(false); setEditAppt(null); }}
          onSave={handleSave}
        />
      )}

      {showDetail && (
        <AppointmentDetailModal
          appointment={showDetail}
          onClose={() => setShowDetail(null)}
          onUpdate={fetchAppointments}
        />
      )}

      {stopSessionAppt && (
        <SessionStopModal
          appointment={stopSessionAppt}
          onClose={() => setStopSessionAppt(null)}
          onComplete={() => {
            setStopSessionAppt(null);
            fetchAppointments();
          }}
        />
      )}
    </div>
  );
};

export default Appointments;
