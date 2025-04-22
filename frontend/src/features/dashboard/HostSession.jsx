import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchGames, fetchSessionStatus, mutateGame, fetchSessionResults } from "../../apis/AdminAPI";
import { Container, Card, Button, Spinner, ListGroup, Table } from "react-bootstrap";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import errorHandler from "../../utils/errorHandler";

export default function HostSession() {
  const { session_id } = useParams();
  const navigate = useNavigate();
  const [gameId, setGameId] = useState(null);
  const [status, setStatus] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [remaining, setRemaining] = useState(0);
  const [results, setResults] = useState(null);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const playersIntervalRef = useRef(null);

  const clearTimers = () => {
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    clearInterval(playersIntervalRef.current);
  };

  const loadState = async (overrideGameId) => {
    const gid = overrideGameId || gameId;
    if (!gid) return;
    const res = await fetchSessionStatus(session_id);
    const st = res.results;
    setStatus(st);
    if (!st.active) {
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
    const startMs = new Date(st.isoTimeLastQuestionStarted).getTime();
    const remSec = Math.max(0, Math.ceil((startMs + (curr.duration || 0) * 1000 - Date.now()) / 1000));
    setRemaining(remSec);
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);
    // if (remSec === 0) {
    //   if (st.position + 1 < questions.length) await handleAdvance(gid);
    //   else await handleEnd(gid);
    //   return;
    // }
    intervalRef.current = setInterval(() => {
      setRemaining(prev => Math.max(0, prev - 1));
    }, 1000);
    // timeoutRef.current = setTimeout(async () => {
    //   if (st.position + 1 < questions.length) await handleAdvance(gid);
    //   else await handleEnd(gid);
    // }, remSec * 1000);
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

  const init = async () => {
    const games = await fetchGames();
    const g = games.find(x => x.active === Number(session_id));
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
          setStatus(prev => prev ? { ...prev, players: st.players } : prev);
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
        if (res.results.players) setStatus(prev => prev ? { ...prev, players: res.results.players } : prev);
      }, 2000);
    } else {
      clearInterval(playersIntervalRef.current);
    }
    return () => clearInterval(playersIntervalRef.current);
  }, [status?.position]);

  if (!status) return (
    <Container className="text-center py-5">
      <Spinner animation="border" role="status" />
    </Container>
  );

  if (results) {
    const playerCount = results.length;
    const scoreData = results
      .map(r => ({ name: r.name, score: r.answers.reduce((sum, a, i) => sum + (a.correct ? (questions[i]?.points || 1) : 0), 0) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    const percentData = questions.map((_, i) => {
      const count = results.filter(r => r.answers[i]?.correct).length;
      return { question: `Q${i+1}`, percentCorrect: Math.round((count / playerCount) * 100) };
    });
    const timeData = questions.map((_, i) => {
      const times = results.map(r => {
        const ans = r.answers[i];
        return (ans.questionStartedAt && ans.answeredAt) ? (new Date(ans.answeredAt) - new Date(ans.questionStartedAt)) / 1000 : null;
      }).filter(t => t != null);
      const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
      return { question: `Q${i+1}`, avgTime: +avg.toFixed(2) };
    });
    return (
      <Container className="mt-4">
        <Card>
          <Card.Header>Results</Card.Header>
          <Card.Body>
            <Table striped bordered hover>
              <thead><tr><th>#</th><th>Name</th><th>Score</th></tr></thead>
              <tbody>
                {scoreData.map((p, i) => <tr key={p.name}><td>{i+1}</td><td>{p.name}</td><td>{p.score}</td></tr>)}
              </tbody>
            </Table>
            <BarChart width={600} height={300} data={percentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="question" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="percentCorrect" fill="#5cb85c" />
            </BarChart>
            <LineChart width={600} height={300} data={timeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="question" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avgTime" />
            </LineChart>
            <Button variant="secondary" onClick={() => navigate("/dashboard")}>Back</Button>
          </Card.Body>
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
          {status.players.map((p, i) => <ListGroup.Item key={i}>{typeof p === 'object' ? p.name : p}</ListGroup.Item>)}
        </ListGroup>
      )}
      {pos === -1 ? (
        <Card className="mt-3">
          <Card.Body className="text-center">
            <Button variant="success" onClick={() => handleAdvance(gameId)}>Start Game</Button>
          </Card.Body>
        </Card>
      ) : (
        <Card className="mt-3">
          <Card.Header>Question {pos+1} of {questions.length}</Card.Header>
          <Card.Body>
            <Card.Text>{curr.text}</Card.Text>
            <ListGroup as="ul" className="mb-3">
              {curr.answers.map((a, i) => <ListGroup.Item as="li" key={i}>{a.text}</ListGroup.Item>)}
            </ListGroup>
            <div>
              {remaining > 0
                ? `Time remaining: ${remaining}s`
                : "Time is up. Players should have received the correct answer."}
            </div>
            <div className="d-flex gap-2 mt-3">
              {isLast ? <Button variant="danger" onClick={() => handleEnd(gameId)}>End Game</Button> : <><Button variant="primary" onClick={() => handleAdvance(gameId)}>Next</Button><Button variant="outline-danger" onClick={() => handleEnd(gameId)}>End</Button></>}
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}
