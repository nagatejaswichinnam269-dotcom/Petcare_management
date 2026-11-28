import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FaDog, FaCalendarAlt, FaCheckCircle, FaSyringe,
  FaUserMd, FaClock, FaUsers, FaPlus, FaArrowRight,
  FaShieldAlt, FaHeartbeat, FaSyncAlt
} from 'react-icons/fa';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { format } from 'date-fns';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StatCard = ({ icon, value, label, colorClass, trend }) => (
  <div className="stat-card">
    <div className={`stat-icon ${colorClass}`}>{icon}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {trend && (
        <div style={{ fontSize: '11px', color: 'var(--primary-light)', marginTop: '4px', fontWeight: 600 }}>
          {trend}
        </div>
      )}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const normStatus = status?.toLowerCase().replace(' ', '-');
  return (
    <span className={`badge badge-${normStatus}`}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: 'currentColor',
        display: 'inline-block'
      }} />
      {status}
    </span>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '10px 14px',
        boxShadow: 'var(--shadow-calm)',
        color: 'var(--text-primary)',
        fontSize: '12px'
      }}>
        <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--text-secondary)' }}>{label}</div>
        <div style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
          {payload[0].value} appointments
        </div>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentAppts, setRecentAppts] = useState([]);
  const [upcomingVaccines, setUpcomingVaccines] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [statsRes, apptRes, vaccRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentAppointments(),
        dashboardAPI.getUpcomingVaccinations(),
      ]);
      setStats(statsRes.data);
      setRecentAppts(apptRes.data.appointments || []);
      setUpcomingVaccines(vaccRes.data.vaccinations || []);

      if (user.role !== 'owner') {
        const chartRes = await dashboardAPI.getAppointmentChart();
        if (chartRes.data?.chartData) {
          setChartData(chartRes.data.chartData.map(d => ({
            name: MONTH_NAMES[d._id.month - 1] || `M${d._id.month}`,
            appointments: d.count
          })));
        }
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchAll();
    }
  }, [user?._id, user?.role]);

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  const ownerStats = stats ? [
    { icon: <FaDog />, value: stats.totalPets, label: 'Registered Pets', colorClass: 'purple', trend: '● All profiles active' },
    { icon: <FaCalendarAlt />, value: stats.upcomingAppointments, label: 'Upcoming Visits', colorClass: 'cyan', trend: '● Next visit scheduled' },
    { icon: <FaCheckCircle />, value: stats.completedAppointments, label: 'Completed Care', colorClass: 'green', trend: '100% attendance rate' },
    { icon: <FaSyringe />, value: stats.pendingVaccinations, label: 'Vaccines Due (30d)', colorClass: 'amber', trend: stats.pendingVaccinations > 0 ? '● Action required' : '● Up to date' },
  ] : [];

  const vetStats = stats ? [
    { icon: <FaCalendarAlt />, value: stats.todayAppointments, label: "Today's Consultations", colorClass: 'purple', trend: '● Active schedule' },
    { icon: <FaClock />, value: stats.pendingAppointments, label: 'Pending Requests', colorClass: 'amber', trend: 'Triage queue' },
    { icon: <FaCheckCircle />, value: stats.completedToday, label: 'Completed Today', colorClass: 'green', trend: 'Clinical logs filed' },
    { icon: <FaUsers />, value: stats.totalPatients, label: 'Active Patients', colorClass: 'cyan', trend: 'Telemetry connected' },
  ] : [];

  const adminStats = stats ? [
    { icon: <FaUsers />, value: stats.totalUsers, label: 'System Users', colorClass: 'purple', trend: '● Accounts verified' },
    { icon: <FaDog />, value: stats.totalPets, label: 'Total Pets', colorClass: 'cyan', trend: 'Active clinical files' },
    { icon: <FaCalendarAlt />, value: stats.totalAppointments, label: 'All Appointments', colorClass: 'amber', trend: 'Across all clinics' },
    { icon: <FaClock />, value: stats.pendingAppointments, label: 'Pending Approvals', colorClass: 'red', trend: 'Pending review' },
  ] : [];

  const currentStats = user?.role === 'owner' ? ownerStats : user?.role === 'vet' ? vetStats : adminStats;
  const activeSession = recentAppts.find(a => a.status === 'in-progress');

  return (
    <div className="page-content">
      {/* Top Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name ? user.name.split(' ')[0] : 'User'}
          </h1>
          <p className="page-subtitle">Real-time clinical metrics & telemetry overview</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => fetchAll(true)}
            disabled={refreshing}
            title="Refresh Real-time Data"
          >
            <FaSyncAlt className={refreshing ? 'spinner' : ''} style={{ fontSize: '12px' }} />
            <span>{refreshing ? 'Syncing...' : 'Live Refresh'}</span>
          </button>

          {user.role === 'owner' && (
            <Link to="/appointments" className="btn btn-primary btn-sm">
              <FaPlus /> Book Visit
            </Link>
          )}
        </div>
      </div>

      {/* Active Patient Session Alert */}
      {activeSession && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(82, 121, 111, 0.22), rgba(100, 122, 130, 0.16))',
          border: '1px solid var(--primary-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          boxShadow: '0 0 14px rgba(82, 121, 111, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="live-timer-dot" style={{ width: '9px', height: '9px' }} />
            <div>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '15px' }}>
                Active Patient Session: {activeSession.pet?.name || 'Pet'} ({activeSession.pet?.species})
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Care Type: {activeSession.type} • Doctor: {activeSession.vet?.name} • Session is currently in progress
              </div>
            </div>
          </div>
          <Link
            to="/appointments"
            className="btn btn-primary btn-sm"
            style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }}
          >
            Manage / Stop Session 🛑
          </Link>
        </div>
      )}

      {/* Real-Time Telemetry Clinic Banner */}
      <div className="realtime-clinic-banner">
        <div className="realtime-banner-left">
          <span className="realtime-beacon" />
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Live Practice Telemetry: </strong>
            <span>All veterinary channels online • Zero clinical latency • HIPAA/Vet-Spec compliant</span>
          </div>
        </div>
        <div className="realtime-banner-actions">
          {user.role === 'owner' ? (
            <>
              <Link to="/pets" className="btn btn-secondary btn-sm">🐾 My Pets</Link>
              <Link to="/vaccinations" className="btn btn-secondary btn-sm">💉 Vaccine Passport</Link>
              <Link to="/vets" className="btn btn-secondary btn-sm">👨‍⚕️ Available Vets</Link>
            </>
          ) : user.role === 'vet' ? (
            <>
              <Link to="/appointments" className="btn btn-secondary btn-sm">📅 Consultations</Link>
              <Link to="/vaccinations" className="btn btn-secondary btn-sm">💉 Record Dose</Link>
              <Link to="/profile" className="btn btn-secondary btn-sm">⚙️ Practice Settings</Link>
            </>
          ) : (
            <>
              <Link to="/pets" className="btn btn-secondary btn-sm">🐾 All Pets</Link>
              <Link to="/vets" className="btn btn-secondary btn-sm">👨‍⚕️ Veterinarians</Link>
              <Link to="/users" className="btn btn-secondary btn-sm">👥 User Directory</Link>
            </>
          )}
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        {currentStats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Split Section: Recent Appointments & Upcoming Vaccinations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '22px', marginBottom: '24px' }}>
        {/* Recent Appointments */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <FaCalendarAlt style={{ color: 'var(--primary-light)' }} /> Recent Consultations
            </h3>
            <Link to="/appointments" style={{ fontSize: '12px', color: 'var(--primary-light)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <FaArrowRight style={{ fontSize: '10px' }} />
            </Link>
          </div>

          {recentAppts.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px' }}>
              <div className="empty-icon">📅</div>
              <div className="empty-title">No appointments scheduled</div>
              <div className="empty-text">Upcoming bookings will display here in real time.</div>
              {user.role === 'owner' && (
                <Link to="/appointments" className="btn btn-secondary btn-sm">
                  <FaPlus /> Book an appointment
                </Link>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentAppts.slice(0, 5).map(appt => (
                <div key={appt._id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-light)',
                  transition: 'var(--transition)'
                }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'var(--bg-card2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0
                  }}>
                    {appt.pet?.species === 'cat' ? '🐱' : appt.pet?.species === 'bird' ? '🐦' : '🐶'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>{appt.pet?.name || 'Patient'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <span style={{ textTransform: 'capitalize' }}>{appt.type}</span> • {appt.vet?.name}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <StatusBadge status={appt.status} />
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {appt.appointmentDate ? format(new Date(appt.appointmentDate), 'MMM dd') : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Vaccinations */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <FaSyringe style={{ color: 'var(--secondary-light)' }} /> Immunization Schedule
            </h3>
            <Link to="/vaccinations" style={{ fontSize: '12px', color: 'var(--primary-light)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <FaArrowRight style={{ fontSize: '10px' }} />
            </Link>
          </div>

          {upcomingVaccines.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px' }}>
              <div className="empty-icon">💉</div>
              <div className="empty-title">All immunizations up to date</div>
              <div className="empty-text">No pending or overdue vaccine boosters found.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {upcomingVaccines.slice(0, 5).map(v => {
                const daysLeft = Math.ceil((new Date(v.nextDueDate) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={v._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-light)'
                  }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'var(--bg-card2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      flexShrink: 0
                    }}>
                      💉
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>{v.vaccineName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {v.pet?.name} ({v.pet?.species})
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span className={`badge ${daysLeft < 0 ? 'badge-overdue' : 'badge-pending'}`}>
                        {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `due in ${daysLeft}d`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Clinical Trends Chart for Vet & Admin */}
      {user.role !== 'owner' && chartData.length > 0 && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)' }}>
                📈 Consultation Volume (Last 6 Months)
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Real-time tracking of patient visits and clinical caseload
              </p>
            </div>
            <div className="badge badge-owner">● Verified Practice Telemetry</div>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="calmEucalyptusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#52796F" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#52796F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" stroke="#677973" fontSize={11} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <YAxis stroke="#677973" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="appointments"
                stroke="#7DA595"
                strokeWidth={2.5}
                fill="url(#calmEucalyptusGrad)"
                activeDot={{ r: 5, fill: '#7DA595', stroke: '#141c19', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Admin User Role Distribution */}
      {user.role === 'admin' && stats?.roleBreakdown && (
        <div className="card">
          <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '16px', marginBottom: '16px', color: 'var(--text-primary)' }}>
            👥 User & Role Telemetry
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={stats.roleBreakdown.map(r => ({ name: r._id.charAt(0).toUpperCase() + r._id.slice(1), count: r.count }))}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" stroke="#677973" fontSize={11} tickLine={false} />
              <YAxis stroke="#677973" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#647a82" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
