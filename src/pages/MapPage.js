import { useState, useEffect } from "react";
import { getReports } from "../api"; 
import MapView from "../components/MapView"; 
import ReportCard from "../components/ReportCard"; 
import { Link } from "react-router-dom";

export default function MapPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await getReports();
      setReports(data || []);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      {/* We pass the live database reports down to the MapView component */}
      <MapView liveReports={reports} refresh={loadReports} />
    </div>
  );
}