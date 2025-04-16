import { useEffect, useState } from "react";

import GameCard from "./GameCard";
import { fetchGames, updateGames } from "../../apis/GameAPI";
import errorHandler from "../../utils/errorHandler";

import Button from "react-bootstrap/Button";

function Dashboard() {
  const [games, setGames] = useState([]);

  // call this while pageload
  useEffect(() => {
    loadGame();
  }, []);

  const loadGame = async () => {
    try {
      const fetchedGames = await fetchGames();
      setGames(fetchedGames);
    } catch (err) {
      errorHandler(err, "Failed to load games");
    }
  };

  // backend minimal require a owner to create game, (owner is a email, checked backend)
  // same name is allowed in backend, hard coded now, change it later
  const createGame = (gameName) => {
    return {
      owner: localStorage.getItem("email"),
      active: null,
      oldSessions: [],
      id: Date.now(),
      questions: [],
      name: gameName,
      thumbnail: "",
    };
  };

  const handleCreateGame = async () => {
    const gameName = window.prompt("Enter the name of your new game:");
    if (!gameName) return;

    try {
      const createdGame = createGame(gameName);
      const updatedGames = [createdGame, ...games];
      await updateGames(updatedGames);
      setGames(updatedGames);
    } catch (err) {
      errorHandler(err, "Failed to create the game");
    }
  };

  const handleDeleteGame = async (gameId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this game?"
    );
    if (!confirmDelete) return;

    try {
      const deletedGames = games.filter((game) => game.id !== gameId);
      await updateGames(deletedGames);
      setGames(deletedGames);
    } catch (err) {
      errorHandler(err, "Failed to delete the game");
    }
  };

  return (
    <div className="container mt-4">
      <h1>Dashboard</h1>
      <div className="mb-3">
        <Button onClick={handleCreateGame} variant="primary">
          Create new game
        </Button>
      </div>

      <div className="row">
        {/* inside the map function is gamecard component, create card for each inside games */}
        {games.map((game) => (
          <GameCard key={game.id} game={game} games={games} onDeleteGame={handleDeleteGame} />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
