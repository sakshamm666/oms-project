/**
 * ============================================
 * MANAGE TECHNICIANS (Admin) - ManageTechnicians.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import technicianService from '../../services/technicianService';
import notificationService from '../../services/notificationService';
import userService from '../../services/userService';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { HiOutlineUserPlus } from 'react-icons/hi2';

const ManageTechnicians = () => {
  const { user: currentUser } = useAuth();
  const [technicians, setTechnicians] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'technician',
    area: '',
    city: 'Indore',
    specialization: 'General',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [techs, perf] = await Promise.all([
          technicianService.getAll(),
          notificationService.getTechPerformance(),
        ]);
        setTechnicians(techs);
        setPerformance(perf);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('[ManageTechnicians] Form submitted, creating technician...');
    try {
      const res = await userService.createTechnicianAccount({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: 'technician',
        specialization: formData.specialization,
        address: {
          area: formData.area,
          city: formData.city,
          street: 'Main Office'
        }
      });
      if (res.success) {
        toast.success(res.message || 'New Technician created successfully!');
        setShowModal(false);
        setFormData({ 
          name: '', 
          email: '', 
          password: '', 
          phone: '', 
          role: 'technician',
          area: '', 
          city: 'Indore',
          specialization: 'General'
        });
        
        // Refresh list
        const [techs, perf] = await Promise.all([
          technicianService.getAll(),
          notificationService.getTechPerformance(),
        ]);
        setTechnicians(Array.isArray(techs) ? techs : []);
        setPerformance(Array.isArray(perf) ? perf : []);
      }
    } catch (error) {
      console.error('[ManageTechnicians] Create technician error:', error);
      const msg = error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || 'Failed to create technician';
      toast.error(msg);
    }
  };


  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

  // Merge technician data with performance
  const mergedData = technicians.map((tech) => {
    const perf = performance.find((p) => p._id === tech._id) || {};
    return { ...tech, ...perf };
  });

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Technicians 🔧</h1>
          <p className="page-subtitle">{technicians.length} technicians registered</p>
        </div>
        {currentUser?.role === 'superadmin' && (
          <button 
            className="btn btn-primary" 
            onClick={() => {
              console.log('[ManageTechnicians] Add Technician button clicked → opening modal');
              setShowModal(true);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            id="add-technician-btn"
          >
            <HiOutlineUserPlus /> Add Technician
          </button>
        )}
      </div>

      {/* Technicians Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {mergedData.map((tech) => (
          <div key={tech._id} className="glass-card" style={{ position: 'relative' }}>
            {/* Availability Indicator */}
            <div style={{
              position: 'absolute', top: '1rem', right: '1rem',
              width: 10, height: 10, borderRadius: '50%',
              background: tech.isAvailable ? 'var(--success)' : 'var(--danger)',
              boxShadow: tech.isAvailable ? '0 0 8px var(--success)' : '0 0 8px var(--danger)',
            }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{
                width: 50, height: 50, borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, var(--primary), #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '1.1rem', color: '#0a0a1a',
              }}>
                {tech.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '1rem' }}>{tech.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{tech.email}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Specialization</div>
                <div style={{ fontWeight: 500 }}>{tech.specialization || 'General'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Phone</div>
                <div style={{ fontWeight: 500 }}>{tech.phone}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Active Tasks</div>
                <div style={{ fontWeight: 700, color: tech.activeTaskCount > 0 ? 'var(--warning)' : 'var(--success)' }}>{tech.activeTaskCount || 0}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Status</div>
                <span className={`badge ${tech.isAvailable ? 'badge-resolved' : 'badge-active'}`} style={{ fontSize: '0.65rem' }}>
                  {tech.isAvailable ? 'Available' : 'Busy'}
                </span>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Total Assigned</div>
                <div style={{ fontWeight: 500 }}>{tech.totalAssigned || 0}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Avg Rating</div>
                <div style={{ fontWeight: 500 }}>{tech.averageRating || 'N/A'} ⭐</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Technician Creation Modal */}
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
            <h2 style={{ color: '#fff', marginBottom: '1.5rem' }}>Create New Technician</h2>
            <form onSubmit={handleSubmit}>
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
                  <input name="area" type="text" className="form-input" placeholder="e.g. MG Road" value={formData.area} onChange={handleChange} required />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">City</label>
                  <input name="city" type="text" className="form-input" value={formData.city} onChange={handleChange} required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Technician</button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTechnicians;
