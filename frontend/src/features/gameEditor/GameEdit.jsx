import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BsUpload, BsDownload } from "react-icons/bs";

import GameMetaForm from "./GameMetaForm";
import QuestionList from "./QuestionList";
import AddQuestionModal from "./AddQuestionModal";
import { updateGames } from "../../apis/AdminAPI";
import errorHandler from "../../utils/errorHandler";
import UploadGameModal from "./UploadGameModal.jsx";
import ErrorAlert from "../../components/ErrorAlert";

import Button from "react-bootstrap/Button";

function GameEdit() {
  const location = useLocation();
  const navigate = useNavigate();
  const { games: initialGames, game } = location.state || {};
  const [currentGame, setCurrentGame] = useState(null);
  const [games, setGames] = useState([]);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false); // use for ErrorAlert

  // Save the name of the game with useRef to avoid the title changing with form input
  const originalNameRef = useRef("");

  useEffect(() => {
    if (initialGames && game) {
      const foundGame = initialGames.find((g) => g.id === game.id) || game;
      // console.log(initialGames);
      // console.log(game);
      setCurrentGame(foundGame);
      setGames(initialGames);
      originalNameRef.current = foundGame.name;
    }
  }, [initialGames, game]);

  if (!game) {
    return <h1>404 game not found.</h1>;
  }
  if (!currentGame) {
    return <h1>Loading game data...</h1>;
  }

  const handleMetaChange = (e) => {
    const { name, value } = e.target;
    setCurrentGame((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveMeta = async () => {
    try {
      const updatedGames = games.map((g) =>
        g.id === currentGame.id ? currentGame : g
      );
      await updateGames(updatedGames);
      setGames(updatedGames);
      alert("Game meta data updated successfully.");
      navigate("/dashboard");
    } catch (err) {
      errorHandler(err, "Failed to update game meta data.");
    }
  };

  const handleCancel = () => {
    navigate("/dashboard");
  };

  const handleDeleteQuestion = async (questionId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this question?"
    );
    if (!confirmDelete) return;

    const updatedQuestions = currentGame.questions.filter(
      (q) => q.id !== questionId
    );
    const updatedGame = { ...currentGame, questions: updatedQuestions };

    try {
      const updatedGames = games.map((g) =>
        g.id === currentGame.id ? updatedGame : g
      );
      await updateGames(updatedGames);
      setCurrentGame(updatedGame);
      setGames(updatedGames);
    } catch (err) {
      errorHandler(err, "Failed to delete question.");
    }
  };

  const handleEditQuestion = (question) => {
    console.log(question.id);
    navigate(`/game/${currentGame.id}/question/${question.id}`, {
      state: { currentGame, question, games },
    });
  };

  // Handle the new question, and the new question information passed through the AddQuestionModal
  const handleAddQuestion = async (newQuestion) => {
    const updatedGame = {
      ...currentGame,
      questions: [...currentGame.questions, newQuestion],
    };
    try {
      const updatedGames = games.map((g) =>
        g.id === currentGame.id ? updatedGame : g
      );
      await updateGames(updatedGames);
      setCurrentGame(updatedGame);
      setGames(updatedGames);
      setShowQuestionModal(false);

      // Navigate to the edit page for the newly created topic
      navigate(`/game/${currentGame.id}/question/${newQuestion.id}`, {
        state: {
          currentGame: updatedGame,
          question: newQuestion,
          games: updatedGames,
        },
      });
    } catch (err) {
      errorHandler(err, "Failed to add new question.");
    }
  };

  const handleUploadGame = async (file) => {
    try {
      const fileName = file.name.toLowerCase();

      const reader = new FileReader();

      reader.onload = async (e) => {
        const fileContent = e.target.result;

        if (fileName.endsWith(".json")) {
          const parsedGame = JSON.parse(fileContent);
          // add id to question
          parsedGame.questions = parsedGame.questions.map((q) => ({
            ...q,
            id: Date.now() + Math.random(),
          }));

          const updatedGames = games.map((g) =>
            g.id === currentGame.id
              ? { ...parsedGame, id: currentGame.id, owner: currentGame.owner }
              : g
          );

          for (const g of games) {
            if (parsedGame.name.trim() === g.name) {
              setErrorMessage("Game name already used!");
              setShowError(true);
              return;
            }
          }

          await updateGames(updatedGames);

          setGames(updatedGames);
          setCurrentGame({ ...parsedGame, id: currentGame.id });

          navigate("/dashboard", { state: { showSuccessMessage: true } });
        } else if (fileName.endsWith(".csv")) {
          console.log("uploading csv");
          alert("CSV upload is not yet supported.");
        }
      };

      reader.readAsText(file);
    } catch (err) {
      errorHandler(err);
    }
  };

  const exportJson = () => {
    if (!currentGame) return;
    // only the required part, so that any user/admin can use this json to create a game
    const gameToExport = {
      name: currentGame.name,
      thumbnail: currentGame.thumbnail,
      questions: currentGame.questions,
    };

    const jsonString = JSON.stringify(gameToExport, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${currentGame.name || "game"}.json`;
    link.click();

    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="container mt-4">
      {/* Show ErrorAlert while errorMessage has some value */}
      <ErrorAlert
        errorMessage={errorMessage}
        showError={showError}
        setShowError={setShowError}
      />

      <h1>Edit Game: {originalNameRef.current}</h1>
      <GameMetaForm
        game={currentGame}
        onMetaChange={handleMetaChange}
        onSave={handleSaveMeta}
        onCancel={handleCancel}
      />

      <div className="d-flex gap-2 mb-2">
        <Button
          variant="outline-primary"
          style={{ width: "150px" }}
          onClick={() => setShowUploadModal(true)}
          name="upload-game-button"
        >
          <BsUpload className="me-2" />
          Upload Game
        </Button>

        <Button
          variant="outline-success"
          style={{ width: "150px" }}
          onClick={() => exportJson()}
        >
          <BsDownload className="me-2" />
          Export Game
        </Button>
      </div>

      <h2>Questions</h2>
      <QuestionList
        questions={currentGame.questions}
        onEdit={handleEditQuestion}
        onDelete={handleDeleteQuestion}
      />
      <div className="mt-3">
        <Button variant="success" onClick={() => setShowQuestionModal(true)}>
          Add New Question
        </Button>
      </div>

      <AddQuestionModal
        show={showQuestionModal}
        onClose={() => setShowQuestionModal(false)}
        onSubmit={handleAddQuestion}
      />

      <UploadGameModal
        show={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUploadGame}
      />
    </div>
  );
}

export default GameEdit;
