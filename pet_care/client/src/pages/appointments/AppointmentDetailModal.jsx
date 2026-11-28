import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI } from '../../services/api';
import {
  FaTimes, FaPaw, FaUserMd, FaCalendarAlt, FaClock,
  FaPlay, FaStop, FaCheckCircle, FaHourglassHalf
} from 'react-icons/fa';
import { format } from 'date-fns';
import SessionStopModal from './SessionStopModal';

const SPECIES_EMOJI = { dog: '🐶', cat: '🐱', bird: '🐦', rabbit: '🐰', hamster: '🐹', fish: '🐠', reptile: '🦎', other: '🐾' };

const AppointmentDetailModal = ({ appointment: appt, onClose, onUpdate }) => {
  const { user } = useAuth();
  const [showStopModal, setShowStopModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [liveSeconds, setLiveSeconds] = useState(0);

  // Live timer for in-progress session
  useEffect(() => {
    if (appt?.status !== 'in-progress' || !appt?.sessionStartTime) return;
    const start = new Date(appt.sessionStartTime).getTime();

    const tick = () => {
      setLiveSeconds(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [appt?.status, appt?.sessionStartTime]);

  if (!appt) return null;

  const isAssignedDoctor = (user?.role === 'vet' && (appt.vet?._id === user._id || appt.vet === user._id)) || user?.role === 'admin';

  const formatElapsed = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hrs > 0) return `${hrs}h ${remMins}m ${secs.toString().padStart(2, '0')}s`;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const handleStartSession = async () => {
    setActionLoading(true);
    try {
      await appointmentsAPI.startSession(appt._id);
      if (onUpdate) onUpdate();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start session');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteStop = () => {
    setShowStopModal(false);
    if (onUpdate) onUpdate();
  };

  return (
    <>
      <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal modal-lg">
          <div className="modal-header">
            <div>
              <h2 className="modal-title">Clinical Consultation Chart</h2>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Electronic health chart & real-time patient care telemetry
              </div>
            </div>
            <button className="modal-close" onClick={onClose}><FaTimes /></button>
          </div>
          <div className="modal-body">

            {/* Patient & Vet Top Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '16px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FaPaw /> Patient Telemetry
                </div>
                <div style={{ fontSize: '26px', marginBottom: '6px' }}>{SPECIES_EMOJI[appt.pet?.species] || '🐾'}</div>
                <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)' }}>{appt.pet?.name}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {appt.pet?.breed || appt.pet?.species} • {appt.pet?.age} yr{appt.pet?.age !== 1 ? 's' : ''} • {appt.pet?.gender}
                </div>
              </div>

              <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '16px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FaUserMd /> Attending Veterinarian
                </div>
                <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)' }}>{appt.vet?.name || 'Dr. Assigned'}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>{appt.vet?.email}</div>
              </div>
            </div>

            {/* LIVE PET CONSULTATION SESSION CARD (Doctor Start/Stop Controls & Time Spent) */}
            <div style={{
              background: appt.status === 'in-progress'
                ? 'linear-gradient(135deg, rgba(82, 121, 111, 0.18), rgba(100, 122, 130, 0.12))'
                : 'var(--bg-card2)',
              border: appt.status === 'in-progress' ? '1px solid var(--primary-light)' : '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px 20px',
              marginBottom: '20px',
              boxShadow: appt.status === 'in-progress' ? '0 0 16px rgba(82, 121, 111, 0.15)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                    Pet Consultation Session Telemetry ⏱️
                  </div>
                  {appt.status === 'in-progress' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="live-timer-dot" />
                      <span style={{ fontWeight: 800, fontSize: '18px', color: 'var(--primary-light)', fontFamily: 'monospace' }}>
                        Session in Progress: {formatElapsed(liveSeconds)}
                      </span>
                    </div>
                  ) : appt.status === 'completed' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FaCheckCircle style={{ color: 'var(--success)' }} />
                      <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>
                        Doctor Completed Work • Time Spent: {appt.actualDuration ? `${appt.actualDuration} min(s)` : `${appt.duration || 30} min(s)`}
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Status: <strong style={{ textTransform: 'capitalize' }}>{appt.status}</strong> • Scheduled Duration: {appt.duration || 30} mins
                    </div>
                  )}

                  {appt.sessionStartTime && (
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Started: {format(new Date(appt.sessionStartTime), 'hh:mm:ss a')}
                      {appt.sessionEndTime && ` • Ended: ${format(new Date(appt.sessionEndTime), 'hh:mm:ss a')}`}
                    </div>
                  )}
                </div>

                {/* Doctor Action Controls */}
                {isAssignedDoctor && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {appt.status === 'in-progress' && (
                      <button
                        className="btn btn-primary"
                        style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }}
                        onClick={() => setShowStopModal(true)}
                        title="Doctor has completed work - stop session and record consultation time"
                      >
                        <FaStop /> Stop Session & Complete Work
                      </button>
                    )}

                    {['pending', 'confirmed'].includes(appt.status) && (
                      <button
                        className="btn btn-primary"
                        onClick={handleStartSession}
                        disabled={actionLoading}
                        title="Begin active consultation session with this pet"
                      >
                        <FaPlay /> {actionLoading ? 'Starting...' : 'Start Session with Pet'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Metrics Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--bg-card2)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                <FaCalendarAlt style={{ color: 'var(--primary-light)', fontSize: '18px', marginBottom: '6px' }} />
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Date</div>
                <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{appt.appointmentDate ? format(new Date(appt.appointmentDate), 'MMM dd, yyyy') : '—'}</div>
              </div>
              <div style={{ background: 'var(--bg-card2)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                <FaClock style={{ color: 'var(--secondary-light)', fontSize: '18px', marginBottom: '6px' }} />
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Scheduled Time</div>
                <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{appt.appointmentTime || '—'}</div>
              </div>
              <div style={{ background: 'var(--bg-card2)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                <div style={{ fontSize: '18px', marginBottom: '6px' }}>🏷️</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Status</div>
                <span className={`badge badge-${appt.status}`}>
                  {appt.status === 'in-progress' && <span className="live-timer-dot" style={{ width: '5px', height: '5px' }} />}
                  {appt.status}
                </span>
              </div>
              <div style={{ background: 'var(--bg-card2)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                <FaHourglassHalf style={{ color: 'var(--warning)', fontSize: '18px', marginBottom: '6px' }} />
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Pet Time</div>
                <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                  {appt.actualDuration ? `${appt.actualDuration} min` : `${appt.duration || 30} min`}
                </div>
              </div>
            </div>

            {/* Clinical Content */}
            <div style={{ display: 'grid', gap: '12px' }}>
              {appt.reason && (
                <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Reason for Consultation</div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>{appt.reason}</div>
                </div>
              )}
              {appt.diagnosis && (
                <div style={{ background: 'var(--primary-subtle)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--primary-light)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Clinical Diagnosis</div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>{appt.diagnosis}</div>
                </div>
              )}
              {appt.prescription && (
                <div style={{ background: 'var(--secondary-tint)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--secondary-light)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Prescription & Medication Plan</div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>{appt.prescription}</div>
                </div>
              )}
              {appt.notes && (
                <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Practitioner Notes</div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>{appt.notes}</div>
                </div>
              )}
              {appt.followUpDate && (
                <div style={{ background: 'var(--success-bg)', borderRadius: 'var(--radius-sm)', padding: '14px', border: '1px solid var(--success-border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Follow-up Visit Date</div>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>{format(new Date(appt.followUpDate), 'MMMM dd, yyyy')}</div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={onClose}>Close Chart</button>
            </div>
          </div>
        </div>
      </div>

      {showStopModal && (
        <SessionStopModal
          appointment={appt}
          onClose={() => setShowStopModal(false)}
          onComplete={handleCompleteStop}
        />
      )}
    </>
  );
};

export default AppointmentDetailModal;
