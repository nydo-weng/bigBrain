import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Button from "react-bootstrap/Button";

function Dashboard() {
  const navigate = useNavigate();
  const [token] = useState(localStorage.getItem("token"));
  const [games, setGames] = useState([]);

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
        owner: "1@1.com",  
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
    const confirmDelete = window.confirm("Are you sure you want to delete this game?");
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

  // Calculate the total time
  const computeTotalDuration = (questions) =>
    (questions || []).reduce((sum, q) => sum + (q.duration || 0), 0);

  return (
    <div className="container mt-4">
      <h1>Dashboard</h1>
      <div className="mb-3">
        <Button onClick={createGame} variant="primary">
          Create new game
        </Button>
      </div>
      <div className="row">
        {games.map((game) => (
          <div key={game.id} className="col-md-4 mb-4">
            <div className="card">
              {/* If the game object doesn't have a thumbnail field, use /public/vite.svg */}
              <img
                src={
                  game.thumbnail && game.thumbnail.trim() !== ""
                    ? game.thumbnail
                    : "/vite.svg"
                }
                style={{ width: "50px", height: "50px", objectFit: "cover" }}
                className="card-img-top"
                alt={game.name ? game.name : `Game ${game.id}`}
              />
              <div className="card-body">
                <h5 className="card-title">
                  {game.name ? game.name : `Game ${game.id}`}
                </h5>
                <p className="card-text">
                  Number of questions: {game.questions?.length || 0}
                </p>
                <p className="card-text">
                  Total duration: {computeTotalDuration(game.questions)}s
                </p>
                <Button
                  onClick={() => navigate(`/game/${game.id}`)}
                  variant="secondary"
                >
                  Edit Game
                </Button>
                <Button
                  onClick={() => deleteGame(game.id)}
                  variant="danger"
                >
                  Delete Game
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard