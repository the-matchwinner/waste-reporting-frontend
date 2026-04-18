import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login({ email, password });
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("userId", data.id);
        navigate("/");
        window.location.reload(); // Quick refresh of app state
      } else {
        setError("Invalid response from server");
      }
    } catch (err) {
      setError("Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2 style={{marginTop: 0, marginBottom: '8px'}}>Welcome Back</h2>
        <p style={{color: 'var(--text-muted)', marginBottom: '32px'}}>Sign in to manage smart waste reports.</p>
        
        {error && <div style={{background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '16px'}}>{error}</div>}

        <form onSubmit={handleLogin}>
          <input 
            type="email" 
            className="glass-input" 
            placeholder="Citizen Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
          <input 
            type="password" 
            className="glass-input" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
          
          <button type="submit" className="btn-premium" disabled={loading}>
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>

        <p style={{textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)'}}>
          Don't have an account? <Link to="/register" style={{color: 'var(--primary)', textDecoration: 'none'}}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
