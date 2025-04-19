import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  fetchGames,
  fetchSessionStatus,
  mutateGame,
  fetchSessionResults
} from "../../apis/AdminAPI";
import { Container, Card, Button, Spinner } from "react-bootstrap";

export default function HostSession() {
  const { session_id } = useParams();
  const navigate = useNavigate();

  const [gameId, setGameId] = useState(null);
  const [status, setStatus] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [remaining, setRemaining] = useState(0);
  const [results, setResults] = useState(null);

  const intervalRef = useRef(null);
  const timeoutRef  = useRef(null);

  // Clean up the timer
  const clearTimers = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
  };

  // Pull the state and start the countdown or end logic based on position
  const loadState = async (overrideId) => {
    const gid = overrideId ?? gameId;
    if (!gid) return;

    const res = await fetchSessionStatus(session_id);
    const st  = res.results;
    setStatus(st);

    // If the admin has manually terminated
    if (st.active === false) {
      clearTimers();
      const r = await fetchSessionResults(session_id);
      setResults(r.results);
      return;
    }

    // Not start
    if (st.position === -1) {
      clearTimers();
      setRemaining(0);
      return;
    }

    const curr = questions[st.position];
    if (!curr) return;

    // Cal the remaining time
    const startedMs    = new Date(st.isoTimeLastQuestionStarted).getTime();
    const durationMs   = (curr.duration || 0) * 1000;
    const rawRem       = Math.ceil((startedMs + durationMs - Date.now()) / 1000);
    const rem          = Math.max(0, rawRem);
    setRemaining(rem);

    clearTimers();

    // Time runs out, advances or ends
    if (rem === 0) {
      if (st.position + 1 < questions.length) {
        await handleAdvance(gid);
      } else {
        await handleEnd(gid);
      }
      return;
    }

    // Start countdown display
    intervalRef.current = setInterval(() => {
      setRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    // Automatically advance or end after rem seconds
    timeoutRef.current = setTimeout(async () => {
      if (st.position + 1 < questions.length) {
        await handleAdvance(gid);
      } else {
        await handleEnd(gid);
      }
    }, rem * 1000);
  };

  const handleAdvance = async (overrideId) => {
    const gid = overrideId ?? gameId;
    clearTimers();
    await mutateGame(gid, "ADVANCE");
    await loadState(gid);
  };

  // Ending the session
  const handleEnd = async (overrideId) => {
    const gid = overrideId ?? gameId;
    clearTimers();
    await mutateGame(gid, "END");
    await loadState(gid);
  };

  // Initialize: Get the gameId + topic list, then loadState
  const init = async () => {
    const games = await fetchGames();
    const g = games.find(g => g.active === Number(session_id));
    if (!g) {
      return;
    }
    setGameId(g.id);
    setQuestions(g.questions || []);
    await loadState(g.id);
  };

  useEffect(() => {
    init();
    return () => clearTimers();
  }, []);

  // Loading
  if (!status) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  if (results) {
    return (
      <Container className="mt-4">
        <Card>
          <Card.Header>Game Over</Card.Header>
          <Card.Body>
            <Card.Title>Final Results</Card.Title>
            <pre>{JSON.stringify(results, null, 2)}</pre>
            <Button variant="secondary" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const pos    = status.position;
  const isLast = pos === questions.length - 1;
  const curr   = questions[pos] || {};

  return (
    <Container className="mt-4">
      <h2>Session: {session_id}</h2>

      {pos === -1 ? (
        <Card className="mt-3">
          <Card.Body className="text-center">
            <p>Game not started</p>
            <Button variant="success" onClick={() => handleAdvance(gameId)}>
              Start Game
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Card className="mt-3">
          <Card.Header>
            Question {pos + 1} of {questions.length}
          </Card.Header>

          <Card.Body>
            <Card.Text>
              <strong>{curr.text}</strong>
            </Card.Text>
            <ul className="mb-3">
              {curr.answers.map((ans, i) => (
                <li key={i}>{ans.text}</li>
              ))}
            </ul>

            <p>Time remaining: {remaining}s</p>

            <div className="d-flex gap-2">
              {isLast ? (
                <Button variant="danger" onClick={() => handleEnd(gameId)}>
                  End Game
                </Button>
              ) : (
                <>
                  <Button variant="primary" onClick={() => handleAdvance(gameId)}>
                    Next Question
                  </Button>
                  <Button variant="outline-danger" onClick={() => handleEnd(gameId)}>
                    End Game
                  </Button>
                </>
              )}
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}
