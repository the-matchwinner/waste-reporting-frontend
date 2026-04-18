import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav className="premium-nav">
      <Link to="/" className="nav-brand">EcoSmart 🌍</Link>
      
      <div className="nav-links" style={{ display: 'flex', alignItems: 'center' }}>
        {token && (
          <button onClick={() => alert("Tap anywhere on the map to pin a new waste report!")} style={{
            background: 'var(--accent)',
            padding: '6px 12px',
            border: 'none',
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontWeight: 600
          }}>+ New Report</button>
        )}

        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" style={{ 
              background: 'var(--primary)', 
              padding: '6px 16px', 
              borderRadius: '20px' 
            }}>Register</Link>
          </>
        ) : (
          <button 
            onClick={handleLogout}
            style={{
              marginLeft: '24px',
              background: 'transparent',
              color: 'var(--text-muted)',
              border: '1px solid var(--glass-border)',
              padding: '6px 16px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}