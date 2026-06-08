/**
 * ============================================
 * MANAGE OUTAGES (Admin) - ManageOutages.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import outageService from '../../services/outageService';
import toast from 'react-hot-toast';

const ManageOutages = () => {
  const [outages, setOutages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'Unplanned', cause: 'Transformer Failure', severity: 'Major',
    areaName: '', lat: '22.7196', lng: '75.8577', radius: '2',
    estimatedCustomers: '', estimatedHours: '4', description: '',
  });

  const fetchOutages = async () => {
    try {
      const data = await outageService.getAll();
      setOutages(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOutages(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await outageService.create({
        type: formData.type, cause: formData.cause, severity: formData.severity,
        affectedArea: {
          name: formData.areaName,
          coordinates: { lat: parseFloat(formData.lat), lng: parseFloat(formData.lng) },
          radius: parseFloat(formData.radius),
        },
        estimatedCustomersAffected: parseInt(formData.estimatedCustomers),
        estimatedRestorationTime: new Date(Date.now() + parseInt(formData.estimatedHours) * 3600000),
        description: formData.description,
      });
      toast.success('Outage created! ⚡');
      setShowForm(false);
      fetchOutages();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create outage');
    }
  };

  const handleRestore = async (id) => {
    if (!confirm('Mark this outage as restored?')) return;
    try {
      await outageService.restore(id, 'Power restored');
      toast.success('Outage restored! ✅');
      fetchOutages();
    } catch (error) {
      toast.error('Failed to restore');
    }
  };

  const getStatusBadge = (status) => <span className={`badge badge-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>;

  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Outages ⚡</h1>
          <p className="page-subtitle">{outages.length} total outages</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Report Outage'}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="glass-card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>New Outage Record</h3>
          <form onSubmit={handleCreate}>
            <div className="input-row">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                  <option value="Planned">Planned</option>
                  <option value="Unplanned">Unplanned</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cause</label>
                <select className="form-select" value={formData.cause} onChange={(e) => setFormData({ ...formData, cause: e.target.value })}>
                  <option value="Transformer Failure">Transformer Failure</option>
                  <option value="Storm Damage">Storm Damage</option>
                  <option value="Cable Fault">Cable Fault</option>
                  <option value="Scheduled Maintenance">Scheduled Maintenance</option>
                  <option value="Overload">Overload</option>
                  <option value="Equipment Malfunction">Equipment Malfunction</option>
                  <option value="Natural Disaster">Natural Disaster</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Severity</label>
                <select className="form-select" value={formData.severity} onChange={(e) => setFormData({ ...formData, severity: e.target.value })}>
                  <option value="Minor">Minor</option>
                  <option value="Major">Major</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Affected Area Name *</label>
              <input className="form-input" placeholder="e.g. Vijay Nagar, Indore" value={formData.areaName} onChange={(e) => setFormData({ ...formData, areaName: e.target.value })} required />
            </div>
            <div className="input-row">
              <div className="form-group">
                <label className="form-label">Latitude</label>
                <input className="form-input" type="number" step="0.0001" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Longitude</label>
                <input className="form-input" type="number" step="0.0001" value={formData.lng} onChange={(e) => setFormData({ ...formData, lng: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Est. Customers</label>
                <input className="form-input" type="number" value={formData.estimatedCustomers} onChange={(e) => setFormData({ ...formData, estimatedCustomers: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">ETA (hours)</label>
                <input className="form-input" type="number" value={formData.estimatedHours} onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Additional details..." />
            </div>
            <button type="submit" className="btn btn-primary">Create Outage Record</button>
          </form>
        </div>
      )}

      {/* Outages List */}
      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Area</th>
              <th>Type</th>
              <th>Cause</th>
              <th>Severity</th>
              <th>Affected</th>
              <th>Status</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {outages.map((o) => (
              <tr key={o._id}>
                <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{o.outageId}</td>
                <td style={{ fontWeight: 500 }}>{o.affectedArea?.name}</td>
                <td><span className="badge badge-acknowledged">{o.type}</span></td>
                <td style={{ fontSize: '0.85rem' }}>{o.cause}</td>
                <td><span className={`badge badge-${o.severity.toLowerCase()}`}>{o.severity}</span></td>
                <td>~{o.estimatedCustomersAffected}</td>
                <td>{getStatusBadge(o.status)}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>
                  {o.status !== 'Restored' && (
                    <button className="btn btn-success btn-sm" onClick={() => handleRestore(o._id)}>
                      ✅ Restore
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageOutages;
