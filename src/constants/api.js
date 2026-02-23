// API Configuration
export const API_CONFIG = {
  BASE_URL: "http://localhost:9999",
  TIMEOUT: 30000, 
};

export const API_ENDPOINTS = {
  USERS: "/v1/users",
  USERS_LOGIN: "/v1/users/login",
  PROJECTS: "/v1/projects",
  ISSUES: "/v1/issues",
};

export const getApiUrl = (endpoint) => `${API_CONFIG.BASE_URL}${endpoint}`;
