import React from "react";
import { useSearch } from "../../context/SearchContext";

export default function Navbar() {
  const { searchQuery, setSearchQuery } = useSearch();

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        width: "100%",
        backgroundColor: "#ffbf00",
        borderBottom: "1px solid rgba(0,0,0,0.08)",
        zIndex: 1000,
        height: "56px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "10px 16px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ flex: 1, minWidth: 260, maxWidth: 900 }}>
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", gap: 8, width: "100%", margin: 0 }}
          >
            <input
              type="search"
              placeholder="Search issue by summary or description"
              aria-label="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                minWidth: 0,
                padding: "10px 12px",
                fontSize: 14,
                borderRadius: 4,
                border: "1px solid rgba(0,0,0,0.25)",
                background: "#fff",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "10px 14px",
                fontSize: 14,
                borderRadius: 4,
                border: "1px solid rgba(0,0,0,0.35)",
                background: "transparent",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Search
            </button>
          </form>
        </div>

        <div style={{ marginLeft: "auto", fontWeight: 800, whiteSpace: "nowrap" }}>
          Issue Tracking System
        </div>
      </div>
    </header>
  );
}
