/**
 * ============================================
 * MY TASKS (Technician) - MyTasks.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import technicianService from '../../services/technicianService';
import complaintService from '../../services/complaintService';
import toast from 'react-hot-toast';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTasks = async () => {
    try {
      const data = await technicianService.getMyTasks();
      setTasks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const updateStatus = async (taskId, newStatus) => {
    setUpdatingId(taskId);
    try {
      await complaintService.updateStatus(taskId, {
        status: newStatus,
        notes: `Status updated to ${newStatus} by technician`,
        resolution: newStatus === 'Resolved' ? 'Issue has been fixed on site' : undefined,
      });
      toast.success(`Status updated to ${newStatus}! ✅`);
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks 🔧</h1>
          <p className="page-subtitle">{tasks.length} assigned tasks</p>
        </div>
      </div>

      <div className="complaint-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">✅</span>
            <p>No tasks assigned. You're all caught up!</p>
          </div>
        ) : (
          tasks.map((task, idx) => (
            <div key={task._id} className="glass-card animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="complaint-header" style={{ marginBottom: '1rem' }}>
                <div>
                  <div className="complaint-number">{task.complaintNumber}</div>
                  <div className="complaint-title" style={{ fontSize: '1.1rem' }}>{task.title}</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{task.description}</p>
                </div>
                <div className="complaint-badges">
                  <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '-')}`}>{task.status}</span>
                  <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>Customer Details</div>
                <div className="complaint-meta">
                  <span className="complaint-meta-item">👤 {task.user?.name}</span>
                  <span className="complaint-meta-item">📞 {task.user?.phone}</span>
                  <span className="complaint-meta-item">📍 {task.location?.area}, {task.location?.city}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {task.status === 'Assigned' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => updateStatus(task._id, 'In Progress')}
                    disabled={updatingId === task._id}
                  >
                    🚀 Start Work
                  </button>
                )}
                {task.status === 'In Progress' && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => updateStatus(task._id, 'Resolved')}
                    disabled={updatingId === task._id}
                  >
                    ✅ Mark Resolved
                  </button>
                )}
                <Link to={`/complaints/${task._id}`} className="btn btn-secondary btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyTasks;
