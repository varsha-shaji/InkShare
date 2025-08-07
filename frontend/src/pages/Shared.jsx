import React, { useEffect, useState } from "react";
import HeaderBar from "./HeaderBar";
import Sidebar from "./Sidebar";

const Shared = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/documents/shared", {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      setDocs(data.documents || []);
      setLoading(false);
    };
    fetchDocs();
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <HeaderBar />
      <Sidebar />
      <div style={{ flex: 1, padding: "80px 40px 40px 30px" }}>
        <h2>Shared With Me</h2>
        <div style={{ backgroundColor:'white',boxShadow:'0 0 10px 0 rgba(0, 0, 0, 0.1)',borderRadius:'10px',margin:'-5px' ,padding:'10px'}}>
        {loading ? <p>Loading...</p> : (
          docs.length === 0 ? <p>No shared documents.</p> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, maxWidth: 800, margin: "0 auto" }}>
              {docs.map(doc => {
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
                    <a
                      href={`/documents/${doc._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ background: "#3b3be0", color: "#fff", border: "none", borderRadius: 4, padding: "6px 12px", fontWeight: 600, fontSize: 13, cursor: "pointer", textDecoration: 'none', marginTop: 8 }}
                    >
                      Open
                    </a>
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

export default Shared;
