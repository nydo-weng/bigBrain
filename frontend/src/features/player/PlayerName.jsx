import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Container, Form, Button, Alert, Spinner } from "react-bootstrap";
import { joinSession } from "../../apis/PlayerAPI";
import errorHandler from "../../utils/errorHandler";

export default function PlayerName() {
  const { session_id } = useParams();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your name");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await joinSession(session_id, trimmed);
      console.log(data)
      navigate(`/session/${session_id}/player/${data.playerId}`);
    } catch (err) {
      errorHandler(err, "Failed to join session");
      setError("Invalid session ID or unable to join session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4" style={{ maxWidth: "400px" }}>
      <h1 className="mb-4">Enter Your Name</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group controlId="formPlayerName" className="mb-3">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
        </Form.Group>
        <Button variant="primary" type="submit" disabled={loading} className="w-100">
          {loading ? <Spinner as="span" animation="border" size="sm" /> : "Join Game"}
        </Button>
      </Form>
    </Container>
  );
}