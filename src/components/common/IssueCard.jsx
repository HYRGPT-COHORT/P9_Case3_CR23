import { useNavigate } from "react-router-dom";
import { formatDate } from "../../utils";

function priorityMeta(priority) {
  const v = String(priority || "").toLowerCase();
  if (v === "high") return { label: "High", bg: "#DA291C" };
  if (v === "medium") return { label: "Medium", bg: "#ED8B00" };
  if (v === "low") return { label: "Low", bg: "#046E38" };
  return { label: priority ? String(priority) : "NA", bg: "#75787B" };
}

export default function IssueCard({ issue, onClick }) {
  const navigate = useNavigate();

  // Backend Issue entity fields: id, summary, description, priority, createdOn, assignee (just ID), assigneeName, assigneeProfileUrl
  const id = issue?.id ?? "-";
  const summary = issue?.summary ?? "-";
  const desc = issue?.description ?? "";
  const priority = issue?.priority ?? "";
  const created = issue?.createdOn ?? "";
  
  const assigneeName = issue?.assigneeName ??  "-";
  const assigneeAvatar = issue?.assigneeProfile ?? issue?.assignee?.ImageUrl ?? "";

  const p = priorityMeta(priority);

  const avatarFallback =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">
        <rect width="64" height="64" fill="#e9ecef"/>
        <circle cx="32" cy="26" r="12" fill="#bfc5ca"/>
        <rect x="14" y="40" width="36" height="16" rx="8" fill="#bfc5ca"/>
      </svg>
    `);

  const handleOpen = () => {
    if (onClick) return onClick(issue);
    if (!id || id === "-") return;
    navigate(`/issueDetails/${id}`, { state: { issue } });
  };

  return (
    <div
      className="bg-white border rounded shadow-sm"
      style={{ cursor: onClick || id !== "-" ? "pointer" : "default" }}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleOpen();
      }}
    >
      <div className="px-3 pt-2 pb-1 d-flex justify-content-between">
        <div style={{ fontWeight: 800, fontSize: 12, color: "#333" }}>Id: {id}</div>
        <div style={{ fontSize: 11, color: "#777" }}>{formatDate(created)}</div>
      </div>

      <div className="px-3 pb-2">
        <div style={{ fontWeight: 800, fontSize: 13, color: "#222" }}>{summary}</div>

        <div
          style={{
            fontSize: 11,
            color: "#6d6e71",
            marginTop: 2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {desc}
        </div>

        <div className="d-flex align-items-center justify-content-between mt-2">
          <div className="d-flex align-items-center" style={{ gap: 8, minWidth: 0 }}>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                overflow: "hidden",
                background: "#e9ecef",
                border: "1px solid rgba(0,0,0,0.06)",
                flex: "0 0 auto",
              }}
            >
              <img
                alt="assignee"
                src={assigneeAvatar || avatarFallback}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.src = avatarFallback;
                }}
              />
            </div>

            <div
              style={{
                fontSize: 11,
                color: "#222",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 140,
              }}
              title={assigneeName}
            >
              {assigneeName}
            </div>
          </div>

          <div
            className="rounded-pill px-2 py-1"
            style={{
              backgroundColor: p.bg,
              color: "#fff",
              fontSize: 11,
              fontWeight: 800,
              minWidth: 64,
              textAlign: "center",
            }}
          >
            {p.label}
          </div>
        </div>
      </div>
    </div>
  );
}
