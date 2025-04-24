import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Card,
  Button,
  Spinner,
  Table,
  Alert,
} from "react-bootstrap";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { fetchGames, fetchSessionResults } from "../../apis/AdminAPI";
import errorHandler from "../../utils/errorHandler";

export default function SessionResults() {
  const { session_id } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gid, setGameId] = useState();

  useEffect(() => {
    (async () => {
      try {
        const games = await fetchGames();
        const game = games.find((g) =>
          (g.oldSessions || []).includes(Number(session_id))
        );
        if (!game) throw new Error("No game was found for this session");
        setQuestions(game.questions || []);
        setGameId(game.id);
        const res = await fetchSessionResults(session_id);
        setResults(res.results);
      } catch (err) {
        errorHandler(err, "Failed to load race results");
      } finally {
        setLoading(false);
      }
    })();
  }, [session_id]);

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (!results || results.length === 0) {
    return (
      <Container className="mt-4 text-center">
        <h4>This session has no available results.</h4>
        <p>
          It may have ended before starting, had no questions to answer, or no
          players participated.
        </p>
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mt-4">
          <Button
            variant="success"
            onClick={() => navigate("/dashboard")}
            name="result-back-dashboard"
          >
            Back to Dashboard
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate(`/game/${gid}/sessions`)}
          >
            Back to Past Sessions
          </Button>
        </div>
      </Container>
    );
  }

  const speedScoreData = results
    .map((r) => {
      const total = r.answers.reduce((sum, a, i) => {
        const q = questions[i] || {};
        const duration = q.duration || 1;
        const start = new Date(a.questionStartedAt).getTime();
        const answered = new Date(a.answeredAt).getTime();
        const remainingTime = Math.max(0, duration - (answered - start) / 1000);
        return sum + (a.correct ? q.points * (remainingTime / duration) : 0);
      }, 0);
      return { name: r.name, score: +total.toFixed(2) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const playerCount = results.length;
  const percentData = questions.map((_, i) => {
    const correctCount = results.filter((r) => r.answers[i]?.correct).length;
    return {
      question: `Q${i + 1}`,
      percentCorrect: Math.round((correctCount / playerCount) * 100),
    };
  });

  const timeData = questions.map((_, i) => {
    const times = results
      .map((r) => {
        const a = r.answers[i];
        if (!a.questionStartedAt || !a.answeredAt) return null;
        return (new Date(a.answeredAt) - new Date(a.questionStartedAt)) / 1000;
      })
      .filter((t) => t != null);
    const avg = times.length
      ? times.reduce((s, t) => s + t, 0) / times.length
      : 0;
    return { question: `Q${i + 1}`, avgTime: +avg.toFixed(2) };
  });

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header>Session {session_id} Result</Card.Header>
        <Card.Body>
          <Alert variant="info" className="mb-4">
            <p>
              <strong>Speed-Based Scoring System</strong>
            </p>
            <p style={{ marginLeft: 20 }}>
              <strong>
                Score = Question Points x (Remaining Time ÷ Question Duration)
              </strong>
            </p>
            <p>
              For example: duration = 10s, points = 1, time taken = 3s →
              remaining = 7s → 1 x (7 ÷ 10) = 0.7
            </p>
          </Alert>

          <Table striped bordered hover className="mb-4">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {speedScoreData.map((p, idx) => (
                <tr key={p.name}>
                  <td>{idx + 1}</td>
                  <td>{p.name}</td>
                  <td>{p.score}</td>
                </tr>
              ))}
            </tbody>
          </Table>

          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart
                data={percentData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="percentCorrect" fill="#0ABAB5" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ width: "100%", height: 300, marginTop: 40 }}>
            <ResponsiveContainer>
              <LineChart
                data={timeData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="avgTime" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 d-flex flex-column flex-md-row justify-content-between gap-1">
            <Button variant="success" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate(`/game/${gid}/sessions`)}
            >
              Back to PastSessions
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
