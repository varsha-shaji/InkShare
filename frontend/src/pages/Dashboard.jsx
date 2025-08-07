import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [totalDocs, setTotalDocs] = useState(0);
  const [collaborators, setCollaborators] = useState(0);
  const [pendingInvites, setPendingInvites] = useState(0);
  const [lastEditedDoc, setLastEditedDoc] = useState(null);
  const [lastLogin, setLastLogin] = useState(null);
  const [sharedDocs, setSharedDocs] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    // Get last login from localStorage
    setLastLogin(localStorage.getItem('lastLogin'));
    // Fetch user profile
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/auth/profile", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => setUser(data.user));
    // Fetch documents
    fetch("http://localhost:5000/api/documents", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => {
        setTotalDocs(data.documents.length);
        // Find last edited doc
        if (data.documents.length > 0) {
          const sorted = [...data.documents].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
          setLastEditedDoc(sorted[0]);
        }
      });
    // Fetch shared docs to count collaborators and shared doc count
    fetch("http://localhost:5000/api/documents/shared", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => {
        // Count unique collaborators (excluding self)
        let collabSet = new Set();
        data.documents.forEach(doc => {
          (doc.collaborators || []).forEach(id => collabSet.add(id));
        });
        setCollaborators(collabSet.size);
        setSharedDocs(data.documents.length);
      });
    // Fetch invitations
    fetch("http://localhost:5000/api/documents/invitations", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => setPendingInvites(data.invitations.length));
    // Fetch recent activity
    fetch("http://localhost:5000/api/documents/recent-activity", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => setRecentActivity(data.activities || []));
  }, []);

  if (!user) return null; // or a loading spinner if you want

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: 40 }}>
        <h1 style={{ marginBottom: 32,marginTop:50 }}>Welcome <span style={{color:'red'}}>{user.fullName}</span> to your dashboard!</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(160px, 1fr))', gap: 18, marginBottom: 32 }}>
          <DashboardCard icon="📄" label="Total documents created" value={totalDocs} />
          <DashboardCard icon="👥" label="Number of collaborators" value={collaborators} />
          <DashboardCard icon="📨" label="Pending invitations" value={pendingInvites} />
          <DashboardCard icon="🤝" label="Shared documents" value={sharedDocs} />
        </div>
        {/* Recent Activity Section */}
        <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 6px #0001', padding: 24, marginBottom: 32, maxWidth: 700 }}>
          <h2 style={{ marginTop: 0, marginBottom: 18, color: '#3b3be0' }}>Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <div style={{ color: '#888' }}>No recent activity.</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {recentActivity.map((a, idx) => (
                <li key={idx} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>
                    <span style={{ fontWeight: 600 }}>{a.docName}</span>
                    <span style={{ color: '#888', marginLeft: 12, fontSize: 13 }}>{new Date(a.editedAt).toLocaleString()}</span>
                  </span>
                  <a href={`/documents/${a.docId}`} target="_blank" rel="noopener noreferrer" style={{ color: '#3b3be0', textDecoration: 'underline', fontSize: 14 }}>Open</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

function DashboardCard({ icon, label, value }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 6px #0001', padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 80, minWidth: 0 }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3, textAlign: 'center' }}>{label}</div>
      <div style={{ fontSize: 18, color: '#3b3be0', fontWeight: 700 }}>{value}</div>
    </div>
  );
}

export default Dashboard;
