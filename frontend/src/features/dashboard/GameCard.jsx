import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { CopyToClipboard } from "react-copy-to-clipboard";

import errorHandler from "../../utils/errorHandler";
import { mutateGame } from "../../apis/AdminAPI";

import Button from "react-bootstrap/Button";
import { Card } from "react-bootstrap";
import { Modal, Form } from "react-bootstrap";

// game : contain basic info for a game
// onDeleteGame: function called while delete button clciked
// game: contain all games for current user
function GameCard({
  game,
  onDeleteGame,
  games,
  multiSelectMode,
  selected,
  onToggleSelect,
}) {
  const [gameActive, setGameActive] = useState(
    game.active === null ? false : true
  );
  // useState to set sessionId for a gamecard, so that a game will always have one sessionId with or null
  const [gameSession, setGameSession] = useState(game.active);
  const [showSessionIdModal, setShowSessionIdModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);

  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  const computeTotalDuration = (questions) =>
    (questions || []).reduce((sum, q) => sum + (q.duration || 0), 0);

  const handleStartEnd = async () => {
    try {
      const mutateResponse = await mutateGame(
        game.id,
        gameActive ? "END" : "START"
      );
      setGameActive(!gameActive);
      setGameSession(
        mutateResponse.data.data.sessionId
          ? mutateResponse.data.data.sessionId
          : gameSession
      );

      !gameActive ? setShowSessionIdModal(true) : setShowResultModal(true);
    } catch (err) {
      errorHandler(
        err,
        `Failed to ${gameActive ? "end" : "start"} game session for ${game.id}`
      );
    }
  };

  return (
    <div className="col-md-4 mb-4">
      <Card
        className={`h-100 ${
          selected ? "border border-primary shadow-sm" : "shadow-sm border-0"
        } position-relative`}
      >
        {/* modal while create new session */}
        <Modal
          show={showSessionIdModal}
          onHide={() => setShowSessionIdModal(false)}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Session Started</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <p>
              Session ID: <strong>{gameSession}</strong>
            </p>

            <Form.Control
              type="text"
              value={`http://localhost:3000/session/${gameSession}/player`}
              readOnly
              className="mb-3"
            />

            <CopyToClipboard
              text={`http://localhost:3000/session/${gameSession}/player`}
              onCopy={() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              <Button variant="outline-primary" className="w-100">
                Copy URL
              </Button>
            </CopyToClipboard>
          </Modal.Body>
        </Modal>

        {/* modal while session ended */}
        <Modal
          show={showResultModal}
          onHide={() => setShowResultModal(false)}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Session Ended</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <h6>Would you like to view the results?</h6>

            <div className="d-flex justify-content-between gap-2">
              <Button
                variant={"primary"}
                className="w-100"
                // pass games to GameEdit
                onClick={() => {
                  navigate(`/session/${gameSession}/results`);
                }}
                name="show-result-button"
              >
                Yes
              </Button>

              <Button
                variant="secondary"
                className="w-100"
                onClick={() => setShowResultModal(false)}
              >
                No
              </Button>
            </div>
          </Modal.Body>
        </Modal>

        {/* indicate copy scussful */}
        {copied && (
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
            ✅ Copied to clipboard!
          </div>
        )}

        {/* div for thumbnail display, ratio and ratio-16x9 make it calcualte height based on width and maintain 16x9 all the time */}
        {/* <div className="ratio ratio-16x9">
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
        </div> */}

        <div className="position-relative ratio ratio-16x9">
          {multiSelectMode && (
            <Form.Check
              type="checkbox"
              checked={selected}
              onChange={onToggleSelect}
              className="position-absolute top-0 start-0 m-2"
              style={{
                zIndex: 2,
                transform: "scale(1)",
                pointerEvents: "auto",
              }}
            />
          )}

          {gameActive && (
            <div
              className="position-absolute top-0 end-0"
              style={{
                backgroundColor: "rgba(20, 93, 160, 0.7)",
                color: "white",
                borderRadius: "0.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1,
              }}
            >
              in session...
            </div>
          )}

          <Card.Img
            variant="top"
            src={
              game.thumbnail && game.thumbnail.trim() !== ""
                ? game.thumbnail
                : "https://files.softicons.com/download/game-icons/brain-games-icons-by-quizanswers/ico/Quiz-Games.ico"
            }
            alt={game.name}
            style={{ objectFit: "cover" }}
          />
        </div>

        <Card.Body className="d-flex flex-column">
          {/* text-truncate make the title display ... at end if the titile is too long */}
          <Card.Title className="fw-bold text-truncate">
            {/* game should always have a name, so game.name should be enough */}
            {game.name}
          </Card.Title>

          <p>
            {gameActive ? (
              <>
                Session Id:&nbsp;
                <CopyToClipboard
                  text={gameSession}
                  onCopy={() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  <span
                    role="button"
                    title="Click to copy"
                    style={{
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    {gameSession} 📋
                  </span>
                </CopyToClipboard>
              </>
            ) : (
              "Not active."
            )}
          </p>

          <Card.Text className="text-muted small mb-1">
            Questions: <strong>{game.questions?.length || 0}</strong>
          </Card.Text>

          <Card.Text className="text-muted small mb-3">
            Duration: <strong>{computeTotalDuration(game.questions)}s</strong>
          </Card.Text>

          {/* mt-auto will fill all rest space, so that push the button to the bottom */}
          <div className="mt-auto d-flex flex-column gap-2 mt-auto">
            {/* first row for edit, delete buttons */}
            <div className="d-flex gap-2">
              {gameActive ? (
                <CopyToClipboard
                  text={`http://localhost:3000/session/${gameSession}/player`}
                  onCopy={() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  <Button variant="outline-success" className="w-100">
                    Copy URL
                  </Button>
                </CopyToClipboard>
              ) : (
                <Button
                  variant="outline-primary"
                  className="w-100"
                  onClick={() =>
                    navigate(`/game/${game.id}`, { state: { games, game } })
                  }
                  name="edit-game-button"
                  data-testid={`edit-game-button${game.name}`}
                >
                  Edit
                </Button>
              )}
              <Button
                variant="outline-danger"
                className="w-100"
                onClick={() => onDeleteGame(game.id)}
                name="delete-game-button"
              >
                Delete
              </Button>
            </div>
            <Button
              variant="outline-secondary"
              className="w-100"
              onClick={() => navigate(`/game/${game.id}/sessions`)}
              data-testid={`game-past-button${game.name}`}
            >
              Past Sessions
            </Button>

            <div className="d-flex gap-2">
              <Button
                variant={gameActive ? "secondary" : "success"}
                className="w-100"
                onClick={handleStartEnd}
                name="game-toggle-button"
                data-testid={`game-toggle-button${game.name}`}
              >
                {gameActive ? "Stop" : "Start"}
              </Button>

              {gameActive && (
                <Button
                  variant="primary"
                  className="w-100"
                  onClick={() => navigate(`/session/${gameSession}`)}
                >
                  Host
                </Button>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default GameCard;
