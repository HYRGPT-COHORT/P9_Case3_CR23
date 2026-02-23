import React from "react";

export default function IssueStatus({ title, count = 0, color = "#75787B" }) {
  return (
    <div className="bg-white border rounded">
      <div style={{ height: 4, backgroundColor: color }} />
      <div className="d-flex align-items-center justify-content-between px-3 py-2">
        <div style={{ fontWeight: 800, fontSize: 12, color: "#222" }}>
          {title}
        </div>
        <div
          className="rounded-pill px-2 py-1"
          style={{
            backgroundColor: color,
            color: "#fff",
            fontWeight: 800,
            fontSize: 12,
            minWidth: 28,
            textAlign: "center",
          }}
        >
          {count}
        </div>
      </div>
    </div>
  );
}