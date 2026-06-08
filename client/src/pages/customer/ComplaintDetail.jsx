/**
 * ============================================
 * COMPLAINT DETAIL - ComplaintDetail.jsx
 * ============================================
 * Shows full complaint info + status timeline + feedback
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import complaintService from '../../services/complaintService';
import toast from 'react-hot-toast';
import '../../styles/complaints.css';

const ComplaintDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const data = await complaintService.getById(id);
        setComplaint(data);
      } catch (error) {
        toast.error('Complaint not found');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id]);

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await complaintService.submitFeedback(id, feedback);
      toast.success('Feedback submitted! Thank you! 🎉');
      const updated = await complaintService.getById(id);
      setComplaint(updated);
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;
  if (!complaint) return <div className="empty-state"><p>Complaint not found</p></div>;

  const getStatusBadge = (status) => {
    const cls = status.toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge badge-${cls}`}>{status}</span>;
  };

  return (
    <div className="page-content">
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        ← Back
      </button>

      <div className="complaint-detail">
        {/* Header */}
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <div className="complaint-detail-header">
            <div className="complaint-number" style={{ fontSize: '0.85rem' }}>{complaint.complaintNumber}</div>
            <h1 className="complaint-detail-title">{complaint.title}</h1>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {getStatusBadge(complaint.status)}
              <span className={`badge badge-${complaint.priority?.toLowerCase()}`}>{complaint.priority}</span>
              <span className="badge badge-acknowledged">{complaint.category}</span>
            </div>
          </div>

          <div className="complaint-detail-section">
            <h3 className="section-title">Details</h3>
            <div className="detail-row"><span className="detail-label">Description</span><span className="detail-value">{complaint.description}</span></div>
            <div className="detail-row"><span className="detail-label">Location</span><span className="detail-value">{complaint.location?.area}, {complaint.location?.city}</span></div>
            <div className="detail-row"><span className="detail-label">Submitted</span><span className="detail-value">{new Date(complaint.createdAt).toLocaleString()}</span></div>
            {complaint.assignedTo && (
              <div className="detail-row"><span className="detail-label">Technician</span><span className="detail-value">🔧 {complaint.assignedTo.name} ({complaint.assignedTo.phone})</span></div>
            )}
            {complaint.resolution?.description && (
              <div className="detail-row"><span className="detail-label">Resolution</span><span className="detail-value" style={{ color: 'var(--success)' }}>✅ {complaint.resolution.description}</span></div>
            )}
          </div>
        </div>

        {/* Status Timeline */}
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="section-title">Status Timeline</h3>
          <div className="timeline">
            {(complaint.statusHistory || []).map((entry, idx) => (
              <div key={idx} className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-status">{entry.status}</div>
                <div className="timeline-notes">{entry.notes}</div>
                <div className="timeline-time">{new Date(entry.timestamp).toLocaleString()}</div>
              </div>
            )).reverse()}
          </div>
        </div>

        {/* Feedback Section (show only for customer + resolved complaints) */}
        {user?.role === 'customer' && complaint.status === 'Resolved' && !complaint.feedback?.rating && (
          <div className="glass-card">
            <h3 className="section-title">Rate the Service ⭐</h3>
            <form onSubmit={handleFeedback}>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`star ${star <= feedback.rating ? 'filled' : ''}`}
                    onClick={() => setFeedback({ ...feedback, rating: star })}
                  >
                    ★
                  </span>
                ))}
              </div>
              <div className="form-group">
                <textarea
                  className="form-textarea"
                  placeholder="Share your experience (optional)..."
                  value={feedback.comment}
                  onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                  rows={3}
                />
              </div>
              <button type="submit" className="btn btn-success">Submit Feedback</button>
            </form>
          </div>
        )}

        {/* Show existing feedback */}
        {complaint.feedback?.rating && (
          <div className="glass-card">
            <h3 className="section-title">Your Feedback</h3>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              {'★'.repeat(complaint.feedback.rating)}{'☆'.repeat(5 - complaint.feedback.rating)}
            </div>
            {complaint.feedback.comment && <p style={{ color: 'var(--text-secondary)' }}>{complaint.feedback.comment}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintDetail;
