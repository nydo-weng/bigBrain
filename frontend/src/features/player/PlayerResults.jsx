import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Spinner, Alert, Table, Button } from "react-bootstrap";
import { fetchResults } from "../../apis/PlayerAPI";
import errorHandler from "../../utils/errorHandler";

export default function PlayerResults() {
  const {  player_id } = useParams();
  const navigate = useNavigate();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResults() {
      try {
        const res = await fetchResults(player_id);
        console.log("Fetched final results:", res);
        // API returns an array of objects
        setResults(res.results ?? res);
      } catch (err) {
        errorHandler(err, "Failed to load final results");
        setError("Unable to load results. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    loadResults();
  }, [player_id]);

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
        <Button variant="secondary" onClick={() => navigate(-1)}>Back</Button>
      </Container>
    );
  }

  // Compute total correct
  const totalCorrect = results.filter(r => r.correct).length;

  return (
    <Container className="mt-4">
      <h1 className="mb-4">Your Results</h1>
      <p><strong>{totalCorrect} / {results.length}</strong> Correct</p>
      <Table bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Your Answer(s)</th>
            <th>Correct</th>
            <th>Time Taken (s)</th>
          </tr>
        </thead>
        <tbody>
          {results.map((item, index) => {
            const start = new Date(item.questionStartedAt).getTime();
            const answered = new Date(item.answeredAt).getTime();
            const timeTaken = ((answered - start) / 1000).toFixed(1);
            return (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{(item.answers || []).join(", ")}</td>
                <td>{item.correct ? '✅' : '❌'}</td>
                <td>{timeTaken}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <div className="d-flex justify-content-between">
        <Button variant="success" onClick={() => navigate("/dashboard")}>Dashboard</Button>
      </div>
    </Container>
  );
}
