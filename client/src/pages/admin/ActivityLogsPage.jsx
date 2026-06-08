import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiOutlineDocumentText, HiOutlineClock, HiOutlineUser, HiOutlineInformationCircle } from 'react-icons/hi2';

const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/activity');
        if (res.data.success) {
          setLogs(res.data.data);
        }
      } catch (error) {
        toast.error('Failed to fetch activity logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getActionColor = (action) => {
    switch (action) {
      case 'USER_CREATE':
      case 'OUTAGE_CREATE':
        return '#10b981'; // Green
      case 'USER_DELETE':
        return '#ef4444'; // Red
      case 'PASSWORD_CHANGE':
      case 'PROFILE_UPDATE':
        return '#f59e0b'; // Orange
      case 'LOGIN':
        return '#3b82f6'; // Blue
      default:
        return 'var(--text-secondary)';
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">System Activity Logs 📜</h1>
          <p className="page-subtitle">Historical record of all critical system mutations</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner-container"><div className="spinner"></div></div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 1.5rem' }}>Timestamp</th>
                <th style={{ padding: '1rem 1.5rem' }}>User</th>
                <th style={{ padding: '1rem 1.5rem' }}>Action</th>
                <th style={{ padding: '1rem 1.5rem' }}>Entity</th>
                <th style={{ padding: '1rem 1.5rem' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                      <HiOutlineClock style={{ opacity: 0.6 }} />
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <HiOutlineUser style={{ opacity: 0.6 }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{log.user?.name}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{log.user?.role}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: 700, 
                      padding: '2px 8px', 
                      borderRadius: '4px', 
                      backgroundColor: `${getActionColor(log.action)}20`,
                      color: getActionColor(log.action),
                      border: `1px solid ${getActionColor(log.action)}40`
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem' }}>
                    {log.targetType}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <HiOutlineInformationCircle style={{ flexShrink: 0 }} />
                      {log.details}
                    </div>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', opacity: 0.5 }}>
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ActivityLogsPage;
