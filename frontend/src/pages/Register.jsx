import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from 'sweetalert2';

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatar, setAvatar] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      Swal.fire('Error', 'Passwords do not match', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('fullName', name); // or 'fullName' if that's your backend field
    formData.append('email', email);
    formData.append('password', password);
    if (avatar) formData.append('avatar', avatar);
  
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        Swal.fire('Success', 'Registration successful!', 'success');
        navigate('/login');
      } else {
        Swal.fire('Error', data.message || 'Registration failed', 'error');
      }
    } catch (err) {
      Swal.fire('Error', 'Error connecting to server', 'error');
    }
  };

  return (
    <div style={{ minHeight: "100vh", width: '100vw', overflow: 'hidden', position: 'relative',margin:'-8px' }}>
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
        <h2 style={{ color: "#fff", textShadow: '0 2px 16px #22223b99' }}>Register for InkShare</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 300 }}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            style={{ padding: "0.75rem", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ padding: "0.75rem", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <input
            type="file"
            accept="image/*"
            onChange={e => setAvatar(e.target.files[0])}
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
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            style={{ padding: "0.75rem", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <button type="submit" style={{ padding: "0.75rem", background: "#22223b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            Register
          </button>
        </form>
        <p style={{ marginTop: 16, color: '#fff', textShadow: '0 1px 8px #22223b55' }}>
          Already have an account? <Link to="/login" style={{ color: '#f2e9e4', textDecoration: 'underline' }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

