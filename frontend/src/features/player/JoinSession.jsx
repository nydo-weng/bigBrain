import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Form, Button } from "react-bootstrap";

function JoinSession() {
  const [sessionId, setSessionId] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sessionId.trim()) return;
    navigate(`/session/${sessionId}/player`);
  };

  return (
    <Container className="mt-4" style={{ maxWidth: "400px" }}>
      <h1 className="mb-4">Join Session</h1>
      <Form onSubmit={handleSubmit}>
        <Form.Group controlId="formSessionId" className="mb-3">
          <Form.Label>Session ID</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter session ID"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          />
        </Form.Group>
        <Button
          variant="primary"
          type="submit"
          disabled={!sessionId.trim()}
          className="w-100"
        >
          Join
        </Button>
      </Form>
    </Container>
  );
}

export default JoinSession;
