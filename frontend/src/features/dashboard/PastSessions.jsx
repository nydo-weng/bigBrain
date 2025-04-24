import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchGames, fetchSessionResults } from "../../apis/AdminAPI";
import { Container, ListGroup, Button, Spinner } from "react-bootstrap";
import errorHandler from "../../utils/errorHandler";
import SearchBar from "../../components/SearchBar";

export default function PastSessions() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const games = await fetchGames();
        const game = games.find((g) => g.id === Number(gameId));
        console.log("game:", game);
        setSessions(game?.oldSessions || []);
      } catch (err) {
        errorHandler(err, "Unable to load history");
      }
    })();
  }, [gameId]);

  if (sessions === null) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />{" "}
      </Container>
    );
  }

  const filteredSessions = sessions.filter((sid) =>
    String(sid).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Container className="mt-4">
      <h2>Game {gameId} History</h2>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onClear={() => setSearchQuery("")}
        placeholder="Search by id..."
      />
      {filteredSessions.length === 0 && (
        <p>There are no historical session_id.</p>
      )}
      <ListGroup>
        {filteredSessions.map((sid) => (
          <ListGroup.Item
            key={sid}
            className="d-flex justify-content-between align-items-center"
          >
            <span>Session ID: {sid}</span>
            <div>
              <Button
                size="sm"
                onClick={() => navigate(`/session/${sid}/results`)}
                className="me-2"
              >
                View details
              </Button>
              <Button
                size="sm"
                variant="outline-info"
                onClick={async () => {
                  try {
                    const r = await fetchSessionResults(sid);
                    console.log(r.results);
                    // can also preview the summary directly here
                  } catch (err) {
                    errorHandler(err, "Failed to get the result");
                  }
                }}
              >
                Preview data
              </Button>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
      <Button className="mt-2" variant="success" onClick={() => navigate(-1)}>
        Go Back
      </Button>
    </Container>
  );
}
