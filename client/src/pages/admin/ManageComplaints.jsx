/**
 * ============================================
 * MANAGE COMPLAINTS (Admin) - ManageComplaints.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import complaintService from '../../services/complaintService';
import technicianService from '../../services/technicianService';
import toast from 'react-hot-toast';

const ManageComplaints = () => {
  const [data, setData] = useState({ complaints: [], pagination: {} });
  const [technicians, setTechnicians] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '' });
  const [assignModal, setAssignModal] = useState({ show: false, complaintId: null });
  const [selectedTech, setSelectedTech] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const result = await complaintService.getAll(filters);
      setData(result);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [filters]);

  const openAssignModal = async (complaintId) => {
    try {
      const techs = await technicianService.getAvailable();
      setTechnicians(techs);
      setAssignModal({ show: true, complaintId });
    } catch (error) {
      toast.error('Failed to load technicians');
    }
  };

  const handleAssign = async () => {
    if (!selectedTech) return toast.error('Select a technician');
    try {
      await complaintService.assignTechnician(assignModal.complaintId, selectedTech);
      toast.success('Technician assigned! ✅');
      setAssignModal({ show: false, complaintId: null });
      setSelectedTech('');
      fetchComplaints();
    } catch (error) {
      toast.error('Assignment failed');
    }
  };

  const getStatusBadge = (status) => <span className={`badge badge-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>;
  const getPriorityBadge = (p) => <span className={`badge badge-${p.toLowerCase()}`}>{p}</span>;

  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Complaints</h1>
          <p className="page-subtitle">{data.pagination?.totalComplaints || 0} total complaints</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select className="form-select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select className="form-select" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select className="form-select" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          <option value="Power Outage">Power Outage</option>
          <option value="Voltage Fluctuation">Voltage Fluctuation</option>
          <option value="Transformer Issue">Transformer Issue</option>
          <option value="Cable Damage">Cable Damage</option>
          <option value="Meter Problem">Meter Problem</option>
          <option value="Street Light">Street Light</option>
        </select>
      </div>

      {/* Complaints Table */}
      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Customer</th>
              <th>Area</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(data.complaints || []).map((c) => (
              <tr key={c._id}>
                <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.complaintNumber}</td>
                <td><Link to={`/complaints/${c._id}`} style={{ fontWeight: 500 }}>{c.title}</Link></td>
                <td>{c.user?.name}</td>
                <td>{c.location?.area}</td>
                <td>{getPriorityBadge(c.priority)}</td>
                <td>{getStatusBadge(c.status)}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td>
                  {['Pending', 'Acknowledged'].includes(c.status) && (
                    <button className="btn btn-primary btn-sm" onClick={() => openAssignModal(c._id)}>
                      Assign
                    </button>
                  )}
                  {c.assignedTo && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔧 {c.assignedTo.name}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Assign Modal */}
      {assignModal.show && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setAssignModal({ show: false, complaintId: null })}>
          <div className="glass-card" style={{ width: '420px', maxWidth: '90vw' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 600 }}>Assign Technician</h3>
            <div className="form-group">
              <label className="form-label">Select Technician</label>
              <select className="form-select" value={selectedTech} onChange={(e) => setSelectedTech(e.target.value)}>
                <option value="">Choose...</option>
                {technicians.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} — {t.specialization} ({t.activeTaskCount} active tasks)
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button className="btn btn-primary" onClick={handleAssign}>Assign</button>
              <button className="btn btn-secondary" onClick={() => setAssignModal({ show: false, complaintId: null })}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageComplaints;
