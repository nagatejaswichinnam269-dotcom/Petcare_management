import { useEffect, useState } from 'react';
import { vetsAPI } from '../../services/api';
import { FaUserCheck, FaUserTimes, FaPlus, FaTimes } from 'react-icons/fa';

const UsersTable = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'owner',
    phone: '',
    address: '',
    specialization: '',
    experience: '1'
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await vetsAPI.getAllUsers();
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (id, isActive) => {
    try {
      await vetsAPI.toggleUserStatus(id, !isActive);
      fetchUsers();
    } catch (err) {
      alert('Failed to update user status');
    }
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setModalLoading(true);
    try {
      await vetsAPI.createUser(form);
      setShowModal(false);
      setForm({
        name: '',
        email: '',
        password: '',
        role: 'owner',
        phone: '',
        address: '',
        specialization: '',
        experience: '1'
      });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <FaPlus /> Add New User
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="avatar-text">
                      {u.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span style={{ fontWeight: 600 }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.phone || '—'}</td>
                <td>
                  <span className={`badge ${u.isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button
                    className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                    onClick={() => toggleStatus(u._id, u.isActive)}
                  >
                    {u.isActive ? <><FaUserTimes /> Deactivate</> : <><FaUserCheck /> Activate</>}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Create User Profile</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <div className="modal-body">
              {error && <div className="error-msg">{error}</div>}
              <form onSubmit={handleCreateUser}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. John Doe" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input className="form-input" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="e.g. john@example.com" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Temporary Password *</label>
                    <input className="form-input" name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} placeholder="Min 6 characters" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select className="form-input" name="role" value={form.role} onChange={handleChange}>
                      <option value="owner">Pet Owner</option>
                      <option value="vet">Veterinarian</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" name="phone" value={form.phone} onChange={handleChange} placeholder="+1-555-0123" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <input className="form-input" name="address" value={form.address} onChange={handleChange} placeholder="City, State" />
                  </div>
                </div>

                {form.role === 'vet' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Specialization</label>
                      <input className="form-input" name="specialization" value={form.specialization} onChange={handleChange} placeholder="General Veterinary Medicine" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Years of Experience</label>
                      <input className="form-input" name="experience" type="number" min="0" value={form.experience} onChange={handleChange} />
                    </div>
                  </div>
                )}

                <div className="modal-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--border)', marginTop: '20px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                    {modalLoading ? 'Creating User...' : 'Create Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UsersTable;
