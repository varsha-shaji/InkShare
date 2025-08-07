import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Documents from "./pages/Documents";
import Shared from "./pages/Shared";
import HeaderBar from "./pages/HeaderBar";
import DocumentEditor from "./pages/DocumentEditor";
import Invitations from "./pages/Invitations";

function App() {
  return (
    <>
      <HeaderBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/documents/:id" element={<DocumentEditor />} />
        <Route path="/shared" element={<Shared />} />
        <Route path="/invitations" element={<Invitations />} />
       
      </Routes>
    </>
  );
}

export default App;
