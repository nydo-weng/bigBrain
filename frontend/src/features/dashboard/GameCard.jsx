// src/components/GameCard.jsx
import { useNavigate } from "react-router-dom";

import Button from "react-bootstrap/Button";
import { Card } from "react-bootstrap";

function GameCard({
  game, // contain basic info for a game
  onDeleteGame, // function called while delete button clciked
  games, // contain all games for current user
}) {
  const navigate = useNavigate();

  const computeTotalDuration = (questions) =>
    (questions || []).reduce((sum, q) => sum + (q.duration || 0), 0);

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

          <Card.Text className="text-muted small mb-1">
            Questions: <strong>{game.questions?.length || 0}</strong>
          </Card.Text>

          <Card.Text className="text-muted small mb-3">
            Duration: <strong>{computeTotalDuration(game.questions)}s</strong>
          </Card.Text>

          {/* mt-auto will fill all rest space, so that push the button to the bottom */}
          <div className="mt-auto d-flex justify-content-between gap-2">
            <Button
              variant="outline-primary"
              className="w-100"
              // pass games to GameEdit
              onClick={() => navigate(`/game/${game.id}`, { state: { games, game }})}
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
        </Card.Body>
      </Card>
    </div>
  );
}

export default GameCard;
