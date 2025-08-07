import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import HeaderBar from "./HeaderBar";
import Swal from 'sweetalert2';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("http://localhost:5000/api/auth/profile", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        setFullName(data.user.fullName);
        setPreview(data.user.avatar ? `http://localhost:5000/${data.user.avatar.replace(/\\/g, "/")}` : "");
      });
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    setAvatar(file);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      // Update profile info
      await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ fullName }),
      });
      // Update avatar if changed
      if (avatar) {
        const formData = new FormData();
        formData.append("avatar", avatar);
        await fetch("http://localhost:5000/api/auth/profile-image", {
          method: "PUT",
          headers: { Authorization: "Bearer " + token },
          body: formData,
        });
      }
      window.location.reload();
    } catch (err) {
      Swal.fire('Error', 'Error updating profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    if (newPassword !== confirmPassword) {
      setPasswordMsg("New passwords do not match");
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setPasswordMsg("Password updated successfully");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordMsg(data.message || "Error updating password");
      }
    } catch (err) {
      setPasswordMsg("Error connecting to server");
    }
  };

  if (!user) return null;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <HeaderBar />
      <Sidebar />
      <div style={{ flex: 1, padding: "80px 40px 40px 260px" }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 32 }}>
          <button
            onClick={() => setActiveSection("profile")}
            style={{
              padding: "10px 24px",
              background: activeSection === "profile" ? "#22223b" : "#fff",
              color: activeSection === "profile" ? "#fff" : "#22223b",
              border: "1px solid #22223b",
              borderRadius: 4,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveSection("password")}
            style={{
              padding: "10px 24px",
              background: activeSection === "password" ? "#22223b" : "#fff",
              color: activeSection === "password" ? "#fff" : "#22223b",
              border: "1px solid #22223b",
              borderRadius: 4,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Change Password
          </button>
        </div>
        {activeSection === "profile" && (
          <form onSubmit={handleSave} style={{ maxWidth: 400, marginTop: 0 }}>
            <div style={{ marginBottom: 24, textAlign: "center" }}>
              <img
                src={preview || `http://localhost:5000/${user.avatar?.replace(/\\/g, "/")}`}
                alt="avatar"
                style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover", border: "2px solid #22223b" }}
              />
              <div>
                <input type="file" accept="image/*" onChange={handleAvatarChange} />
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 6 }}>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                style={{ width: "100%", padding: 10, borderRadius: 4, border: "1px solid #ccc" }}
                required
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                value={user.email}
                disabled
                style={{ width: "100%", padding: 10, borderRadius: 4, border: "1px solid #ccc", background: "#eee" }}
              />
            </div>
            <button type="submit" disabled={loading} style={{ padding: 12, background: "#22223b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", width: "100%" }}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
        {activeSection === "password" && (
          <form onSubmit={handlePasswordChange} style={{ background: "#fff", padding: 24, borderRadius: 8, boxShadow: "0 2px 8px #0001", maxWidth: 400, marginTop: 0 }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 6 }}>Old Password</label>
              <input
                type="password"
                value={oldPassword}
                onChange={e => setOldPassword(e.target.value)}
                style={{ width: "100%", padding: 10, borderRadius: 4, border: "1px solid #ccc" }}
                required
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 6 }}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                style={{ width: "100%", padding: 10, borderRadius: 4, border: "1px solid #ccc" }}
                required
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", marginBottom: 6 }}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                style={{ width: "100%", padding: 10, borderRadius: 4, border: "1px solid #ccc" }}
                required
              />
            </div>
            <button type="submit" style={{ padding: 12, background: "#22223b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", width: "100%" }}>
              Save Password
            </button>
            {passwordMsg && <div style={{ marginTop: 12, color: passwordMsg.includes("success") ? "green" : "red" }}>{passwordMsg}</div>}
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
