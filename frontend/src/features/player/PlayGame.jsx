import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Container, Spinner, Alert, Card, ListGroup, Badge } from "react-bootstrap";
import {
  getPlayerStatus,
  fetchQuestion,
  submitAnswer,
  getAnswer,
} from "../../apis/PlayerAPI";
import errorHandler from "../../utils/errorHandler";

export default function PlayGame() {
  const navigate = useNavigate();
  const { session_id, player_id } = useParams();

  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState([]);
  const [remaining, setRemaining] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(null);

  const statusRef = useRef();
  const questionPollRef = useRef();
  const countdownRef = useRef();

  // Poll session status every second
  useEffect(() => {
    async function pollStatus() {
      try {
        const res = await getPlayerStatus(player_id);
        setStarted(res.started);
      } catch (err) {
        if (err.response && err.response.status === 400) {
          clearInterval(statusRef.current);
          navigate(`/session/${session_id}/player/${player_id}/results`);
        } else {
          errorHandler(err, "Failed to poll status");
        }
      }
    }
    pollStatus();
    statusRef.current = setInterval(pollStatus, 1000);
    return () => clearInterval(statusRef.current);
  }, [player_id, session_id, navigate]);

  // Once started, load initial question
  useEffect(() => {
    if (!started) return;
    loadQuestion();
    return () => clearInterval(countdownRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  // Poll for new question changes
  useEffect(() => {
    if (!started) return;
    questionPollRef.current = setInterval(async () => {
      try {
        const res = await fetchQuestion(player_id);
        const q = res.question || res;
        if (!question || q.id !== question.id) {
          setQuestion(q);
          setSelected([]);
          setCorrectAnswers(null);
          startCountdown(q.isoTimeLastQuestionStarted, q.duration);
        }
      } catch (err) {
        errorHandler(err, "Failed to poll new question");
      }
    }, 1000);
    return () => clearInterval(questionPollRef.current);
  }, [started, question, player_id]);

  // Fetch question helper
  async function loadQuestion() {
    try {
      const res = await fetchQuestion(player_id);
      const q = res.question || res;
      setQuestion(q);
      setSelected([]);
      setCorrectAnswers(null);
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
    }, 500);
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

  // Render waiting state
  if (!started) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
        <p>Please wait…</p>
      </Container>
    );
  }

  // Render loading question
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
          {/* Display question type */}
          {question.type && (
            <Badge bg="info">Type: {question.type}</Badge>
          )}
        </Card.Header>
        <Card.Body>
          {/* Question text */}
          <Card.Text><strong>{question.text}</strong></Card.Text>

          {/* Media: YouTube or Image */}
          {question.youtubeUrl ? (
            <div className="ratio ratio-16x9 mb-3">
              <iframe
                src={question.youtubeUrl.replace("watch?v=", "embed/")}
                title="video"
                allowFullScreen
              />
            </div>
          ) : question.image ? (
            <img
              src={question.image}
              alt="question"
              className="img-fluid mb-3"
            />
          ) : null}

          {/* Options */}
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

          {/* Correct answers display */}
          {correctAnswers && (
            <Alert variant="info" className="mt-3">
              Correct answer{correctAnswers.length > 1 ? 's' : ''}:
              {' '}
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
