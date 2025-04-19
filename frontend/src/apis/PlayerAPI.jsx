import axios from "axios";

const API_BASE = "http://localhost:5005/play"; 

const getHeader = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const joinSession = async (sessionId, playerName) => {
  const response = await axios.post(
    `${API_BASE}/join/${sessionId}`,
    { name: playerName },
    getHeader()
  );
  return response.data;
};

export const getPlayerStatus = async (playerId) => {
  const response = await axios.get(
    `${API_BASE}/${playerId}/status`,
    getHeader()
  );
  return response.data;
};

export const fetchQuestion = async (playerId) => {
  const response = await axios.get(
    `${API_BASE}/${playerId}/question`,
    getHeader()
  );
  return response.data;
};

export const submitAnswer = async (playerId, answers) => {
  const response = await axios.put(
    `${API_BASE}/${playerId}/answer`,
    { answers },
    getHeader()
  );
  return response.data;
};

export const getAnswer = async (playerId) => {
  const response = await axios.get(
    `${API_BASE}/${playerId}/answer`,
    getHeader()
  );
  return response.data;
};

export const fetchResults = async (playerId) => {
  const response = await axios.get(
    `${API_BASE}/${playerId}/results`,
    getHeader()
  );
  return response.data;
};
