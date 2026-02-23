import React from "react";

export default function UserProfileCard({
  name = "-",
  email = "-",
  imageUrl = "",
  profile = "",
  projectsCount = 0,
  issuesCount = 0,

  showProjects = true,
  showIssues = true,
  projectsCaptionLines = ["Projects", "Created"],
  issuesCaptionLines = ["Issues", "Created"],
}) {
  const fallback =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">
        <rect width="120" height="120" fill="#1f2a30"/>
        <circle cx="60" cy="46" r="22" fill="#62B5E5"/>
        <rect x="25" y="74" width="70" height="30" rx="15" fill="#62B5E5"/>
      </svg>
    `);

  const finalImageUrl = imageUrl || profile || "";

  const showDivider = showProjects && showIssues;

  return (
    <div className="text-center" style={{ color: "#fff" }}>
      <div
        className="mx-auto mb-2"
        style={{
          width: 92,
          height: 92,
          borderRadius: "50%",
          overflow: "hidden",
          border: "3px solid #0aa6b4",
          background: "#0b1f2a",
        }}
      >
        <img
          src={finalImageUrl || fallback}
          alt="profile"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.currentTarget.src = fallback;
          }}
        />
      </div>

      <div style={{ fontWeight: 700, fontSize: 16 }}>{name}</div>
      <div style={{ fontSize: 12, color: "#f1c84b" }}>{email}</div>

      <div
        className="d-flex justify-content-center mt-3"
        style={{ gap: 18, opacity: 0.95 }}
      >
        {showProjects ? (
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>{projectsCount}</div>
            <div style={{ fontSize: 11, lineHeight: 1.15 }}>
              {projectsCaptionLines?.[0] || "Projects"}
              <br />
              {projectsCaptionLines?.[1] || "Created"}
            </div>
          </div>
        ) : null}

        {showDivider ? (
          <div
            style={{
              width: 1,
              background: "rgba(255,255,255,0.18)",
              margin: "2px 0",
            }}
          />
        ) : null}

        {showIssues ? (
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>{issuesCount}</div>
            <div style={{ fontSize: 11, lineHeight: 1.15 }}>
              {issuesCaptionLines?.[0] || "Issues"}
              <br />
              {issuesCaptionLines?.[1] || "Created"}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
