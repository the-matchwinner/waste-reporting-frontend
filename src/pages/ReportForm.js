import { useState, useEffect } from "react";
import { createReport } from "../api";

// This is now a Modal overlay!
export default function ReportForm({ lat, lng, onClose, refresh }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [beforeImageUrl, setBeforeImageUrl] = useState("");
  const [intensityLevel, setIntensityLevel] = useState("low");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Attempt to reverse geocode the clicked location
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.display_name) {
          setAddress(data.display_name);
        }
      })
      .catch(err => console.error("Error reverse geocoding:", err));
  }, [lat, lng]);

  const handleReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await createReport({
        title,
        description,
        beforeImageUrl,
        address: address, // now defined!
        latitude: lat,
        longitude: lng,
        intensityLevel: intensityLevel
      }, token);

      if (!res.ok) {
        const errData = await res.json().catch(()=>({}));
        console.error("Backend Error Response:", errData);
        alert(`Failed to save! Server replied: ${errData.message || res.status}`);
        setLoading(false);
        return;
      }
      
      refresh(); // Refresh map markers
      onClose(); // Close the modal
    } catch (err) {
      console.error(err);
      alert("Network Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999 // Over leaflet map
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '32px', position: 'relative', background: 'rgba(15, 23, 42, 0.9)' }}>
        
        <button onClick={onClose} style={{
          position: 'absolute', right: '16px', top: '16px',
          background: 'transparent', border: 'none', color: 'white',
          fontSize: '1.5rem', cursor: 'pointer'
        }}>×</button>

        <h2 style={{marginTop: 0, marginBottom: '8px'}}>Report Waste 📸</h2>
        <p style={{color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem'}}>
          Pin placed at {lat.toFixed(4)}, {lng.toFixed(4)}
        </p>
        
        <form onSubmit={handleReport} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="text" className="glass-input" style={{marginBottom: 0}} placeholder="Location / Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <input type="text" className="glass-input" style={{marginBottom: 0}} placeholder="Title (E.g. Broken Trash Can)" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea className="glass-input" style={{marginBottom: 0}} placeholder="Description of the waste/issue" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <input type="url" className="glass-input" style={{marginBottom: 0}} placeholder="Before Image URL (Public Link)" value={beforeImageUrl} onChange={(e) => setBeforeImageUrl(e.target.value)} required />
          
          <div style={{ marginTop: '8px' }}>
            <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Waste Intensity</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {["low", "medium", "high"].map(lvl => (
                <button 
                  type="button" 
                  key={lvl}
                  onClick={() => setIntensityLevel(lvl)}
                  style={{
                    flex: 1, padding: '8px', borderRadius: '6px', cursor: 'pointer',
                    background: intensityLevel === lvl ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                    border: '1px solid ' + (intensityLevel === lvl ? 'var(--primary-hover)' : 'transparent'),
                    color: 'white', textTransform: 'capitalize', fontWeight: 600
                  }}
                >{lvl}</button>
              ))}
            </div>
          </div>
          
          <button type="submit" className="btn-premium" disabled={loading} style={{ marginTop: '16px', background: 'linear-gradient(135deg, var(--accent) 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)' }}>
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
}
