/**
 * ============================================
 * OUTAGE MAP - OutageMap.jsx
 * ============================================
 * 
 * Interactive map using Leaflet.js showing active outages.
 * Each outage is shown as a circle marker with a popup.
 */

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HiOutlineMapPin, HiOutlinePaperAirplane } from 'react-icons/hi2';
import outageService from '../../services/outageService';

// Sub-component to handle map centering and smooth following
const MapController = ({ center, isFollowing }) => {
  const map = useMap();
  useEffect(() => {
    if (center && isFollowing) {
      map.flyTo(center, map.getZoom(), {
        animate: true,
        duration: 1.5
      });
    }
  }, [center, isFollowing, map]);
  return null;
};

const OutageMap = () => {
  const [outages, setOutages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [mapCenter, setMapCenter] = useState([22.7196, 75.8577]); // Default Indore
  const watchId = useRef(null);

  useEffect(() => {
    // 1. Fetch Outages
    const fetchOutages = async () => {
      try {
        const data = await outageService.getAll();
        setOutages(data);
      } catch (error) {
        console.error('Failed to fetch outages:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOutages();

    // 2. Start Live Location Tracking
    if (navigator.geolocation) {
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newPos = [latitude, longitude];
          setUserLocation(newPos);
          if (isFollowing) {
            setMapCenter(newPos);
          }
        },
        (error) => console.error("Location tracking error:", error),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    return () => {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
    };
  }, [isFollowing]);

  const toggleFollow = () => {
    setIsFollowing(!isFollowing);
    if (!isFollowing && userLocation) {
      setMapCenter(userLocation);
    }
  };

  // Color based on outage status
  const getColor = (status) => {
    switch (status) {
      case 'Active': return '#ff4444';
      case 'Under Repair': return '#ffab00';
      case 'Restored': return '#00e676';
      default: return '#3b82f6';
    }
  };

  // Pulse icon for User and Outages
  const createDivIcon = (className, color) => {
    return L.divIcon({
      className: `custom-div-icon`,
      html: `<div class="${className}" style="background: ${color};"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p>Loading HD Map...</p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Map Controls */}
      <div className="map-controls">
        <button 
          className={`map-btn ${isFollowing ? 'active' : ''}`} 
          onClick={toggleFollow} 
          title={isFollowing ? "Stop Following" : "Follow My Location"}
        >
          <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)' }} />
        </button>
      </div>

      <div className="outage-map-container" style={{ borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <MapController center={userLocation} isFollowing={isFollowing} />
          
          {/* ESRI High-Definition Street Map (Google Maps Style) */}
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          />

          {/* User Location Marker */}
          {userLocation && (
            <Marker position={userLocation} icon={createDivIcon('user-pulse-marker', '#3b82f6')}>
              <Popup>
                <div style={{ textAlign: 'center', fontWeight: 600 }}>You are here</div>
              </Popup>
            </Marker>
          )}

          {/* Outage Markers */}
          {outages.map((outage) => {
            const pos = [
              outage.affectedArea?.coordinates?.lat || 22.7196,
              outage.affectedArea?.coordinates?.lng || 75.8577,
            ];

            return (
              <div key={outage._id}>
                <CircleMarker
                  center={pos}
                  radius={outage.severity === 'Critical' ? 45 : 30}
                  pathOptions={{
                    color: getColor(outage.status),
                    fillColor: getColor(outage.status),
                    fillOpacity: 0.12,
                    weight: 1,
                  }}
                />
                
                <Marker position={pos} icon={createDivIcon(outage.status === 'Active' ? 'pulse-marker' : 'pulse-marker-warning', getColor(outage.status))}>
                  <Popup>
                    <div style={{ minWidth: '200px', padding: '5px' }}>
                      <div className="popup-title">{outage.affectedArea?.name}</div>
                      <div className="popup-detail" style={{ fontWeight: 600, color: getColor(outage.status) }}>
                        {outage.status === 'Active' ? '🚨 OUTAGE ACTIVE' : '🔧 UNDER REPAIR'}
                      </div>
                      <div className="popup-detail">🆔 {outage.outageId}</div>
                      <div className="popup-detail">⚡ {outage.cause}</div>
                      <div className="popup-detail">👥 ~{outage.estimatedCustomersAffected} affected</div>
                      {outage.estimatedRestorationTime && (
                        <div className="popup-detail" style={{ marginTop: '10px', color: '#2563eb', fontWeight: 700 }}>
                          🕐 Fixed by: {new Date(outage.estimatedRestorationTime).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              </div>
            );
          })}
        </MapContainer>
      </div>

      {/* Modern Legend */}
      <div className="glass-card" style={{ marginTop: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '1rem' }}>
        <div className="map-legend" style={{ justifyContent: 'center' }}>
          <div className="legend-item"><div className="legend-dot active" style={{ background: '#ff4444' }}></div>Active</div>
          <div className="legend-item"><div className="legend-dot repair" style={{ background: '#ffab00' }}></div>Repairing</div>
          <div className="legend-item"><div className="legend-dot" style={{ background: '#3b82f6' }}></div>Your Location</div>
        </div>
      </div>
    </div>
  );
};

export default OutageMap;
