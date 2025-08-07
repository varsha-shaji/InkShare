import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Sidebar = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetch("http://localhost:5000/api/auth/profile", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated");
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/login");
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) return null;

  const links = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Profile", path: "/profile" },
    { label: "My Documents", path: "/documents" },
    { label: "Shared With Me", path: "/shared" },
    { label: "Invitations", path: "/invitations" },
  ];

  const imgUrl = user.avatar ? `http://localhost:5000/${user.avatar.replace(/\\/g, "/")}` : "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.fullName);

  return (
    <div style={{ width: 220, background: "#23233b", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", padding: 24, Height: "100vh", marginTop: '47px', marginLeft: '-20px', boxShadow: "2px 0 8px #0001" }}>
      <div style={{ marginBottom: 20, textAlign: "center" }}>
        <img
          src={imgUrl}
          alt="avatar"
          style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", marginBottom: 12, border: "2px solid #fff" }}
        />
        <div style={{ fontWeight: 600, fontSize: 18 }}>{user.fullName}</div>
        <div style={{ fontSize: 14, color: "#c9ada7" }}>{user.email}</div>
      </div>
      <div style={{ width: "100%" }}>
        {links.map(link => (
          <SidebarButton
            key={link.path}
            active={location.pathname === link.path}
            onClick={() => navigate(link.path)}
          >
            {link.label}
          </SidebarButton>
        ))}
        <SidebarButton onClick={handleLogout} style={{ color: "#e63946" }}>Logout</SidebarButton>
      </div>
    </div>
  );
};

const SidebarButton = ({ active, children, style, ...props }) => {
  const [hover, setHover] = useState(false);
  return (
    <button
      {...props}
      style={{
        width: "100%",
        padding: "14px 10px",
        background: active ? "#39396a" : hover ? "#2d2d4d" : "none",
        border: "none",
        color: style?.color || (active ? "#fff" : "#fff"),
        fontSize: 16,
        textAlign: "left",
        cursor: "pointer",
        marginBottom: 8,
        borderRadius: 6,
        transition: "background 0.2s, color 0.2s",
        fontWeight: active ? 700 : 400,
        ...style,
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {children}
    </button>
  );
};

export default Sidebar;
