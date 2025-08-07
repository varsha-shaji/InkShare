import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from 'sweetalert2';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        // Save token to localStorage or context
        localStorage.setItem('token', data.token);
        localStorage.setItem('lastLogin', new Date().toISOString());
        Swal.fire('Success', 'Login successful!', 'success');
        navigate('/dashboard'); // or wherever your dashboard route is
      } else {
        Swal.fire('Error', data.message || 'Login failed', 'error');
      }
    } catch (err) {
      Swal.fire('Error', 'Error connecting to server', 'error');
    }
  };

  return (
    <div style={{ minHeight: "100vh", width: '100vw', overflow: 'hidden', position: 'relative' ,margin:'-8px'}}>
      {/* Animated Gradient Background */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 0,
        background: 'linear-gradient(-45deg, #22223b, #4a4e69, #9a8c98, #c9ada7, #f2e9e4)',
        backgroundSize: '400% 400%',
        animation: 'gradientBG 12s ease infinite',
      }} />
      {/* Keyframes for animation */}
      <style>{`
        @keyframes gradientBG {
          0% {background-position: 0% 50%;}
          50% {background-position: 100% 50%;}
          100% {background-position: 0% 50%;}
        }
      `}</style>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", position: 'relative', zIndex: 1, backdropFilter: 'blur(2px)' }}>
        <h2 style={{ color: "#fff", textShadow: '0 2px 16px #22223b99' }}>Login to InkShare</h2>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 300 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ padding: "0.75rem", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{ padding: "0.75rem", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <button type="submit" style={{ padding: "0.75rem", background: "#22223b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            Login
          </button>
        </form>
        <p style={{ marginTop: 16, color: '#fff', textShadow: '0 1px 8px #22223b55' }}>
          Don't have an account? <Link to="/register" style={{ color: '#f2e9e4', textDecoration: 'underline' }}>Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

