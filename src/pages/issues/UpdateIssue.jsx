import React, { useState, useEffect } from 'react';
import { updateIssue, getIssueById } from '../../services/issueService';

export default function UpdateIssue({ issue, onUpdateSuccess, onError }) {
  const [editedStatus, setEditedStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (issue?.status) {
      setEditedStatus(String(issue.status).toUpperCase());
    }
  }, [issue]);

  const handleSaveUpdates = async () => {
    if (!issue?.id || !editedStatus) return;
    
    setUpdating(true);

    try {
      const updatePayload = {
        ...issue,
        status: editedStatus,
      };

      await updateIssue(issue.id, updatePayload);
      
      const res = await getIssueById(issue.id);
      const data = res?.data ?? res;
      
      if (onUpdateSuccess) {
        onUpdateSuccess(data ?? null);
      }
    } catch (e) {
      if (onError) {
        onError(e?.response?.data?.message || e?.response?.data?.error || "Failed to update issue");
      }
    } finally {
      setUpdating(false);
    }
  };

  const statusOptions = [
    { value: "TO_DO", label: "TO DO" },
    { value: "DEVELOPMENT", label: "DEVELOPMENT" },
    { value: "TESTING", label: "TESTING" },
    { value: "COMPLETED", label: "COMPLETED" },
  ];

  return (
    <>
      <div className="mb-3">
        <label style={{ fontWeight: 800, display: "block", marginBottom: 8 }}>
          Status:
        </label>
        <select
          className="form-select form-select-sm"
          value={editedStatus}
          onChange={(e) => setEditedStatus(e.target.value)}
          disabled={updating}
          style={{ fontSize: 13 }}
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <button
        className="btn btn-sm w-100 mb-3"
        style={{ 
          backgroundColor: "#f2b400", 
          color: "#000",
          fontWeight: 700,
          border: "none"
        }}
        onClick={handleSaveUpdates}
        disabled={updating}
      >
        {updating ? "Saving..." : "Save Updates"}
      </button>
    </>
  );
}
