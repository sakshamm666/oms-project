/**
 * ============================================
 * CUSTOMER DASHBOARD - CustomerDashboard.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StatsCard from '../../components/dashboard/StatsCard';
import complaintService from '../../services/complaintService';
import outageService from '../../services/outageService';
import { HiOutlineClipboardDocumentList, HiOutlineClock, HiOutlineCheckCircle, HiOutlineBolt } from 'react-icons/hi2';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [outages, setOutages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [myComplaints, allOutages] = await Promise.all([
          complaintService.getMyComplaints(),
          outageService.getAll({ 
            status: 'Active',
            name: user?.address?.city || 'Indore'
          }),
        ]);
        setComplaints(myComplaints);
        setOutages(allOutages);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pendingCount = complaints.filter(c => ['Pending', 'Acknowledged'].includes(c.status)).length;
  const inProgressCount = complaints.filter(c => ['Assigned', 'In Progress'].includes(c.status)).length;
  const resolvedCount = complaints.filter(c => ['Resolved', 'Closed'].includes(c.status)).length;

  const getStatusBadge = (status) => {
    const cls = status.toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge badge-${cls}`}>{status}</span>;
  };

  if (loading) {
    return <div className="spinner-container"><div className="spinner"></div><p style={{ color: 'var(--text-muted)' }}>Loading dashboard...</p></div>;
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's what's happening with your power service</p>
        </div>
        <Link to="/complaints/new" className="btn btn-primary" id="report-issue-btn">
          <HiOutlineBolt /> Report Issue
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatsCard icon={<HiOutlineClipboardDocumentList />} label="Total Complaints" value={complaints.length} color="blue" subtitle="All time" />
        <StatsCard icon={<HiOutlineClock />} label="Pending" value={pendingCount} color="orange" subtitle="Awaiting action" />
        <StatsCard icon={<HiOutlineBolt />} label="In Progress" value={inProgressCount} color="purple" subtitle="Being fixed" />
        <StatsCard icon={<HiOutlineCheckCircle />} label="Resolved" value={resolvedCount} color="green" subtitle="Completed" />
      </div>

      {/* Active Outages Alert */}
      {outages.length > 0 && (
        <div className="glass-card" style={{ marginBottom: '2rem', borderColor: 'rgba(255,68,68,0.3)' }}>
          <h3 style={{ color: 'var(--danger)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ⚡ Active Outages in Your Area ({outages.length})
          </h3>
          {outages.slice(0, 3).map((outage) => (
            <div key={outage._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{outage.affectedArea?.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{outage.cause} • ~{outage.estimatedCustomersAffected} affected</div>
              </div>
              <span className={`badge badge-${outage.severity.toLowerCase()}`}>{outage.severity}</span>
            </div>
          ))}
          <Link to="/outage-map" style={{ display: 'inline-block', marginTop: '1rem', fontSize: '0.875rem' }}>View on Map →</Link>
        </div>
      )}

      {/* Recent Complaints */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Recent Complaints</h3>
          <Link to="/my-complaints" style={{ fontSize: '0.875rem' }}>View All →</Link>
        </div>
        {complaints.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📋</span>
            <p>No complaints yet. Everything looks good!</p>
          </div>
        ) : (
          complaints.slice(0, 5).map((complaint) => (
            <Link to={`/complaints/${complaint._id}`} key={complaint._id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="complaint-item">
                <div className="complaint-header">
                  <div>
                    <div className="complaint-number">{complaint.complaintNumber}</div>
                    <div className="complaint-title">{complaint.title}</div>
                  </div>
                  <div className="complaint-badges">
                    {getStatusBadge(complaint.status)}
                  </div>
                </div>
                <div className="complaint-meta">
                  <span className="complaint-meta-item">📍 {complaint.location?.area}</span>
                  <span className="complaint-meta-item">📅 {new Date(complaint.createdAt).toLocaleDateString()}</span>
                  <span className="complaint-meta-item">📂 {complaint.category}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
