// src/components/MapView.js

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import "leaflet.heat/dist/leaflet-heat.js";
import ReportForm from "../pages/ReportForm";
import ReportCard from "./ReportCard";

/* ---------------- ICONS ---------------- */

const redIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

const greenIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});

const yellowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32],
});

const blueIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  iconSize: [32, 32],
});

/* ---------------- HELPERS ---------------- */

function MapController({ setMap }) {
  const map = useMap();
  setMap(map);
  return null;
}

function ClickHandler({ setTempMarker }) {
  useMapEvents({
    click(e) {
      setTempMarker(e.latlng);
    },
  });
  return null;
}

/* ---------------- MAIN ---------------- */

export default function MapView({ liveReports = [], refresh }) {
  const INDIA_CENTER = [22.5937, 78.9629];

  const [map, setMap] = useState(null);
  const [tempMarker, setTempMarker] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState("map");

  const [heatmapOn, setHeatmapOn] = useState(false);
  const [heatLayer, setHeatLayer] = useState(null);

  const [mapStyle, setMapStyle] = useState("default");
  const [previousPosition, setPreviousPosition] = useState(null);

  const role = localStorage.getItem("role") || "public";
  
  // High confidence parsing of backend reports to map markers
  const markers = liveReports.filter(r => r.latitude && r.longitude).map(r => ({
    id: r.id,
    position: { lat: r.latitude, lng: r.longitude },
    level: r.intensityLevel || "low", 
    status: r.status === "PENDING" ? "pending" : r.status === "IN_PROGRESS" ? "claimed" : "completed",
    raw: r
  }));

  const total = markers.length;
  const pending = markers.filter((m) => m.status === "pending").length;
  const claimed = markers.filter((m) => m.status === "claimed").length;
  const completed = markers.filter((m) => m.status === "completed").length;

  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  /* ---------------- HEATMAP ---------------- */

  useEffect(() => {
    if (!map) return;

    if (heatLayer) map.removeLayer(heatLayer);

    if (heatmapOn && markers.length > 0) {
      const points = markers.map((m) => {
        const base =
          m.level === "high" ? 1.5 :
          m.level === "medium" ? 1.0 : 0.5;

        return [m.position.lat, m.position.lng, base];
      });

      const layer = window.L.heatLayer(points, {
        radius: 40,
        blur: 25,
      });

      layer.addTo(map);
      setHeatLayer(layer);
    }
  }, [heatmapOn, markers, map]);

  /* ---------------- MAP STYLE ---------------- */

  const getTileUrl = () => {
    if (mapStyle === "dark")
      return "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    if (mapStyle === "terrain")
      return "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png";
    return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  };

  /* ---------------- LEADERBOARDS ---------------- */

  const cityCounts = {};
  const userCounts = {};

  liveReports.forEach(r => {
    if (r.status !== 'RESOLVED' && r.address) {
       const parts = r.address.split(',');
       let broadCity = parts.length >= 4 ? parts[parts.length - 4].trim() : parts[parts.length - 2]?.trim();
       if (!broadCity) broadCity = "Unknown Area";
       cityCounts[broadCity] = (cityCounts[broadCity] || 0) + 1;
    }

    if (r.user) {
       userCounts[r.user.name] = (userCounts[r.user.name] || 0) + 1;
    }
  });

  const cityLeaderboard = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);
  const userLeaderboard = Object.entries(userCounts).sort((a, b) => b[1] - a[1]);

  /* ---------------- CONTROLS & SEARCH ---------------- */

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || !map) return;
    
    setIsSearching(true);
    setSearchResults([]); // clear previous
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5&countrycodes=in`);
      const data = await res.json();
      
      if (data && data.length > 0) {
        setSearchResults(data);
      } else {
        alert("Location not found. Try a different search term.");
      }
    } catch (err) {
      console.error(err);
      alert("Error searching for location.");
    } finally {
      setIsSearching(false);
    }
  };

  const locateMe = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setPreviousPosition(map.getCenter());
      map.setView([pos.coords.latitude, pos.coords.longitude], 15);
    });
  };

  const resetView = () => {
    map.setView(INDIA_CENTER, 5);
  };

  const goBack = () => {
    if (previousPosition) map.setView(previousPosition, 13);
  };

  /* ---------------- ICON LOGIC ---------------- */

  const getIcon = (m) => {
    if (m.level === "high") return redIcon;
    if (m.level === "medium") return yellowIcon;
    return greenIcon;
  };

  /* ---------------- UI ---------------- */

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>

      {/* SIDEBAR */}
      <div style={{
        width: "260px",
        background: "#1e293b",
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "12px"
      }}>
        <h2>Dashboard</h2>

        <p>Role: {role}</p>
        <p>Total: {total}</p>

        <div>
          <h4>Progress</h4>
          <div style={{ background: "#334155", borderRadius: "10px" }}>
            <div style={{
              width: `${progress}%`,
              background: "green",
              textAlign: "center",
              padding: "4px"
            }}>
              {progress}%
            </div>
          </div>
        </div>

        <p>Pending: {pending}</p>
        <p>Claimed: {claimed}</p>
        <p>Done: {completed}</p>

        <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
          <button onClick={() => setActiveTab("map")} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', background: activeTab === 'map' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer' }}>Map</button>
          <button onClick={() => setActiveTab("personal")} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', background: activeTab === 'personal' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer' }}>Me</button>
          <button onClick={() => setActiveTab("global")} style={{ flex: 1, padding: '8px', borderRadius: '4px', border: 'none', background: activeTab === 'global' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer' }}>Global</button>
        </div>

        <div style={{ marginTop: '16px', marginBottom: '16px' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: searchResults.length > 0 ? '8px' : '0' }}>
            <input 
              type="text" 
              placeholder="Search city/area..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1, padding: '8px', borderRadius: '4px', border: 'none',
                background: 'rgba(255,255,255,0.1)', color: 'white', outline: 'none'
              }}
            />
            <button type="submit" disabled={isSearching} style={{
              padding: '8px 12px', background: 'var(--primary)', color: 'white',
              border: 'none', borderRadius: '4px', cursor: 'pointer'
            }}>
              {isSearching ? "..." : "Go"}
            </button>
          </form>
          
          {searchResults.length > 0 && (
            <div style={{ background: '#334155', borderRadius: '4px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {searchResults.map((result, i) => (
                <div 
                  key={i}
                  style={{ 
                    padding: '8px', 
                    borderBottom: i === searchResults.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.1)', 
                    cursor: 'pointer', 
                    fontSize: '0.8rem',
                    lineHeight: '1.2'
                  }}
                  onClick={() => {
                    setPreviousPosition(map.getCenter());
                    if (result.boundingbox) {
                      const bounds = [
                        [parseFloat(result.boundingbox[0]), parseFloat(result.boundingbox[2])],
                        [parseFloat(result.boundingbox[1]), parseFloat(result.boundingbox[3])]
                      ];
                      map.fitBounds(bounds, { maxZoom: 18 });
                    } else {
                      map.setView([parseFloat(result.lat), parseFloat(result.lon)], 18);
                    }
                    setSearchResults([]);
                    setSearchQuery(result.name || result.display_name.split(',')[0]);
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {result.display_name}
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={locateMe} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Locate Me</button>
        <button onClick={resetView} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Reset View</button>
        <button onClick={goBack} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Go Back</button>

        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button onClick={() => setMapStyle("default")} style={{ background: mapStyle==='default'?'var(--primary)':'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Default Map</button>
          <button onClick={() => setMapStyle("dark")} style={{ background: mapStyle==='dark'?'var(--primary)':'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Dark Map</button>
          <button onClick={() => setMapStyle("terrain")} style={{ background: mapStyle==='terrain'?'var(--primary)':'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', cursor: 'pointer' }}>Terrain</button>
        </div>

        <button
          style={{ background: "red", color: "white" }}
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          Logout
        </button>
      </div>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, position: 'relative' }}>
        
        {activeTab === 'map' && (
          <MapContainer center={INDIA_CENTER} zoom={5} style={{ height: "100%" }}>
            <MapController setMap={setMap} />
            <TileLayer url={getTileUrl()} />
            
            {/* User must be logged in to place a marker */}
            {localStorage.getItem("token") && <ClickHandler setTempMarker={setTempMarker} />}

            {/* FINAL MARKERS (Hiding completed) */}
            {markers.filter(m => m.status !== "completed").map((m) => (
              <Marker key={m.id} position={m.position} icon={getIcon(m)}>
                <Popup>
                  <div style={{ minWidth: '150px' }}>
                    <h4 style={{ margin: '0 0 8px 0', color: 'black' }}>{m.raw.title}</h4>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem' }}>{m.raw.description}</p>
                    
                    <img src={m.raw.beforeImageUrl} alt="before" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px', marginBottom: '8px' }} />

                    {role === "VOLUNTEER" && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {m.raw.status === "PENDING" && (
                          <button style={{ padding: '6px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={async () => {
                            const { claimReport } = await import('../api');
                            await claimReport(m.raw.id, localStorage.getItem('token'));
                            refresh();
                          }}>Claim Report</button>
                        )}

                        {m.raw.status === "IN_PROGRESS" && m.raw.volunteer?.id === parseInt(localStorage.getItem('userId')) && (
                          <button style={{ padding: '6px', background: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={async () => {
                            const afterImageUrl = prompt('Enter AFTER image URL:');
                            if (afterImageUrl) {
                              const { resolveReport } = await import('../api');
                              await resolveReport(m.raw.id, { afterImageUrl }, localStorage.getItem('token'));
                              refresh();
                            }
                          }}>Mark as Resolved</button>
                        )}
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}

        {activeTab === 'personal' && (
          <div style={{ height: '100%', overflowY: 'auto', padding: '32px', background: 'var(--bg-dark)' }}>
            <h2 style={{ color: 'white', marginBottom: '24px' }}>My Personal Reports 👤</h2>
            {liveReports.filter(r => r.user?.id === parseInt(localStorage.getItem('userId'))).length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>You haven't reported anything yet.</p>
            ) : (
              liveReports.filter(r => r.user?.id === parseInt(localStorage.getItem('userId'))).map(report => (
                <ReportCard key={report.id} report={report} refresh={refresh} />
              ))
            )}
          </div>
        )}

        {activeTab === 'global' && (
          <div style={{ height: '100%', overflowY: 'auto', padding: '32px', background: 'var(--bg-dark)', color: 'white' }}>
            <h2 style={{ marginBottom: '24px' }}>Global Analytics Hub 🌍</h2>
            
            <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
              <div className="glass-panel" style={{ flex: 1, minWidth: '300px', padding: '24px' }}>
                <h3 style={{ marginBottom: '16px', color: '#fbbf24', marginTop: 0 }}>🔥 Priority Areas</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>Areas with the most unresolved waste reports.</p>
                {cityLeaderboard.map(([city, count], idx) => (
                  <div key={city} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <span><span style={{color:'var(--text-muted)', marginRight:'8px'}}>#{idx+1}</span>{city}</span>
                    <span style={{ fontWeight: 'bold' }}>{count} open reports</span>
                  </div>
                ))}
                {cityLeaderboard.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No open reports.</p>}
              </div>

              <div className="glass-panel" style={{ flex: 1, minWidth: '300px', padding: '24px' }}>
                <h3 style={{ marginBottom: '16px', color: '#34d399', marginTop: 0 }}>👤 Top Citizens</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>Citizens who have reported the most waste.</p>
                {userLeaderboard.map(([name, count], idx) => (
                  <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <span><span style={{color:'var(--text-muted)', marginRight:'8px'}}>#{idx+1}</span>{name}</span>
                    <span style={{ fontWeight: 'bold' }}>{count} locations</span>
                  </div>
                ))}
                {userLeaderboard.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No users have reported yet.</p>}
              </div>
            </div>
          </div>
        )}
        
        {/* Render the Report Modal if tempMarker is active */}
        {tempMarker && activeTab === 'map' && (
          <ReportForm 
            lat={tempMarker.lat} 
            lng={tempMarker.lng} 
            onClose={() => setTempMarker(null)} 
            refresh={refresh} 
          />
        )}
      </div>
    </div>
  );
}