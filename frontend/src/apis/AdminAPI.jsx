import axios from "axios";

const API_BASE = "http://localhost:5005/admin";

const getHeader = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// try-catch block will wrap while call this function, as well as rest
export const fetchGames = async () => {
  const response = await axios.get(`${API_BASE}/games`, getHeader());
  // return Array.isArray(response.data.games) ? response.data.games : [];
  // seems the games will always be an array and will be empty array if there is no game inside it
  return response.data.games;
};

export const updateGames = async (games) => {
  await axios.put(`${API_BASE}/games`, { games: games }, getHeader());
};

export const mutateGame = async (gameId, mutationType) => {
  const response = await axios.post(
    `${API_BASE}/game/${gameId}/mutate`,
    { mutationType },
    getHeader()
  );
  return response;
};

// Get the state of the specified session
export const fetchSessionStatus = async (sessionId) => {
  const response = await axios.get(
    `${API_BASE}/session/${sessionId}/status`,
    getHeader()
  );
  return response.data;
};

export const fetchSessionResults = async (sessionId) => {
  const response = await axios.get(
    `${API_BASE}/session/${sessionId}/results`,
    getHeader()
  );
  return response.data;
};
