import React from "react";

const HeaderBar = () => (
  <header style={{
    width: "100%",
    height: 56,
    background: "#22223b",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    paddingLeft: 32,
    fontWeight: 700,
    fontSize: 24,
    letterSpacing: 2,
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: 1000
  }}>
    InkShare
  </header>
);

export default HeaderBar;
