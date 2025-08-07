import React from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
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
        <h1 style={{ fontSize: "3rem", color: "#fff", marginBottom: "0.5rem", textShadow: '0 2px 16px #22223b99' }}>InkShare</h1>
        <p style={{ fontSize: "1.5rem", color: "#f2e9e4", marginBottom: "2rem", textShadow: '0 1px 8px #22223b55' }}>
          Collaborate. Create. Share. Real-time document editing for everyone.
        </p>
        <button
          style={{
            padding: "0.75rem 2rem",
            fontSize: "1.2rem",
            background: "#22223b",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(34,34,59,0.1)"
          }}
          onClick={() => navigate("/login")}
        >
          Login
        </button>
      </div>
    </div>
  );
};

export default Home;
