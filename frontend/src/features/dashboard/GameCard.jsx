import { useNavigate } from "react-router-dom";
import { useState } from "react";

import Button from "react-bootstrap/Button";
import { Card } from "react-bootstrap";
import errorHandler from "../../utils/errorHandler";
import { mutateGame } from "../../apis/GameAPI";

function GameCard({
  game, // contain basic info for a game
  onDeleteGame, // function called while delete button clciked
  games, // contain all games for current user
}) {
  const [gameActive, setGameActive] = useState(game.active === null ? false : true);
  // useState to set sessionId for a gamecard, so that a game will always have one sessionId with or null
  const [gameSession, setGameSession] = useState(game.active);

  const navigate = useNavigate();

  const computeTotalDuration = (questions) =>
    (questions || []).reduce((sum, q) => sum + (q.duration || 0), 0);

  const handleStartEnd = async () => {
    // navigate(`/game/join/${game.active}`, { state: { games, game } })
    console.log(`open a seesion for ${game.id}`);
    
    try {
      const mutateResponse = await mutateGame(game.id, gameActive ? "END" : "START");

      if (!gameActive) {
        console.log("Started:", mutateResponse.data.data.sessionId);
      } else {
        console.log("Ended:", mutateResponse.data.data.sessionId);
      }

      setGameActive(!gameActive)
    } catch (err) {
      errorHandler(err, `Failed to ${gameActive ? "end" : "start"} game session for ${game.id}`)
    }

    console.log(game.id);
    console.log(`game session is ${game.active}`);
  };

  return (
    <div className="col-md-4 mb-4">
      <Card className="h-100 shadow-sm border-0">
        {/* div for thumbnail display, ratio and ratio-16x9 make it calcualte height based on width and maintain 16x9 all the time */}
        <div className="ratio ratio-16x9">
          <Card.Img
            variant="top"
            src={
              game.thumbnail && game.thumbnail.trim() !== "" // trim to cut space, make sure it is a valid string
                ? game.thumbnail
                : "https://files.softicons.com/download/game-icons/brain-games-icons-by-quizanswers/ico/Quiz-Games.ico"
            }
            alt={game.name} // game should always have a name, so game.name should be enough
            style={{ objectFit: "cover" }}
          />
        </div>

        <Card.Body className="d-flex flex-column">
          {/* text-truncate make the title display ... at end if the titile is too long */}
          <Card.Title className="fw-bold text-truncate">
            {/* game should always have a name, so game.name should be enough */}
            {game.name}
          </Card.Title>

          <p>game is {gameActive ? "active" : "not active"}</p>

          <Card.Text className="text-muted small mb-1">
            Questions: <strong>{game.questions?.length || 0}</strong>
          </Card.Text>

          <Card.Text className="text-muted small mb-3">
            Duration: <strong>{computeTotalDuration(game.questions)}s</strong>
          </Card.Text>

          {/* mt-auto will fill all rest space, so that push the button to the bottom */}
          <div className="mt-auto d-flex flex-column gap-2">
            {/* first row for edit, delete buttons */}
            <div className="d-flex justify-content-between gap-2">
              <Button
                variant="outline-primary"
                className="w-100"
                // pass games to GameEdit
                onClick={() =>
                  navigate(`/game/${game.id}`, { state: { games, game } })
                }
              >
                Edit
              </Button>

              <Button
                variant="outline-danger"
                className="w-100"
                onClick={() => onDeleteGame(game.id)}
              >
                Delete
              </Button>
            </div>
            {/* second row for start button */}
            <div className="d-flex justify-content-between gap-2">
              <Button
                variant={gameActive ? "secondary" : "success"}
                className="w-100"
                onClick={handleStartEnd}
              >
                {gameActive ? "Stop" : "Start"}
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default GameCard;
