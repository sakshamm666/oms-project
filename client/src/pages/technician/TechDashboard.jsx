/**
 * ============================================
 * TECHNICIAN DASHBOARD - TechDashboard.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StatsCard from '../../components/dashboard/StatsCard';
import technicianService from '../../services/technicianService';
import toast from 'react-hot-toast';
import { HiOutlineClipboardDocumentList, HiOutlineClock, HiOutlineCheckCircle, HiOutlineSignal } from 'react-icons/hi2';

const TechDashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable !== false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchTasks();
  }, []);

  const toggleAvailability = async () => {
    try {
      const result = await technicianService.toggleAvailability();
      setIsAvailable(result.isAvailable);
      toast.success(result.message);
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const activeTasks = tasks.filter(t => ['Assigned', 'In Progress'].includes(t.status));
  const pendingTasks = tasks.filter(t => t.status === 'Assigned');
  const completedTasks = tasks.filter(t => ['Resolved', 'Closed'].includes(t.status));

  if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name?.split(' ')[0]} 🔧</h1>
          <p className="page-subtitle">{user?.specialization} Technician</p>
        </div>
        <button className={`btn ${isAvailable ? 'btn-success' : 'btn-danger'}`} onClick={toggleAvailability}>
          <HiOutlineSignal /> {isAvailable ? 'Available' : 'Unavailable'}
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatsCard icon={<HiOutlineClipboardDocumentList />} label="Total Tasks" value={tasks.length} color="blue" />
        <StatsCard icon={<HiOutlineClock />} label="Pending" value={pendingTasks.length} color="orange" subtitle="Waiting for you" />
        <StatsCard icon={<HiOutlineSignal />} label="In Progress" value={activeTasks.length - pendingTasks.length} color="purple" />
        <StatsCard icon={<HiOutlineCheckCircle />} label="Completed" value={completedTasks.length} color="green" />
      </div>

      {/* Active Tasks */}
      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Active Tasks</h3>
          <Link to="/technician/tasks" style={{ fontSize: '0.85rem' }}>View All →</Link>
        </div>
        {activeTasks.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <span style={{ fontSize: '2rem' }}>✅</span>
            <p style={{ marginTop: '0.5rem' }}>No active tasks. You're all caught up!</p>
          </div>
        ) : (
          activeTasks.map((task) => (
            <Link to={`/complaints/${task._id}`} key={task._id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="complaint-item">
                <div className="complaint-header">
                  <div>
                    <div className="complaint-number">{task.complaintNumber}</div>
                    <div className="complaint-title">{task.title}</div>
                  </div>
                  <div className="complaint-badges">
                    <span className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '-')}`}>{task.status}</span>
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  </div>
                </div>
                <div className="complaint-meta">
                  <span className="complaint-meta-item">📍 {task.location?.area}</span>
                  <span className="complaint-meta-item">👤 {task.user?.name}</span>
                  <span className="complaint-meta-item">📞 {task.user?.phone}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default TechDashboard;
