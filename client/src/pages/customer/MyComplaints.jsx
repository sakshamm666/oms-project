/**
 * ============================================
 * MY COMPLAINTS - MyComplaints.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import complaintService from '../../services/complaintService';
import '../../styles/complaints.css';

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const data = await complaintService.getMyComplaints();
        setComplaints(data);
      } catch (error) {
        console.error('Error fetching complaints:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  const filtered = filter === 'all'
    ? complaints
    : complaints.filter((c) => c.status === filter);

  const getStatusBadge = (status) => {
    const cls = status.toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge badge-${cls}`}>{status}</span>;
  };

  const getPriorityBadge = (priority) => {
    const cls = priority.toLowerCase();
    return <span className={`badge badge-${cls}`}>{priority}</span>;
  };

  if (loading) {
    return <div className="spinner-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">{complaints.length} total complaints</p>
        </div>
        <Link to="/complaints/new" className="btn btn-primary">+ New Complaint</Link>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        {['all', 'Pending', 'Acknowledged', 'Assigned', 'In Progress', 'Resolved', 'Closed'].map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      <div className="complaint-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📋</span>
            <p>No complaints found</p>
          </div>
        ) : (
          filtered.map((complaint, index) => (
            <Link to={`/complaints/${complaint._id}`} key={complaint._id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="complaint-item" style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="complaint-header">
                  <div>
                    <div className="complaint-number">{complaint.complaintNumber}</div>
                    <div className="complaint-title">{complaint.title}</div>
                  </div>
                  <div className="complaint-badges">
                    {getStatusBadge(complaint.status)}
                    {getPriorityBadge(complaint.priority)}
                  </div>
                </div>
                <div className="complaint-meta">
                  <span className="complaint-meta-item">📍 {complaint.location?.area}</span>
                  <span className="complaint-meta-item">📅 {new Date(complaint.createdAt).toLocaleDateString()}</span>
                  <span className="complaint-meta-item">📂 {complaint.category}</span>
                  {complaint.assignedTo && (
                    <span className="complaint-meta-item">🔧 {complaint.assignedTo.name}</span>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default MyComplaints;
