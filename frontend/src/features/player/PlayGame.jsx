import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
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

  const timerRef = useRef();
  const pollRef = useRef();

  // 1. Poll session status every second
  useEffect(() => {
    async function pollStatus() {
      try {
        const res = await getPlayerStatus(player_id);
        console.log("Status:", res);
        setStarted(res.started);
      } catch (err) {
        // If session no longer active, backend returns 400
        if (err.response && err.response.status === 400) {
          clearInterval(pollRef.current);
          navigate(`/session/${session_id}/player/${player_id}/results`);
        } else {
          errorHandler(err, "Failed to poll status");
        }
      }
    }
    pollStatus();
    pollRef.current = setInterval(pollStatus, 1000);
    return () => clearInterval(pollRef.current);
  }, [player_id, session_id, navigate]);

  // 2. Once started, load initial question
  useEffect(() => {
    if (!started) return;
    loadQuestion();
    return () => clearInterval(timerRef.current);
  }, [started]);

  // 3. Poll for new question changes
  useEffect(() => {
    if (!started) return;
    const qPoll = setInterval(async () => {
      try {
        const res = await fetchQuestion(player_id);
        const q = res.question || res;
        if (!question || q.id !== question.id) {
          console.log()
          setQuestion(q);
          setSelected([]);
          setCorrectAnswers(null);
          startCountdown(q.isoTimeLastQuestionStarted, q.duration);
        }
      } catch (err) {
        errorHandler(err, "Failed to poll new question");
      }
    }, 1000);
    return () => clearInterval(qPoll);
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
    clearInterval(timerRef.current);
    const startMs = new Date(isoStart).getTime();
    const endMs = startMs + (duration || 0) * 1000;
    setRemaining(Math.max(0, Math.ceil((endMs - Date.now()) / 1000)));
    timerRef.current = setInterval(() => {
      const sec = Math.ceil((endMs - Date.now()) / 1000);
      if (sec <= 0) {
        clearInterval(timerRef.current);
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
      // API may return array or object
      const list = Array.isArray(res) ? res : res.answers || [];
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
  const { text, media = {}, answers = [] } = question;

  return (
    <Container className="mt-4">
      <Card>
        <Card.Header>Time Remaining: {remaining}s</Card.Header>
        <Card.Body>
          <Card.Text><strong>{text}</strong></Card.Text>

          {/* media */}
          {media.video ? (
            <video src={media.video} controls style={{ maxWidth: '100%' }} />
          ) : media.image ? (
            <img src={media.image} alt="" style={{ maxWidth: '100%' }} />
          ) : null}

          {/* options */}
          <ListGroup className="mt-3">
            {expired && <Alert variant="warning">Time&apos;s up!</Alert>}
            {answers.map((ans, i) => (
              <ListGroup.Item
                key={i}
                action={!expired}
                disabled={expired}
                active={selected.includes(ans.text)}
                onClick={() => handleClick(ans.text)}
              >
                {ans.text}
              </ListGroup.Item>
            ))}
          </ListGroup>

          {/* correct answers display */}
          {correctAnswers && (
            <Alert variant="info" className="mt-3">
              Correct answer{correctAnswers.length > 1 ? 's' : ''}:
              {' '}
              {correctAnswers.map((c, idx) => (
                <Badge bg="secondary" className="me-1" key={idx}>{c}</Badge>
              ))}
            </Alert>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
