export const ROUTES = {
  // Auth routes
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",

  // Dashboard routes
  ASSIGNEE_DASHBOARD: "/assignee/dashboard",
  PROJECT_OWNER_DASHBOARD: "/projectOwner/dashboard",

  // Project routes
  CREATE_PROJECT: "/projectOwner/createProject",

  // Issue routes
  CREATE_ISSUE: "/projectOwner/createIssue",
  EDIT_ISSUE: "/projectOwner/editIssue/:issueId",
  UPDATE_ISSUE: "/assignee/updateIssue/:issueId",
  ISSUE_DETAILS: "/issueDetails/:issueId",
};

// Helper to generate dynamic routes
export const getIssueDetailsPath = (issueId) => `/issueDetails/${issueId}`;
export const getEditIssuePath = (issueId) => `/projectOwner/editIssue/${issueId}`;
export const getUpdateIssuePath = (issueId) => `/assignee/updateIssue/${issueId}`;
