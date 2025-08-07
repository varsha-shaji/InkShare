import React, { useEffect, useState } from "react";
import HeaderBar from "./HeaderBar";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";

const Invitations = () => {
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvites = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/documents/invitations", {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      setInvites(data.invitations || []);
      setLoading(false);
    };
    fetchInvites();
  }, []);

  const handleAccept = async (docId) => {
    const confirm = await Swal.fire({
      title: 'Accept Invitation?',
      text: 'Do you want to accept this collaboration invite?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Accept',
    });
    if (confirm.isConfirmed) {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/documents/${docId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      });
      const data = await res.json();
      if (res.ok) {
        Swal.fire('Accepted!', '', 'success');
        setInvites(invites.filter(inv => inv._id !== docId));
      } else {
        Swal.fire('Error', data.message || 'Error accepting invite', 'error');
      }
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <HeaderBar />
      <Sidebar />
      <div style={{ flex: 1, padding: "80px 40px 40px 30px" }}>
        <h2>Invitations</h2>
        <div style={{ backgroundColor:'white',boxShadow:'0 0 10px 0 rgba(0, 0, 0, 0.1)',borderRadius:'10px',margin:'-5px' ,padding:'10px'}}>
        {loading ? <p>Loading...</p> : (
          invites.length === 0 ? <p>No invitations found.</p> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, maxWidth: 800, margin: '0 auto' }}>
              {invites.map(invite => {
                let cover = null;
                if (invite.content && invite.content !== '{}' && invite.content !== '') {
                  const div = document.createElement('div');
                  div.innerHTML = invite.content;
                  const text = div.textContent || div.innerText || '';
                  cover = (
                    <div style={{ background: "#fff", borderRadius: 5, minHeight: 35, margin: "6px 0 8px 0", border: "1px solid #eee", padding: 6, fontSize: 13, color: '#333', overflow: 'hidden', maxHeight: 40 }}>
                      {text.slice(0, 80) || '...'}
                    </div>
                  );
                } else {
                  cover = (
                    <div style={{ background: "#f3f3f3", borderRadius: 5, minHeight: 35, margin: "6px 0 8px 0", border: "1px solid #eee", display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontSize: 13 }}>
                      (No content)
                    </div>
                  );
                }
                return (
                  <div key={invite._id} style={{ background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px #0001', padding: 8, display: 'flex', flexDirection: 'column', minHeight: 120, maxWidth: 180, position: 'relative' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{invite.name}</div>
                    <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>Invited by: {invite.invitedByName || invite.invitedByEmail || 'Unknown'}</div>
                    {cover}
                    <button onClick={() => handleAccept(invite._id)} style={{ padding: '6px 12px', background: '#22223b', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', marginTop: 8 }}>Accept</button>
                  </div>
                );
              })}
            </div>
          )
        )}
        </div>
      </div>
    </div>
  );
};

export default Invitations;
