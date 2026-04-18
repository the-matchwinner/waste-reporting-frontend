import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, registerVolunteer } from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVolunteer, setIsVolunteer] = useState(false);
  const [govId, setGovId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const fn = isVolunteer ? registerVolunteer : registerUser;
      const payload = { name, email, password };
      if (isVolunteer) {
        if (!govId) throw new Error("Government ID is required for volunteers");
        payload.governmentId = govId;
      }

      const res = await fn(payload);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }
      
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("userId", data.id);
        navigate("/");
        window.location.reload(); 
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2 style={{marginTop: 0, marginBottom: '8px'}}>Join EcoSmart</h2>
        <p style={{color: 'var(--text-muted)', marginBottom: '32px'}}>Create an account to clean your city.</p>
        
        {error && <div style={{background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '16px'}}>{error}</div>}

        <div style={{display: 'flex', marginBottom: '24px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '12px'}}>
          <button 
            style={{flex: 1, padding: '8px', border: 'none', background: !isVolunteer ? 'var(--primary)' : 'transparent', color: 'white', borderRadius: '8px', cursor: 'pointer', transition: '0.3s'}}
            onClick={() => setIsVolunteer(false)}
          >Citizen</button>
          <button 
            style={{flex: 1, padding: '8px', border: 'none', background: isVolunteer ? 'var(--primary)' : 'transparent', color: 'white', borderRadius: '8px', cursor: 'pointer', transition: '0.3s'}}
            onClick={() => setIsVolunteer(true)}
          >Volunteer</button>
        </div>

        <form onSubmit={handleRegister}>
          <input type="text" className="glass-input" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input type="email" className="glass-input" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" className="glass-input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          
          {isVolunteer && (
            <input type="text" className="glass-input" placeholder="Government ID (E.g. License, Passport)" value={govId} onChange={(e) => setGovId(e.target.value)} required />
          )}

          <button type="submit" className="btn-premium" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <p style={{textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)'}}>
          Already have an account? <Link to="/login" style={{color: 'var(--primary)', textDecoration: 'none'}}>Login</Link>
        </p>
      </div>
    </div>
  );
}
