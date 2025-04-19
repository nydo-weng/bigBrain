import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  fetchGames,
  fetchSessionStatus,
  mutateGame,
  fetchSessionResults
} from "../../apis/AdminAPI";
import { Container, Card, Button, Spinner, ListGroup, Table } from "react-bootstrap";
import {
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from "recharts";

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

  const clearTimers = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
  };

  const loadState = async (overrideId) => {
    const gid = overrideId ?? gameId;
    if (!gid) return;

    const res = await fetchSessionStatus(session_id);
    const st  = res.results;
    setStatus(st);

    if (st.active === false) {
      clearTimers();
      const r = await fetchSessionResults(session_id);
      setResults(r.results);
      return;
    }

    if (st.position === -1) {
      clearTimers();
      setRemaining(0);
      return;
    }

    const curr = questions[st.position];
    if (!curr) return;

    // compute remaining seconds
    const startMs   = new Date(st.isoTimeLastQuestionStarted).getTime();
    const durationMs = (curr.duration || 0) * 1000;
    const rawRem    = Math.ceil((startMs + durationMs - Date.now()) / 1000);
    const rem       = Math.max(0, rawRem);
    setRemaining(rem);

    clearTimers();

    if (rem === 0) {
      if (st.position + 1 < questions.length) {
        await handleAdvance(gid);
      } else {
        await handleEnd(gid);
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    // Auto next quetsion part(need to debug)
    // timeoutRef.current = setTimeout(async () => {
    //   if (st.position + 1 < questions.length) await handleAdvance(gid);
    //   else await handleEnd(gid);
    // }, rem * 1000);
  };

  const handleAdvance = async (overrideId) => {
    const gid = overrideId ?? gameId;
    clearTimers();
    await mutateGame(gid, "ADVANCE");
    await loadState(gid);
  };

  const handleEnd = async (overrideId) => {
    const gid = overrideId ?? gameId;
    clearTimers();
    await mutateGame(gid, "END");
    await loadState(gid);
  };

  const init = async () => {
    const games = await fetchGames();
    const g = games.find(g => g.active === Number(session_id));
    if (!g) return;
    setGameId(g.id);
    setQuestions(g.questions || []);
    await loadState(g.id);
  };

  useEffect(() => {
    init();
    return () => clearTimers();
  }, []);

  if (!status) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  if (results) {
    // prepare data for charts
    const playerCount = results.length;
    const scoreData = results
      .map(r => ({ name: r.name, score: r.answers.filter(a => a.correct).length }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    const numQuestions = results[0]?.answers.length || 0;
    const percentData = Array.from({ length: numQuestions }).map((_, i) => {
      const correctCount = results.filter(r => r.answers[i]?.correct).length;
      return { question: `Q${i+1}`, percentCorrect: Math.round((correctCount / playerCount) * 100) };
    });
    const timeData = Array.from({ length: numQuestions }).map((_, i) => {
      const times = results
        .map(r => {
          const ans = r.answers[i];
          if (ans.questionStartedAt && ans.answeredAt) {
            return (new Date(ans.answeredAt).getTime() - new Date(ans.questionStartedAt).getTime()) / 1000;
          }
          return null;
        })
        .filter(t => t != null);
      const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
      return { question: `Q${i+1}`, avgTime: parseFloat(avg.toFixed(2)) };
    });

    return (
      <Container className="mt-4">
        <Card>
          <Card.Header>Game Over - Results</Card.Header>
          <Card.Body>
            <Card.Title>Top 5 Players</Card.Title>
            <Table striped bordered hover>
              <thead>
                <tr><th>Rank</th><th>Name</th><th>Score</th></tr>
              </thead>
              <tbody>
                {scoreData.map((p, i) => (
                  <tr key={p.name}>
                    <td>{i+1}</td>
                    <td>{p.name}</td>
                    <td>{p.score}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <Card.Title>Question Accuracy (%)</Card.Title>
            <BarChart width={600} height={300} data={percentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="question" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="percentCorrect" fill="#8884d8" />
            </BarChart>

            <Card.Title className="mt-4">Avg Response Time (s)</Card.Title>
            <LineChart width={600} height={300} data={timeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="question" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avgTime" stroke="#82ca9d" />
            </LineChart>

            <Card.Text className="mt-4">Total Players: {playerCount}</Card.Text>
            <Button variant="secondary" onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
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
      {status.players?.length > 0 && (
        <ListGroup className="mb-3">
          <ListGroup.Item variant="info">Players in session</ListGroup.Item>
          {status.players.map((p, idx) => (
            <ListGroup.Item key={idx}>{typeof p === 'object' ? p.name : p}</ListGroup.Item>
          ))}
        </ListGroup>
      )}
      {pos === -1 ? (
        <Card className="mt-3">
          <Card.Body className="text-center">
            <p>Game not started</p>
            <Button variant="success" onClick={() => handleAdvance(gameId)}>Start Game</Button>
          </Card.Body>
        </Card>
      ) : (
        <Card className="mt-3">
          <Card.Header>Question {pos + 1} of {questions.length}</Card.Header>
          <Card.Body>
            <Card.Text><strong>{curr.text}</strong></Card.Text>
            <ListGroup as="ul" className="mb-3">
              {curr.answers.map((ans,i)=>(<ListGroup.Item as="li" key={i}>{ans.text}</ListGroup.Item>))}
            </ListGroup>
            <h5>Time remaining: {remaining}s</h5>
            <div className="d-flex gap-2">
              {isLast ? (
                <Button variant="danger" onClick={() => handleEnd(gameId)}>End Game</Button>
              ) : (
                <>
                  <Button variant="primary" onClick={() => handleAdvance(gameId)}>Next Question</Button>
                  <Button variant="outline-danger" onClick={() => handleEnd(gameId)}>End Game</Button>
                </>
              )}
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}
