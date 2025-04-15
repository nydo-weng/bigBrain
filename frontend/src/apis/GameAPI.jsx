import axios from "axios";

const API_BASE = "http://localhost:5005/admin/games";

const getHeader = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// try-catch block will wrap while call this function, as well as rest
export const fetchGames = async () => {
  try {
    const response = await axios.get(API_BASE, getHeader());
    // return Array.isArray(response.data.games) ? response.data.games : [];
    // seems the games will always be an array and will be empty array if there is no game inside it
    return response.data.games;
  } catch (err) {
    console.log("Faild to fetch games:", err);
    throw err;
  }
};

export const updateGames = async (games) => {
  try {
    await axios.put(API_BASE, { games: games }, getHeader());
  } catch (err) {
    console.log("Faild to update games:", err);
    throw err;
  }
};
