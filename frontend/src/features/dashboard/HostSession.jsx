import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  fetchGames,
  fetchSessionStatus,
  mutateGame,
} from "../../apis/AdminAPI";
import { Container, Card, Button, Spinner, ListGroup } from "react-bootstrap";
import errorHandler from "../../utils/errorHandler";

export default function HostSession() {
  const { session_id } = useParams();
  const navigate = useNavigate();
  const [gameId, setGameId] = useState(null);
  const [status, setStatus] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [remaining, setRemaining] = useState(0);
  // const [results, setResults] = useState(null);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const playersIntervalRef = useRef(null);
  const [noQuestions, setNoQuestions] = useState(false);
  const callingRef = useRef(false);

  const clearTimers = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    clearInterval(playersIntervalRef.current);
  };

  const loadState = async (overrideGameId) => {
    const gid = overrideGameId || gameId;

    if (!gid || callingRef.current) return;
    callingRef.current = true;
    try {
      const res = await fetchSessionStatus(session_id);
      const st = res.results;
      setStatus(st);
      console.log(res);
      console.log(res.results.questions.length);

      if (res.results.questions.length === 0) {
        console.log("no qeustion and stop game");
        console.log("gid params:", gid);
        await mutateGame(gid, "END");
        setNoQuestions(true);
        return;
      }
      if (!st.active) {
        clearTimers();
        // const r = await fetchSessionResults(session_id);
        // setResults(r.results);
        navigate(`/session/${session_id}/results`);
        return;
      }
      if (st.position === -1) {
        clearTimers();
        setRemaining(0);
        return;
      }
      // const curr = questions[st.position];
      const curr = st.questions?.[st.position];
      if (!curr) return;
      const startMs = new Date(st.isoTimeLastQuestionStarted).getTime();
      const remSec = Math.max(
        0,
        Math.ceil((startMs + (curr.duration || 0) * 1000 - Date.now()) / 1000)
      );
      
      clearInterval(intervalRef.current);
      clearTimeout(timeoutRef.current);
      setRemaining(remSec);

      intervalRef.current = setInterval(() => {
        setRemaining((prev) => Math.max(0, prev - 1));
      }, 1000);
    } finally {
      callingRef.current = false;
    }

  };

  const handleAdvance = async (overrideGameId) => {
    const gid = overrideGameId || gameId;
    clearTimers();
    await mutateGame(gid, "ADVANCE");
    await loadState(gid);
  };

  const handleEnd = async (overrideGameId) => {
    const gid = overrideGameId || gameId;
    clearTimers();
    await mutateGame(gid, "END");
    await loadState(gid);
  };

  const handleEditGame = async () => {
    const games = await fetchGames();
    const g = games.find((x) => x.id === Number(gameId));
    navigate(`/game/${gameId}`, {
      state: { games, game: g },
    });
  };

  const init = async () => {
    const games = await fetchGames();
    const g = games.find((x) => x.active === Number(session_id));
    if (!g) return;
    setGameId(g.id);
    setQuestions(g.questions || []);
    await loadState(g.id);
  };

  useEffect(() => {
    init();
    // Poll players until the game starts
    const pollPlayers = setInterval(async () => {
      try {
        const res = await fetchSessionStatus(session_id);
        const st = res.results;
        if (st.players) {
          setStatus((prev) => (prev ? { ...prev, players: st.players } : prev));
        }
      } catch (err) {
        errorHandler(err, "Initialization failure");
      }
    }, 2000);

    return () => {
      clearTimers();
      clearInterval(pollPlayers);
    };
  }, []);

  useEffect(() => {
    if (status?.position === -1) {
      playersIntervalRef.current = setInterval(async () => {
        const res = await fetchSessionStatus(session_id);
        if (res.results.players)
          setStatus((prev) =>
            prev ? { ...prev, players: res.results.players } : prev
          );
      }, 2000);
    } else {
      clearInterval(playersIntervalRef.current);
    }
    return () => clearInterval(playersIntervalRef.current);
  }, [status?.position]);

  if (!status)
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status" />
      </Container>
    );

  if (noQuestions) {
    return (
      <Container className="mt-4 text-center">
        <Card className="p-4">
          <h4>No questions in this game.</h4>
          <p>Please add some questions before starting the session.</p>
          <div className="d-flex justify-content-center gap-3 mt-3">
            <Button variant="warning" onClick={handleEditGame}>
              Edit Game
            </Button>
            <Button variant="secondary" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </Container>
    );
  }


  const pos = status.position;

  const isLast = pos === questions.length - 1;
  const curr = questions[pos] || {};

  return (
    <Container className="mt-4">
      <h2>Session {session_id}</h2>
      {status.players?.length > 0 && (
        <ListGroup className="mb-3">
          <ListGroup.Item variant="info">Players</ListGroup.Item>
          {status.players.map((p, i) => (
            <ListGroup.Item key={i}>
              {typeof p === "object" ? p.name : p}
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
      {pos === -1 ? (
        <Card className="mt-3">
          <Card.Body className="text-center">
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
            <Card.Text>{curr.text}</Card.Text>
            <ListGroup as="ul" className="mb-3">
              {curr.answers.map((a, i) => (
                <ListGroup.Item as="li" key={i}>
                  {a.text}
                </ListGroup.Item>
              ))}
            </ListGroup>
            <div>
              {remaining > 0
                ? `Time remaining: ${remaining}s`
                : "Time is up. Players should have received the correct answer."}
            </div>
            <div className="d-flex gap-2 mt-3">
              {isLast ? (
                <Button variant="danger" onClick={() => handleEnd(gameId)}>
                  End Game
                </Button>
              ) : (
                <>
                  <Button
                    variant="primary"
                    onClick={() => handleAdvance(gameId)}
                  >
                    Next
                  </Button>
                  <Button
                    variant="outline-danger"
                    onClick={() => handleEnd(gameId)}
                  >
                    End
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
