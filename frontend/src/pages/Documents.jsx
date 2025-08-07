import React, { useState, useEffect } from "react";
import HeaderBar from "./HeaderBar";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const Documents = () => {
  const [refresh, setRefresh] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDocs = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/documents", {
          headers: { Authorization: "Bearer " + token },
        });
        const data = await res.json();
        setDocuments(data.documents || []);
      } catch {
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
    // Fetch user profile
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/auth/profile", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then((data) => setUser(data.user));
  }, [refresh]);

  const handleCreate = async () => {
    const { value: title } = await Swal.fire({
      title: 'Create New Document',
      input: 'text',
      inputLabel: 'Document Title',
      inputPlaceholder: 'Enter document title',
      showCancelButton: true,
      confirmButtonText: 'Create',
      inputValidator: (value) => {
        if (!value) return 'Title is required';
      }
    });
    if (title) {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/documents", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({ name: title }),
        });
        if (res.ok) {
          Swal.fire('Created!', 'Document created successfully.', 'success');
          setRefresh(r => !r);
        } else {
          Swal.fire('Error', 'Error creating document', 'error');
        }
      } catch {
        Swal.fire('Error', 'Error connecting to server', 'error');
      }
    }
  };

  const handleOpen = (id) => {
    window.open(`/documents/${id}`, '_blank');
  };

  const handleDelete = async (docId) => {
    const confirm = await Swal.fire({
      title: 'Delete Document?',
      text: 'Are you sure you want to delete this document? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#d33',
    });
    if (!confirm.isConfirmed) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/documents/${docId}`, {
        method: 'DELETE',
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) {
        Swal.fire('Deleted!', 'Document deleted.', 'success');
        setRefresh(r => !r);
      } else {
        const data = await res.json();
        Swal.fire('Error', data.message || 'Error deleting document', 'error');
      }
    } catch {
      Swal.fire('Error', 'Error connecting to server', 'error');
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <HeaderBar />
      <Sidebar />
      <div style={{ flex: 1, padding: "10px 40px 40px 30px", backgroundColor: 'white', boxShadow: '0 0 10px 0 rgba(0, 0, 0, 0.1)', borderRadius: '10px', margin: '20px', marginTop: '100px' }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2>My Documents</h2>
          <button
            style={{ padding: 12, background: "#22223b", color: "#fff", border: "none", borderRadius: 6, fontSize: 16, cursor: "pointer" }}
            onClick={handleCreate}
          >
            + Create New Doc
          </button>
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : documents.length === 0 ? (
          <p>No documents found.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, maxWidth: 800, margin: "0 auto" }}>
            {documents.map(doc => {
              let cover = null;
              if (doc.content && doc.content !== '{}' && doc.content !== '') {
                const div = document.createElement('div');
                div.innerHTML = doc.content;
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
                <div key={doc._id} style={{ background: "#fff", borderRadius: 8, boxShadow: "0 1px 4px #0001", padding: 8, display: "flex", flexDirection: "column", minHeight: 120, maxWidth: 180, position: "relative" }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{doc.name}</div>
                  {cover}
                  <button
                    style={{ background: "#3b3be0", color: "#fff", border: "none", borderRadius: 4, padding: "6px 12px", fontWeight: 600, fontSize: 13, cursor: "pointer", marginTop: 8 }}
                    onClick={() => handleOpen(doc._id)}
                  >
                    Open
                  </button>
                  {user && doc.createdBy === user.id && (
                    <button
                      style={{ background: "#e63946", color: "#fff", border: "none", borderRadius: 4, padding: "6px 12px", fontWeight: 600, fontSize: 13, cursor: "pointer", marginTop: 8 }}
                      onClick={() => handleDelete(doc._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
