import axios from "axios";
import { getApiUrl, API_ENDPOINTS } from "../constants/api";

const API_BASE_URL = getApiUrl(API_ENDPOINTS.USERS);

export const createUser = async (user) => {
  const res = await axios.post(`${API_BASE_URL}`, user);
  return res.data;
};

export const validateAndLoginUserApi = async (credentials) => {
  const res = await axios.post(`${API_BASE_URL}/login`, credentials);
  return res.data;
};

export const retrieveAllUsers = () => axios.get(`${API_BASE_URL}`);
export const getUserById = (userId) => axios.get(`${API_BASE_URL}/${userId}`);

export const getIssuesByUserId = (userId) =>
  axios.get(`${API_BASE_URL}/${userId}/issues`);

export const getIssuesByUsername = (name) =>
  axios.get(`${API_BASE_URL}/username/${name}/issues`);
