import React, { useMemo, useState } from "react";

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function SearchIssue({ issues = [], onResults }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return issues;
    const re = new RegExp(escapeRegExp(query.trim()), "i");
    return issues.filter(
      (iss) => re.test(iss.summary ?? "") || re.test(iss.description ?? "")
    );
  }, [issues, query]);

  React.useEffect(() => {
    onResults?.(filtered);
  }, [filtered, onResults]);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      style={{ display: "flex", gap: 8, width: "100%", margin: 0 }}
    >
      <input
        type="search"
        placeholder="Search issue by summary or description"
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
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
  );
}
