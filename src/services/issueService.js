import axios from "axios";
import { getApiUrl, API_ENDPOINTS } from "../constants/api";

const API_BASE_URL = getApiUrl(API_ENDPOINTS.ISSUES);

export const createIssue = async (issue) => {
    const response = await axios.post(API_BASE_URL, issue);
    return response;
}

export const getIssueById = async (id) => {
    const response = await axios.get(`${API_BASE_URL}/${id}`);
    return response;
}

export const updateIssue = async (id, issue) => {
    const response = await axios.put(`${API_BASE_URL}/${id}`, issue);
    return response;
}

export const getAllIssues = async () => {
    const response = await axios.get(`${API_BASE_URL}/`);
    return response;
}

export const getIssuesByProject = async (projectId) => {
    const response = await axios.get(`${API_BASE_URL}/project/${projectId}`);
    return response;
}

export const getIssuesByOwnerId = async (ownerId) => {
    const response = await axios.get(`${API_BASE_URL}/owner/${ownerId}`);
    return response;
}

export const getIssuesByAssigneeId = async (assigneeId) => {
    const response = await axios.get(`${API_BASE_URL}/assignee/${assigneeId}`);
    return response;
}