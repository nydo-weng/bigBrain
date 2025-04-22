import { useState, useEffect } from "react";

import { fetchProgrammingJoke } from "../../apis/OtherAPI";
import errorHandler from "../../utils/errorHandler";

import { Container, Spinner } from "react-bootstrap";

function LobbyRoom() {
  const [joke, setJoke] = useState("");

  const MAX_JOKE_LENGTH = 180;

  // Fetch new joke every 20 seconds
  const reading_time_second = 20;

  const getJoke = async () => {
    try {
      let jokeData = await fetchProgrammingJoke();
      while (jokeData.length > MAX_JOKE_LENGTH) {
        jokeData = await fetchProgrammingJoke();
      }
      setJoke(jokeData);
    } catch (err) {
      errorHandler(err);
    }
  };

  useEffect(() => {
    getJoke();

    const jokeInterval = setInterval(() => {
      getJoke();
    }, reading_time_second * 1000);

    return () => clearInterval(jokeInterval);
  }, []);

  return (
    <Container
      className="d-flex justify-content-center align-items-start"
      style={{
        minHeight: "calc(100vh - 56px)", // navbar height is * + 40 + 8 = 56 px, minuse it to avoid scroll
        paddingTop: "5vh", // "Register" text has gap with navbar
        overflow: "hidden",
      }}
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          objectFit: "cover",
          zIndex: -1,
        }}
      >
        <source src="/loading_background.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            color: "#f0f0f0",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
          }}
        >
          👏🏻Welcome to Lobby!👏🏻
        </h1>
        <hr />
        <h3
          style={{
            color: "#f0f0f0",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
          }}
        >
          Game not started yet......
        </h3>
        <h3
          style={{
            color: "#f0f0f0",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
          }}
        >
          Let&#39;s have some jokes about programming!🤣
        </h3>

        <div
          style={{
            width: "100%",
            marginTop: "50px",
            paddingTop: "20px",
            paddingRight: "20px",
            paddingBottom: "0px",
            paddingLeft: "20px",
            border: "2px solid #f0f0f0",
            backgroundColor: "rgba(169, 169, 169, 0.75)",
            color: "#fdfdfd",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontWeight: "bold",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
            }}
          >
            Here&#39;s a funny programming joke:
          </p>
          <div
            style={{
              border: "2px solid #f0f0f0",
              padding: "5px",
              borderRadius: "8px",
              backgroundColor: "rgba(169, 169, 169, 0.9)",
              color: "#fdfdfd",
            }}
          >
            <p
              style={{
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
                fontSize: "1.1rem",
              }}
            >
              {joke || "Loading joke..."}
            </p>
          </div>
          <p
            className="mt-2"
            style={{
              cursor: "pointer",
              textDecoration: "underline",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
              display: "inline-block",
            }}
            onClick={getJoke}
          >
            Change joke
          </p>
        </div>
        <Spinner className="mt-2" animation="border" variant="light" />
        <p
          style={{
            color: "#fdfdfd",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
          }}
        >
          Waiting for admin to start the game...
        </p>
      </div>
    </Container>
  );
}

export default LobbyRoom;
