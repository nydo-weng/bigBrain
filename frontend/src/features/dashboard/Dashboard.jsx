import { useEffect, useState } from "react";
import axios from "axios";

import GameCard from "./GameCard";

import Button from "react-bootstrap/Button";

function Dashboard() {
  // token will not change, don't need using useState
  const token = localStorage.getItem("token");
  const [games, setGames] = useState([]);

  // call this while pageload
  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await axios.get("http://localhost:5005/admin/games", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data && Array.isArray(response.data.games)) {
        setGames(response.data.games);
      } else {
        setGames([]);
      }
    } catch (err) {
      console.error("Failed to fetch games:", err);
    }
  };

  const createGame = async () => {
    const gameName = window.prompt("Enter the name of your new game:");
    if (!gameName) return;

    // needs user email, change it when using create game
    // id use timestamp
    try {
      const newGame = {
        owner: "na@na",
        active: null,
        oldSessions: [],
        id: Date.now(),
        questions: [],
        name: gameName,
        thumbnail: "",
      };

      const updated = [newGame, ...games];

      await axios.put(
        "http://localhost:5005/admin/games",
        { games: updated },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setGames(updated);
    } catch (err) {
      console.error("Failed to create the game:", err);
    }
  };

  const deleteGame = async (gameId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this game?"
    );
    if (!confirmDelete) return;
    try {
      const updatedGames = games.filter((game) => game.id !== gameId);

      await axios.put(
        "http://localhost:5005/admin/games",
        { games: updatedGames },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGames(updatedGames);
    } catch (err) {
      console.error("Failed to delete the game:", err);
    }
  };

  return (
    <div className="container mt-4">
      <h1>Dashboard</h1>

      <div className="mb-3">
        <Button onClick={createGame} variant="primary">
          Create new game
        </Button>
      </div>

      <div className="row">
        {/* inside the map function is gamecard component, create card for each inside games */}
        {games.map((game) => (
          <GameCard key={game.id} game={game} onDeleteGame={deleteGame} />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
