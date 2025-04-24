import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import GameCard from "./GameCard";
import { fetchGames, updateGames } from "../../apis/AdminAPI";
import errorHandler from "../../utils/errorHandler";
import FormModal from "../../components/FormModal";
import ErrorAlert from "../../components/ErrorAlert";
import SearchBar from "../../components/SearchBar";

import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

function Dashboard() {
  const [games, setGames] = useState([]);
  const [showFormModal, setShowFormModal] = useState(false);

  const [gameName, setGameName] = useState("");
  // const [moreInfo, setMoreInfo] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false); // use for ErrorAlert

  const location = useLocation();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // call this while pageload
  useEffect(() => {
    loadGame();
  }, []);

  useEffect(() => {
    if (location.state?.showSuccessMessage) {
      setShowSuccessMessage(true);

      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
        window.history.replaceState({}, document.title);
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

  const filteredGames = games.filter((game) =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      // setMoreInfo("");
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

  const handleBatchDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete the selected games?"
    );
    if (!confirmDelete) return;

    try {
      const updatedGames = games.filter((g) => !selectedIds.includes(g.id));
      await updateGames(updatedGames);
      setGames(updatedGames);
      setSelectedIds([]);
      setMultiSelectMode(false);
    } catch (err) {
      errorHandler(err, "Failed to delete selected games");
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
            borderRadius: "0.25rem",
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
      <div className="d-flex flex-wrap gap-2 mb-3">
        <Button
          onClick={() => setShowFormModal(true)}
          variant="primary"
          name="create-game-button"
        >
          Create new game
        </Button>

        <Button
          variant={multiSelectMode ? "outline-secondary" : "secondary"}
          className="ms-2"
          onClick={() => {
            setMultiSelectMode(!multiSelectMode);
            setSelectedIds([]); // clear selection on toggle
          }}
        >
          {multiSelectMode ? "Cancel Multi-Select" : "Enable Multi-Select"}
        </Button>

        {multiSelectMode && (
          <Button
            variant="danger"
            onClick={handleBatchDelete}
            disabled={selectedIds.length === 0}
          >
            Delete Selected Games
          </Button>
        )}
      </div>
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onClear={() => setSearchQuery("")}
      />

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
              name="game-name-input"
            />
          </Form.Group>
          {/* <Form.Group controlId="formBasicMoreInfo" className="mb-3">
            <Form.Label>More info</Form.Label>
            <Form.Control
              type="text"
              placeholder="More info"
              value={moreInfo}
              onChange={(e) => setMoreInfo(e.target.value)}
            />
          </Form.Group> */}
        </Form>
      </FormModal>

      <div className="row">
        {/* inside the map function is gamecard component, create card for each inside games */}
        {filteredGames.length > 0 ? (
          filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              games={games}
              onDeleteGame={handleDeleteGame}
              multiSelectMode={multiSelectMode}
              selected={selectedIds.includes(game.id)}
              onToggleSelect={() => {
                setSelectedIds((prev) =>
                  prev.includes(game.id)
                    ? prev.filter((id) => id !== game.id)
                    : [...prev, game.id]
                );
              }}
            />
          ))
        ) : (
          <p className="text-muted text-center">No matching games found.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
