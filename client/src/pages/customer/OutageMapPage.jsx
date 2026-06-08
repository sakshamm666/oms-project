/**
 * ============================================
 * OUTAGE MAP PAGE - OutageMapPage.jsx
 * ============================================
 */

import OutageMap from '../../components/map/OutageMap';

const OutageMapPage = () => {
  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Outage Map 🗺️</h1>
          <p className="page-subtitle">Real-time view of power outages in your area</p>
        </div>
      </div>
      <OutageMap />
    </div>
  );
};

export default OutageMapPage;
