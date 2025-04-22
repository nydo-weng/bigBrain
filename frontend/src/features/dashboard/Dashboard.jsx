import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import GameCard from "./GameCard";
import { fetchGames, updateGames } from "../../apis/AdminAPI";
import errorHandler from "../../utils/errorHandler";
import FormModal from "../../components/FormModal";
import ErrorAlert from "../../components/ErrorAlert";

import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

function Dashboard() {
  const [games, setGames] = useState([]);
  const [showFormModal, setShowFormModal] = useState(false);

  const [gameName, setGameName] = useState("");
  const [moreInfo, setMoreInfo] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false); // use for ErrorAlert

  const location = useLocation();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // call this while pageload
  useEffect(() => {
    loadGame();
  }, []);

  useEffect(() => {
    if (location.state?.showSuccessMessage) {
      setShowSuccessMessage(true);

      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
        window.history.replaceState({}, document.title); // 清掉 location.state，防止刷新又弹
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [location.state]);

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
  const createGame = () => {
    return {
      owner: localStorage.getItem("email"),
      active: null,
      oldSessions: [],
      id: Date.now(),
      questions: [],
      name: gameName.trim(),
      thumbnail: "",
    };
  };

  const handleCreateGame = async () => {
    if (!gameName.trim()) {
      setErrorMessage("Game name cannot be empty!");
      setShowError(true);
      return;
    }

    for (const g of games) {
      if (gameName.trim() === g.name) {
        setErrorMessage("Game name already used!");
        setShowError(true);
        return;
      }
    }

    try {
      const createdGame = createGame(gameName);
      const updatedGames = [createdGame, ...games];
      await updateGames(updatedGames);
      setGames(updatedGames);
      setShowFormModal(false); // close modal after game created
      setGameName(""); // clear form value
      setMoreInfo("");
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
      {showSuccessMessage && (
        <div
          className="position-fixed top-0 start-50 translate-middle-x text-success small text-center shadow-sm"
          style={{
            marginTop: "10vh",
            zIndex: 9999,
            backgroundColor: "#d4edda",
            borderRadius: "0.25rem", // 圆角背景
            padding: "0.5rem",
          }}
        >
          ✅ Game uploaded successfully!
        </div>
      )}

      {/* Show ErrorAlert while errorMessage has some value */}
      <ErrorAlert
        errorMessage={errorMessage}
        showError={showError}
        setShowError={setShowError}
      />

      <h1>Dashboard</h1>
      <div className="mb-3">
        <Button onClick={() => setShowFormModal(true)} variant="primary">
          Create new game
        </Button>
      </div>

      <FormModal
        show={showFormModal}
        onClose={() => setShowFormModal(false)}
        title="Create new game:"
        onSubmit={handleCreateGame}
      >
        <Form>
          <Form.Group controlId="formBasicGameName" className="mb-3">
            <Form.Label>Game name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Game name"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
            />
          </Form.Group>
          <Form.Group controlId="formBasicMoreInfo" className="mb-3">
            <Form.Label>More info</Form.Label>
            <Form.Control
              type="text"
              placeholder="More info"
              value={moreInfo}
              onChange={(e) => setMoreInfo(e.target.value)}
            />
          </Form.Group>
        </Form>
      </FormModal>

      <div className="row">
        {/* inside the map function is gamecard component, create card for each inside games */}
        {games.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            games={games}
            onDeleteGame={handleDeleteGame}
          />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
