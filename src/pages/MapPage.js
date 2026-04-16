import { useState, useEffect } from "react";
import { getReports } from "../api"; 
import ReportForm from "./ReportForm"; 
import ReportCard from "../components/ReportCard"; 

export default function MapPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await getReports();
      setReports(data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      <h1>Map Page Working ✅</h1>

      {reports.length === 0 && <p>No reports yet</p>}

      {reports.map((r) => (
        <div key={r.id}>
          <h3>{r.title}</h3>
        </div>
      ))}
    </div>
  );
}