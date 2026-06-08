/**
 * ============================================
 * STATS CARD - StatsCard.jsx
 * ============================================
 * 
 * Reusable dashboard stat card component.
 * Shows an icon, label, and value.
 */

const StatsCard = ({ icon, label, value, color = 'blue', subtitle }) => {
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-change">{subtitle}</div>}
      </div>
    </div>
  );
};

export default StatsCard;
