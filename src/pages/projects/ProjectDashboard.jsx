import React from 'react';
import { formatDate } from '../../utils';

export default function ProjectDashboard({
  projects,
  selectedProjectId,
  onProjectChange,
  selectedProject,
  ownerName,
  assigneeOptions,
  selectedAssigneeId,
  onAssigneeChange,
  selectedPriority,
  onPriorityChange
}) 

{
  const startDate = selectedProject?.startDate;
  const endDate = selectedProject?.endDate;

  return (
    <div className="bg-white border rounded p-3">
      <div className="row g-3 align-items-start">
        <div className="col-12 col-lg-7">
          <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
            Project Name
          </label>
          <select
            className="form-select"
            value={selectedProjectId}
            onChange={(e) => onProjectChange(e.target.value)}
          >
            {projects.map((p) => {
              const id = String(p?.id ?? p?.projectId ?? "");
              const name = p?.name ?? p?.projectName ?? "Unnamed Project";
              return (
                <option key={id || name} value={id}>
                  {name}
                </option>
              );
            })}
          </select>

          <div className="mt-2" style={{ fontSize: 12, color: "#666" }}>
            Start Date: {formatDate(startDate)}{" "}
            {endDate ? `| End Date: ${formatDate(endDate)}` : ""}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div style={{ 
            backgroundColor: "#f5f5f5", 
            padding: "10px 15px", 
            borderRadius: 4
          }}>
            <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>
              Project Owner Name:
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#333" }}>
              {String(ownerName || "-").toUpperCase()}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
            Filter by Assignee
          </label>
          <select
            className="form-select"
            value={selectedAssigneeId}
            onChange={(e) => onAssigneeChange(e.target.value)}
          >
            <option value="ALL">All</option>
            {assigneeOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-lg-5">
          <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
            Filter by Priority
          </label>
          <select
            className="form-select"
            value={selectedPriority}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>
    </div>
  );
}
