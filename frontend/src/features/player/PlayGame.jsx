import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Spinner,
  Alert,
  Card,
  ListGroup,
  Badge,
  Table,
  Button,
} from "react-bootstrap";
import {
  getPlayerStatus,
  fetchQuestion,
  submitAnswer,
  getAnswer,
  fetchResults,
} from "../../apis/PlayerAPI";
import errorHandler from "../../utils/errorHandler";

import LobbyRoom from "./LobbyRoom";

export default function PlayGame() {
  const navigate = useNavigate();
  const { player_id } = useParams();

  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState([]);
  const [remaining, setRemaining] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(null);
  const [results, setResults] = useState(null);
  const [questionsHistory, setQuestionsHistory] = useState([]);

  const [terminated, setTerminated] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const statusRef = useRef();
  const questionPollRef = useRef();
  const countdownRef = useRef();

  // Clear all polling when results are loaded
  useEffect(() => {
    if (results) {
      clearInterval(statusRef.current);
      clearInterval(questionPollRef.current);
      clearInterval(countdownRef.current);
    }
  }, [results]);

  // Load final results when game ends
  async function loadResults() {
    try {
      const res = await fetchResults(player_id);
      const data = res.results || res;
      setResults(data);
    } catch (err) {
      errorHandler(err, "Failed to load final results");
      setTerminated(true);
      setErrorMsg("The game has been closed by the host.");
      clearInterval(statusRef.current);
      clearInterval(questionPollRef.current);
      clearInterval(countdownRef.current);
    }
  }

  // Poll session status every second until results
  useEffect(() => {
    if (results) return;

    async function pollStatus() {
      try {
        const res = await getPlayerStatus(player_id);
        setStarted(res.started);
        console.log(res.started);
      } catch (err) {
        const message = err.response?.data?.error || err.message;
        if (err.response && err.response.status === 400) {
          console.log(message);

          await loadResults();
          return;
        } else {
          errorHandler(err, "Failed to poll status");
        }
      }
    }
    pollStatus();
    statusRef.current = setInterval(pollStatus, 1000);
    return () => clearInterval(statusRef.current);
  }, [player_id, results]);

  // Once started, load initial question
  useEffect(() => {
    if (!started || results) return;
    loadQuestion();
    return () => clearInterval(countdownRef.current);
  }, [started, results]);

  // Poll for new questions until results
  useEffect(() => {
    if (!started || results) return;
    questionPollRef.current = setInterval(async () => {
      try {
        const res = await fetchQuestion(player_id);
        const q = res.question || res;
        if (!question || q.id !== question.id) {
          setQuestion(q);
          setSelected([]);
          setCorrectAnswers(null);
          setQuestionsHistory((prev) => [...prev, q]);
          console.log("History:", questionsHistory);
          startCountdown(q.isoTimeLastQuestionStarted, q.duration);
        }
      } catch (err) {
        errorHandler(err, "Failed to poll new question");
      }
    }, 1000);
    return () => clearInterval(questionPollRef.current);
  }, [started, question, player_id, results]);

  // Fetch question helper
  async function loadQuestion() {
    try {
      const res = await fetchQuestion(player_id);
      const q = res.question || res;
      setQuestion(q);
      setSelected([]);
      setCorrectAnswers(null);
      setQuestionsHistory((prev) => [...prev, q]);
      startCountdown(q.isoTimeLastQuestionStarted, q.duration);
    } catch (err) {
      errorHandler(err, "Failed to fetch question");
    }
  }

  // Countdown logic
  function startCountdown(isoStart, duration) {
    clearInterval(countdownRef.current);
    const startMs = new Date(isoStart).getTime();
    const endMs = startMs + (duration || 0) * 1000;
    setRemaining(Math.max(0, Math.ceil((endMs - Date.now()) / 1000)));
    countdownRef.current = setInterval(() => {
      const sec = Math.ceil((endMs - Date.now()) / 1000);
      if (sec <= 0) {
        clearInterval(countdownRef.current);
        showCorrectAnswers();
      }
      setRemaining(Math.max(0, sec));
    }, 1000);
  }

  // Handle user selection
  async function handleClick(value) {
    if (remaining <= 0) return;
    let next;
    if (question.type === "multiple") {
      next = selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value];
    } else {
      next = [value];
    }
    setSelected(next);
    try {
      await submitAnswer(player_id, next);
    } catch (err) {
      errorHandler(err, "Failed to submit answer");
    }
  }

  // Fetch correct answers at end of countdown
  async function showCorrectAnswers() {
    try {
      const res = await getAnswer(player_id);
      const list = Array.isArray(res)
        ? res
        : res.answers || res.correctAnswers || [];
      setCorrectAnswers(list);
    } catch (err) {
      errorHandler(err, "Failed to fetch answers");
    }
  }

  // Render results with speed-based scoring
  if (results) {
    // Calculate each question's earned score = points * (timeTaken / duration)
    const scores = results.map((item, idx) => {
      const start = new Date(item.questionStartedAt).getTime();
      const answered = new Date(item.answeredAt).getTime();
      const timeTaken = (answered - start) / 1000;
      const q = questionsHistory[idx] || {};
      const basePts = q.points || 0;
      const duration = q.duration || 1;
      const remainingTime = Math.max(0, duration - timeTaken);
      return item.correct ? basePts * (remainingTime / duration) : 0;
    });
    const totalScore = scores.reduce((sum, s) => sum + s, 0).toFixed(2);
    const maxScore = questionsHistory.reduce(
      (sum, q) => sum + (q.points || 0),
      0
    );

    return (
      <Container className="mt-4">
        <h1 className="mb-3">Session Results</h1>
        <p className="fs-4 fw-bold">
          Total Score: {totalScore} / {maxScore}
        </p>
        <Alert variant="info" className="mb-4">
          <p>
            <strong>Speed-Based Scoring System</strong>
          </p>
          <p>Each question score is calculated as:</p>
          <p style={{ marginLeft: 20 }}>
            <strong>
              Score = Question Points x (Remaining Time ÷ Question Duration)
            </strong>
          </p>
          <p>
            For example: duration = 10s, points = 1, time taken = 3s → remaining
            = 7s → 1 x (7 ÷ 10) = 0.7
          </p>
        </Alert>
        <Table bordered hover>
          <thead>
            <tr>
              <th>#</th>
              <th>Your Answer(s)</th>
              <th>Correct</th>
              <th>Time Taken (s)</th>
              <th>Points Earned</th>
              <th>Full Score</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item, index) => {
              const start = new Date(item.questionStartedAt).getTime();
              const answered = new Date(item.answeredAt).getTime();
              const timeTaken = ((answered - start) / 1000).toFixed(1);
              const question = questionsHistory[index] || {};
              const basePts = question.points || 0;
              const duration = question.duration || 1;
              const remainingTime = Math.max(
                0,
                duration - (answered - start) / 1000
              );
              const earned = item.correct
                ? (basePts * (remainingTime / duration)).toFixed(2)
                : "0.00";
              return (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{(item.answers || []).join(", ")}</td>
                  <td>{item.correct ? "✅" : "❌"}</td>
                  <td>{timeTaken}</td>
                  <td>{earned}</td>
                  <td>{basePts}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        <div className="d-flex justify-content-between">
          <Button variant="success" onClick={() => navigate("/")}>
            Back
          </Button>
        </div>
      </Container>
    );
  }

  if (terminated) {
    return (
      <Container className="text-center mt-5">
        <h2>Game Ended</h2>
        <p>{errorMsg}</p>
        <Button variant="primary" onClick={() => navigate("/")}>
          Back to Join Session Page
        </Button>
      </Container>
    );
  }

  // Waiting for game to start
  if (!started) {
    return (
      // <Container className="text-center py-5">
      //   <Spinner animation="border" />
      //   <p>Please wait…</p>
      // </Container>
      <LobbyRoom />
    );
  }

  // Loading question
  if (!question) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  const expired = remaining <= 0;

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Time Remaining: {remaining}s</span>
          {question.type && <Badge bg="info">Type: {question.type}</Badge>}
        </Card.Header>
        <Card.Body>
          <Card.Text>
            <strong>{question.text}</strong>
          </Card.Text>

          {question.youtubeUrl ? (
            <div className="ratio ratio-16x9 mb-3">
              <iframe
                src={question.youtubeUrl.replace("watch?v=", "embed/")}
                title="video"
                allowFullScreen
                style={{ maxwidth: "100%", height: "100%" }}
              />
            </div>
          ) : question.image ? (
            <img
              src={question.image}
              alt="question"
              className="img-fluid mb-3"
              style={{
                maxWidth: "35vw",
                height: "auto",
                display: "block",
                margin: "0 auto",
              }}
            />
          ) : null}

          <ListGroup className="mt-3">
            {expired && <Alert variant="warning">Time&apos;s up!</Alert>}
            {question.answers.map((ans, idx) => (
              <ListGroup.Item
                key={idx}
                action={!expired}
                disabled={expired}
                active={selected.includes(ans.text)}
                onClick={() => handleClick(ans.text)}
              >
                {ans.text}
              </ListGroup.Item>
            ))}
          </ListGroup>

          {correctAnswers && (
            <Alert variant="info" className="mt-3">
              Correct answer{correctAnswers.length > 1 ? "s" : ""}:{" "}
              {correctAnswers.map((c, i) => (
                <Badge bg="secondary" className="me-1" key={i}>
                  {c}
                </Badge>
              ))}
            </Alert>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
