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

export default function MapView({ user, setUser }) {
  const INDIA_CENTER = [22.5937, 78.9629];

  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [tempMarker, setTempMarker] = useState(null);

  const [heatmapOn, setHeatmapOn] = useState(false);
  const [heatLayer, setHeatLayer] = useState(null);

  const [mapStyle, setMapStyle] = useState("default");
  const [previousPosition, setPreviousPosition] = useState(null);

  const role = user?.role || "public";

  /* ---------------- ADD MARKER ---------------- */

  const addMarker = (position, level) => {
    setMarkers([
      ...markers,
      {
        id: Date.now(),
        position,
        level,
        status: "pending",
        reports: 1,
      },
    ]);
    setTempMarker(null);
  };

  /* ---------------- DASHBOARD ---------------- */

  const total = markers.length;
  const pending = markers.filter((m) => m.status === "pending").length;
  const claimed = markers.filter((m) => m.status === "claimed").length;
  const completed = markers.filter((m) => m.status === "completed").length;

  const high = markers.filter((m) => m.level === "high").length;
  const medium = markers.filter((m) => m.level === "medium").length;
  const low = markers.filter((m) => m.level === "low").length;

  const progress =
    total === 0 ? 0 : Math.round((completed / total) * 100);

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

  /* ---------------- CONTROLS ---------------- */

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
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>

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

        <p>🔴 {high} | 🟡 {medium} | 🟢 {low}</p>

        <button onClick={() => setHeatmapOn(!heatmapOn)}>Heatmap</button>
        <button onClick={locateMe}>Locate</button>
        <button onClick={resetView}>Reset</button>
        <button onClick={goBack}>Back</button>

        <button onClick={() => setMapStyle("default")}>Default</button>
        <button onClick={() => setMapStyle("dark")}>Dark</button>
        <button onClick={() => setMapStyle("terrain")}>Terrain</button>

        <button
          style={{ background: "red", color: "white" }}
          onClick={() => {
            localStorage.removeItem("user");
            setUser(null);
          }}
        >
          Logout
        </button>
      </div>

      {/* MAP */}
      <div style={{ flex: 1 }}>
        <MapContainer center={INDIA_CENTER} zoom={5} style={{ height: "100%" }}>
          <MapController setMap={setMap} />
          <TileLayer url={getTileUrl()} />
          <ClickHandler setTempMarker={setTempMarker} />

          {/* TEMP MARKER (BLUE) */}
          {tempMarker && (
            <Marker position={tempMarker} icon={blueIcon}>
              <Popup>
                <button onClick={() => addMarker(tempMarker, "low")}>Low</button>
                <button onClick={() => addMarker(tempMarker, "medium")}>Medium</button>
                <button onClick={() => addMarker(tempMarker, "high")}>High</button>
              </Popup>
            </Marker>
          )}

          {/* FINAL MARKERS */}
          {markers.map((m) => (
            <Marker key={m.id} position={m.position} icon={getIcon(m)}>
              <Popup>
                <p>{m.level}</p>

                {role === "volunteer" && (
                  <>
                    {m.status === "pending" && (
                      <button onClick={() =>
                        setMarkers(prev =>
                          prev.map(x =>
                            x.id === m.id ? { ...x, status: "claimed" } : x
                          )
                        )
                      }>Claim</button>
                    )}

                    {m.status === "claimed" && (
                      <button onClick={() =>
                        setMarkers(prev =>
                          prev.map(x =>
                            x.id === m.id ? { ...x, status: "completed" } : x
                          )
                        )
                      }>Done</button>
                    )}
                  </>
                )}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}