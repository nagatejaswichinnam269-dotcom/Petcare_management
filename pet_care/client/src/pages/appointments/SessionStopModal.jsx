import { useState, useEffect } from 'react';
import { appointmentsAPI } from '../../services/api';
import { FaTimes, FaStop, FaClock, FaPaw, FaStethoscope, FaPrescriptionBottleAlt, FaNotesMedical, FaCalendarCheck } from 'react-icons/fa';
import { format } from 'date-fns';

const SessionStopModal = ({ appointment: appt, onClose, onComplete }) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [actualDuration, setActualDuration] = useState(1);
  const [diagnosis, setDiagnosis] = useState(appt?.diagnosis || '');
  const [prescription, setPrescription] = useState(appt?.prescription || '');
  const [notes, setNotes] = useState(appt?.notes || '');
  const [followUpDate, setFollowUpDate] = useState(appt?.followUpDate ? appt.followUpDate.split('T')[0] : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Live timer since session start
  useEffect(() => {
    if (!appt?.sessionStartTime) {
      setElapsedSeconds(60);
      setActualDuration(1);
      return;
    }

    const startTime = new Date(appt.sessionStartTime).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diffSec = Math.max(0, Math.floor((now - startTime) / 1000));
      setElapsedSeconds(diffSec);
      const minutes = Math.max(1, Math.round(diffSec / 60));
      setActualDuration(minutes);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [appt?.sessionStartTime]);

  const formatElapsed = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hrs > 0) {
      return `${hrs}h ${remMins}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const handleStopSession = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await appointmentsAPI.stopSession(appt._id, {
        actualDuration: Number(actualDuration) || 1,
        diagnosis,
        prescription,
        notes,
        followUpDate: followUpDate || null
      });
      onComplete();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to stop session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(235, 87, 87, 0.15)',
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px'
            }}>
              <FaStop />
            </div>
            <div>
              <h2 className="modal-title">Stop Clinical Session</h2>
              <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                Finalize patient time & record clinical consultation chart
              </div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="modal-body">
          {error && <div className="error-msg">{error}</div>}

          {/* Session Telemetry Highlights Card */}
          <div style={{
            background: 'var(--bg-card2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '16px',
            marginBottom: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px'
          }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', marginBottom: '4px' }}>
                <FaPaw style={{ marginRight: '5px' }} /> Patient
              </div>
              <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)' }}>
                {appt?.pet?.name || 'Pet Patient'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {appt?.pet?.species} • {appt?.pet?.breed || 'Standard breed'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', marginBottom: '4px' }}>
                <FaClock style={{ marginRight: '5px' }} /> Session Started At
              </div>
              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                {appt?.sessionStartTime ? format(new Date(appt.sessionStartTime), 'hh:mm:ss a') : 'Just now'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Scheduled: {appt?.appointmentTime || '09:00 AM'}
              </div>
            </div>

            <div style={{
              background: 'rgba(82, 121, 111, 0.16)',
              border: '1px solid rgba(125, 165, 149, 0.35)',
              borderRadius: '8px',
              padding: '10px 14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <div style={{ fontSize: '11px', color: '#a4c4b5', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="live-timer-dot" /> Live Active Time
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '20px', fontWeight: 800, color: 'var(--primary-light)', marginTop: '2px' }}>
                {formatElapsed(elapsedSeconds)}
              </div>
            </div>
          </div>

          <form onSubmit={handleStopSession}>
            {/* Consultation Duration Field */}
            <div style={{
              background: 'var(--bg-input)',
              padding: '14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              marginBottom: '16px'
            }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><strong>Recorded Consultation Time on Pet (Minutes) *</strong></span>
                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Auto-calculated • Flexible to adjust</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="number"
                  min="1"
                  max="480"
                  className="form-input"
                  style={{ maxWidth: '140px', fontWeight: 700, fontSize: '16px' }}
                  value={actualDuration}
                  onChange={(e) => setActualDuration(e.target.value)}
                  required
                />
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  minutes spent treating {appt?.pet?.name || 'the pet'}
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaStethoscope style={{ marginRight: '6px', color: 'var(--primary-light)' }} />
                Clinical Diagnosis
              </label>
              <textarea
                className="form-input"
                rows={2}
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Findings from examination, physical telemetry, or diagnostic tests..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaPrescriptionBottleAlt style={{ marginRight: '6px', color: 'var(--secondary-light)' }} />
                Prescription & Treatment Recommendations
              </label>
              <textarea
                className="form-input"
                rows={2}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="Prescribed drugs, dosage, frequency, dietary modifications..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <FaNotesMedical style={{ marginRight: '6px', color: 'var(--text-muted)' }} />
                  Session Summary Notes
                </label>
                <input
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="General notes on patient condition..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FaCalendarCheck style={{ marginRight: '6px', color: 'var(--success)' }} />
                  Follow-up Visit Date
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={followUpDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '16px' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Keep Session Active
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: 'var(--primary-dark)', borderColor: 'var(--primary)' }}
                disabled={loading}
              >
                {loading ? 'Completing Session...' : <><FaStop /> Stop Session & Complete</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SessionStopModal;
