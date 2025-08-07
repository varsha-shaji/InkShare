import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import HeaderBar from "./HeaderBar";
import Sidebar from "./Sidebar";
import { saveAs } from "file-saver";
import { Document as DocxDocument, Packer, Paragraph } from "docx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Swal from "sweetalert2";

// Custom upload adapter for CKEditor
const customUploadAdapter = (loader) => {
  return {
    upload: () => {
      return new Promise((resolve, reject) => {
        const data = new FormData();
        loader.file.then(file => {
          data.append('image', file);
          fetch('http://localhost:5000/api/upload', {
            method: 'POST',
            body: data,
          })
            .then(res => res.json())
            .then(res => {
              resolve({ default: res.url });
            })
            .catch(err => reject(err));
        });
      });
    }
  };
};

function uploadPlugin(editor) {
  editor.plugins.get('FileRepository').createUploadAdapter = (loader) => {
    return customUploadAdapter(loader);
  };
}

// Add custom CSS for resizing
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .ck.ck-editor__editable_inline {
      min-height: 300px;
      max-height: 500px;
      height: 400px;
      width: 100%;
      overflow: auto;
    }
    .ck.ck-editor__main .image {
      resize: both;
      overflow: auto;
    }
    .ck.ck-editor__main table {
      border: 1px solid #888;
      border-collapse: collapse;
    }
    .ck.ck-editor__main th, .ck.ck-editor__main td {
      border: 1px solid #888;
      padding: 6px 12px;
    }
  `;
  document.head.appendChild(style);
}

// Add color and alignment options to CKEditor config
const editorConfig = {
  extraPlugins: [uploadPlugin],
  toolbar: [
    'heading', '|',
    'bold', 'italic', 'underline', 'strikethrough', '|',
    'fontColor', 'fontBackgroundColor', '|',
    'alignment', '|',
    'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
    'insertTable', 'imageUpload', 'undo', 'redo',
  ],
};

const DocumentEditor = () => {
  const { id } = useParams();
  const [content, setContent] = useState("");
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    const fetchDoc = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      setDoc(data.document);
      setVersions(data.document.versions || []);
      setContent(data.document.content || "");
      setLoading(false);
    };
    fetchDoc();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ content }),
    });
    const data = await res.json();
    setDoc(data.document);
    setVersions(data.document.versions || []);
    setSaving(false);
  };

  const handleRollback = async (versionIdx) => {
    const confirm = await Swal.fire({
      title: 'Restore this version?',
      text: 'Are you sure you want to restore this version? This will overwrite the current content.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Restore',
    });
    if (!confirm.isConfirmed) return;
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/documents/${id}/rollback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ versionIdx }),
    });
    const data = await res.json();
    setDoc(data.document);
    setVersions(data.document.versions || []);
    setContent(data.document.content || "");
  };

  // Export as Word (with HTML content and embedded images)
  const handleExportWord = async () => {
    // Helper to convert image URLs to base64
    async function imgUrlToBase64(url) {
      const res = await fetch(url);
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    }
    // Parse HTML and embed images
    const parser = new DOMParser();
    const docHtml = parser.parseFromString(content, 'text/html');
    const imgTags = docHtml.querySelectorAll('img');
    for (let img of imgTags) {
      const src = img.getAttribute('src');
      if (src && !src.startsWith('data:')) {
        try {
          const dataUrl = await imgUrlToBase64(src);
          img.setAttribute('src', dataUrl);
        } catch (e) {}
      }
      // Set explicit width/height if available
      if (img.style.width) img.setAttribute('width', img.style.width);
      if (img.style.height) img.setAttribute('height', img.style.height);
      img.setAttribute('style', 'max-width:100%;height:auto;');
    }
    const html = `<!DOCTYPE html><html><head><meta charset='utf-8'><style>
      body { font-family: Arial, sans-serif; }
      img { max-width: 100%; height: auto; }
      table, th, td { border: 1px solid #888; border-collapse: collapse; padding: 6px 12px; }
      code { background: #f3f3f3; padding: 2px 4px; border-radius: 4px; }
      pre { background: #f3f3f3; padding: 8px; border-radius: 4px; }
      h1, h2, h3, h4, h5, h6 { font-weight: bold; }
    </style></head><body>${docHtml.body.innerHTML}</body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    saveAs(blob, `${doc?.name || 'document'}.doc`);
  };

  // Export as PDF
  const handleExportPDF = () => {
    const editorDiv = document.querySelector('.ck-editor__editable');
    if (!editorDiv) return;
    html2canvas(editorDiv, { useCORS: true, allowTaint: true }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'pt', 'a4');
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`${doc?.name || 'document'}.pdf`);
    });
  };

  // Add Collaborator handler
  const handleAddCollaborator = async () => {
    const { value: email } = await Swal.fire({
      title: 'Add Collaborator',
      input: 'text',
      inputLabel: 'Search user by email',
      inputPlaceholder: 'Enter email',
      showCancelButton: true,
      confirmButtonText: 'Send Invite',
      inputValidator: (value) => {
        if (!value) return 'Email is required';
      }
    });
    if (email) {
      // Search for user
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/documents/search/users?search=${encodeURIComponent(email)}`, {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      if (!data.users || data.users.length === 0) {
        Swal.fire('User not found', 'Ask them to create an account on the site.', 'info');
        return;
      }
      // Send invite
      const inviteRes = await fetch(`http://localhost:5000/api/documents/${id}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ email }),
      });
      const inviteData = await inviteRes.json();
      if (inviteRes.ok) {
        Swal.fire('Invite sent!', '', 'success');
      } else {
        Swal.fire('Error', inviteData.message || 'Error sending invite', 'error');
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  const exportBtnStyle = {
    background: '#3b3be0',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 18px',
    fontWeight: 600,
    fontSize: 15,
    cursor: 'pointer',
    boxShadow: '0 2px 8px #0001',
    transition: 'background 0.2s',
    marginBottom: 0,
  };
  const collabBtnStyle = {
    background: '#B9375D',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 18px',
    fontWeight: 600,
    fontSize: 15,
    cursor: 'pointer',
    boxShadow: '0 2px 8px #0001',
    transition: 'background 0.2s',
    marginBottom: 0,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa" }}>
      <HeaderBar />
      <Sidebar />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        gap: 32,
        maxWidth: 1200,
        margin: '0 auto',
        width: '100%',
        boxSizing: 'border-box',
        padding: "80px 24px 40px 24px"
      }}>
        {/* Editor Area */}
        <div style={{
          flex: 2,
          minWidth: 0,
          maxWidth: 800,
          width: '100%',
          marginRight: 0
        }}>
          <h2 style={{color:'#B9375D'}}>{doc?.name}</h2>
          {/* Toolbar note for color/alignment */}
          
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <button onClick={handleExportWord} style={exportBtnStyle}>Export as Word</button>
            <button onClick={handleExportPDF} style={exportBtnStyle}>Export as PDF</button>
            <button onClick={handleAddCollaborator} style={collabBtnStyle}>Add Collaborator</button>
          </div>
          <div style={{ background: "#fff", borderRadius: 8, padding: 24, marginBottom: 24, width: '100%', height: 500, overflow: 'auto' }}>
            <CKEditor
              editor={ClassicEditor}
              data={content}
              config={editorConfig}
              onChange={(event, editor) => {
                const data = editor.getData();
                setContent(data);
              }}
            />
          </div>
          <button onClick={handleSave} disabled={saving} style={{ padding: 12, background: "#22223b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", marginBottom: 24 }}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
        {/* Version Sidebar */}
        <div style={{
          flex: 1,
          minWidth: 220,
          maxWidth: 320,
          background: '#fff',
          borderRadius: 8,
          padding: 16,
          maxHeight: 500,
          overflowY: 'auto',
          boxShadow: '0 0 8px #0001',
          marginLeft:'30px',
          marginRight:'-30px'
        }}>
          <h3 style={{ marginTop: 0 }}>Version History</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {versions.map((v, idx) => (
              <li key={idx} style={{ marginBottom: 12, borderBottom: '1px solid #eee', paddingBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 13, color: '#888' }}>{new Date(v.editedAt).toLocaleString()}</div>
                  <div style={{ fontSize: 13, color: '#B9375D', marginBottom: 0, fontWeight: 500 }}>
                    {v.editedBy?.fullName || v.editedBy?.email || v.editedBy || "Unknown"}
                  </div>
                </div>
                <button
                  onClick={() => handleRollback(idx)}
                  style={{ padding: "4px 10px", borderRadius: 4, border: "1px solid #ccc", cursor: "pointer", background: '#f8d7da', color: '#721c24', marginLeft: 8 }}
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;
