/**
 * ============================================
 * ADMIN DASHBOARD - AdminDashboard.jsx
 * ============================================
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatsCard from '../../components/dashboard/StatsCard';
import notificationService from '../../services/notificationService';
import {
  HiOutlineClipboardDocumentList, HiOutlineBolt, HiOutlineUsers,
  HiOutlineClock, HiOutlineCheckCircle, HiOutlineExclamationTriangle,
} from 'react-icons/hi2';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashData, trendData] = await Promise.all([
          notificationService.getDashboardStats(),
          notificationService.getTrends(7),
        ]);
        setStats(dashData);
        setTrends(trendData);
      } catch (error) {
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="spinner-container"><div className="spinner"></div><p style={{ color: 'var(--text-muted)' }}>Loading dashboard...</p></div>;
  }

  const s = stats?.stats || {};
  const COLORS = ['#00d4ff', '#ffab00', '#ff4444', '#00e676', '#a78bfa', '#ff6b9d', '#448aff'];

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard 🎛️</h1>
          <p className="page-subtitle">Real-time system overview and performance metrics</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatsCard icon={<HiOutlineClipboardDocumentList />} label="Total Complaints" value={s.totalComplaints || 0} color="blue" />
        <StatsCard icon={<HiOutlineClock />} label="Pending" value={s.pendingComplaints || 0} color="orange" subtitle="Need attention" />
        <StatsCard icon={<HiOutlineExclamationTriangle />} label="Active Outages" value={s.activeOutages || 0} color="red" subtitle="Currently active" />
        <StatsCard icon={<HiOutlineCheckCircle />} label="Resolved" value={s.resolvedComplaints || 0} color="green" />
        <StatsCard icon={<HiOutlineUsers />} label="Technicians" value={`${s.availableTechnicians || 0}/${s.totalTechnicians || 0}`} color="purple" subtitle="Available / Total" />
        <StatsCard icon={<HiOutlineBolt />} label="Total Outages" value={s.totalOutages || 0} color="blue" subtitle={`${s.restoredOutages || 0} restored`} />
      </div>

      {/* Charts Section */}
      <div className="content-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))' }}>
        {/* Trend Visualization */}
        <div className="glass-card chart-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Weekly Activity Trends</h3>
            <span style={{ fontSize: '0.75rem', opacity: 0.6 }}>Last 7 Days</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trends?.trends || []}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="_id" 
                tick={{ fill: '#a0a0b8', fontSize: 11 }} 
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return d.toLocaleDateString('en-US', { weekday: 'short' });
                }} 
              />
              <YAxis tick={{ fill: '#a0a0b8', fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                itemStyle={{ color: '#00d4ff', fontSize: '12px' }}
                labelStyle={{ marginBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}
              />
              <Area type="monotone" dataKey="count" stroke="#00d4ff" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" animationDuration={1500} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown with Legend */}
        <div className="glass-card chart-container">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Distribution by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie 
                data={trends?.categoryBreakdown || []} 
                cx="50%" 
                cy="50%" 
                innerRadius={70} 
                outerRadius={100} 
                paddingAngle={5}
                dataKey="count" 
                nameKey="_id" 
                animationBegin={200}
                animationDuration={1200}
              >
                {(trends?.categoryBreakdown || []).map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="rgba(0,0,0,0.1)" />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '0.8rem' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="content-grid" style={{ marginTop: '1.5rem' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Complaints</h3>
            <Link to="/admin/complaints" style={{ fontSize: '0.85rem' }}>View All →</Link>
          </div>
          {(stats?.recentComplaints || []).map((c) => (
            <div key={c._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{c.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>by {c.user?.name} • {new Date(c.createdAt).toLocaleDateString()}</div>
              </div>
              <span className={`badge badge-${c.status?.toLowerCase().replace(/\s+/g, '-')}`}>{c.status}</span>
            </div>
          ))}
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Outages</h3>
            <Link to="/admin/outages" style={{ fontSize: '0.85rem' }}>View All →</Link>
          </div>
          {(stats?.recentOutages || []).map((o) => (
            <div key={o._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{o.affectedArea?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.cause} • {o.type}</div>
              </div>
              <span className={`badge badge-${o.status?.toLowerCase().replace(/\s+/g, '-')}`}>{o.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
