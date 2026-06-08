/**
 * ============================================
 * MANAGE USERS PAGE (Super Admin Only)
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * This is the control center for Super Admins.
 * It allows them to:
 * 1. View all users (Super Admins, Admins, Technicians, Users)
 * 2. Delete or deactivate accounts
 * 3. Create NEW Admin or Technician accounts
 */

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import userService from '../../services/userService';
import { HiOutlineUserPlus, HiOutlineTrash, HiOutlineEnvelope, HiOutlinePhone, HiOutlineUserGroup } from 'react-icons/hi2';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'admin',
    area: '',
    city: 'Indore',
    specialization: 'General',
  });

  // Search and Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');

  // Fetch all users on load
  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle form change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create new admin/tech account
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[ManageUsers] Form submitted with role:', formData.role);
    try {
        let res;
        const payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          role: formData.role,
          specialization: formData.specialization,
          address: {
            area: formData.area,
            city: formData.city,
            street: 'Main Office'
          }
        };

        console.log('[ManageUsers] Calling API for role:', formData.role);
        if (formData.role === 'admin') {
          res = await userService.createAdminAccount(payload);
        } else {
          res = await userService.createTechnicianAccount(payload);
        }

        if (res.success) {
          toast.success(res.message || `New ${formData.role} account created successfully!`);
          setShowModal(false);
          setFormData({ 
            name: '', 
            email: '', 
            password: '', 
            phone: '', 
            role: 'admin',
            area: '',
            city: 'Indore',
            specialization: 'General' 
          });
          fetchUsers();
        }
    } catch (error) {
      console.error('[ManageUsers] Create account error:', error);
      const msg = error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || 'Failed to create account';
      toast.error(msg);
    }
  };


  // Delete user account
  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        const res = await userService.deleteUser(userId);
        if (res.success) {
          toast.success('User removed successfully');
          fetchUsers();
        }
      } catch (error) {
        toast.error(error.message || 'Failed to delete user');
      }
    }
  };

  return (
    <div className="manage-users-page" style={{ padding: '2rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: '1.8rem', marginBottom: '0.5rem' }}>System Administration</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Super Admin control panel for all users and staff</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            console.log('[ManageUsers] Create Admin/Tech button clicked → opening modal');
            setShowModal(true);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          id="create-admin-tech-btn"
        >
          <HiOutlineUserPlus /> Create Admin/Tech
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="form-input" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-select" style={{ width: '150px' }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">All Roles</option>
          <option value="superadmin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="technician">Technician</option>
          <option value="user">Customer</option>
        </select>
        <select className="form-select" style={{ width: '180px' }} value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
          <option value="all">All Areas</option>
          {[...new Set(users.map(u => u.address?.area).filter(Boolean))].map(area => (
            <option key={area} value={area}>{area}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-primary)', padding: '3rem' }}>Loading users...</div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>User Details</th>
                <th style={{ padding: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>Role</th>
                <th style={{ padding: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>Area</th>
                <th style={{ padding: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>Contact</th>
                <th style={{ padding: '1.2rem', color: 'var(--text-muted)', fontWeight: '500' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users
                .filter(u => {
                  const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                       u.email.toLowerCase().includes(searchTerm.toLowerCase());
                  const matchesRole = roleFilter === 'all' || u.role === roleFilter;
                  const matchesArea = areaFilter === 'all' || u.address?.area === areaFilter;
                  return matchesSearch && matchesRole && matchesArea;
                })
                .map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{u.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{u.email}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <span className={`badge badge-${u.role}`} style={{ 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      fontSize: '0.75rem', 
                      textTransform: 'uppercase',
                      fontWeight: '700',
                      backgroundColor: u.role === 'superadmin' ? '#ef4444' : u.role === 'admin' ? '#8b5cf6' : u.role === 'technician' ? '#3b82f6' : '#10b981'
                    }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.2rem', color: 'var(--text-secondary)' }}>
                    {u.address?.area || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <HiOutlinePhone size={14} /> {u.phone}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    {u.role !== 'superadmin' && (
                      <button 
                        onClick={() => handleDelete(u._id)}
                        style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', padding: '5px' }}
                        title="Delete User"
                      >
                        <HiOutlineTrash size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Account Creation Modal */}
      {/* NOTE: 'open' class is required — global CSS hides .modal-overlay by default (opacity:0; visibility:hidden) */}
      {showModal && (
        <div className="modal-overlay open" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, padding: '2rem'
        }}>
          <div className="glass-card" style={{ 
            width: '100%', 
            maxWidth: '500px', 
            position: 'relative',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Create Admin/Technician</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                  <option value="admin">Administrator</option>
                  <option value="technician">Technician</option>
                </select>
              </div>

              {formData.role === 'technician' && (
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <select name="specialization" className="form-select" value={formData.specialization} onChange={handleChange}>
                    <option value="General">General</option>
                    <option value="Transformer">Transformer Maintenance</option>
                    <option value="Cable">Cable & Wiring</option>
                    <option value="Grid">Grid Operations</option>
                    <option value="Substation">Substation Management</option>
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="name" type="text" className="form-input" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input name="email" type="email" className="form-input" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Temporary Password</label>
                <input name="password" type="password" className="form-input" value={formData.password} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input name="phone" type="text" className="form-input" value={formData.phone} onChange={handleChange} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Area</label>
                  <input name="area" type="text" className="form-input" placeholder="e.g. Vijay Nagar" value={formData.area} onChange={handleChange} required />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">City</label>
                  <input name="city" type="text" className="form-input" value={formData.city} onChange={handleChange} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Account</button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
