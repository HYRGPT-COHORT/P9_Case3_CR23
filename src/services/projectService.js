import axios from "axios";
import { getApiUrl, API_ENDPOINTS } from "../constants/api";

const API_BASE_URL = getApiUrl(API_ENDPOINTS.PROJECTS);

export const getProjectById = async (projectId) => {
  const response = await axios.get(`${API_BASE_URL}/${projectId}`);
  return response;
};

export const updateProject = async (projectId, project) => {
  const response = await axios.put(`${API_BASE_URL}/${projectId}`, project);
  return response;
};

export const deleteProject = async (projectId) => {
  const response = await axios.delete(`${API_BASE_URL}/${projectId}`);
  return response;
};

export const retrieveAllProjects = async () => {
  const response = await axios.get(API_BASE_URL);
  return response;
};

export const createProject = async (project) => {
  const response = await axios.post(API_BASE_URL, project);
  return response;
};

export const getIssuesByProjectId = async (projectId) => {
  const response = await axios.get(`${API_BASE_URL}/${projectId}/issues`);
  return response;
};

export const getIssuesByProjectName = async (projectName) =>
  axios.get(
    `${API_BASE_URL}/projectName/${encodeURIComponent(projectName)}/issues`,
  );

export const getProjectsByOwnerId = async (projectOwnerId) => {
  const response = await axios.get(`${API_BASE_URL}/owner/${projectOwnerId}`);
  return response;
};
