import { Container } from "react-bootstrap";

const getJokeText = () => {
  return "joke text";
};

function LobbyRoom() {
  return (
    <Container
      className="d-flex justify-content-center align-items-start"
      style={{
        minHeight: "calc(100vh - 56px)", // navbar height is * + 40 + 8 = 56 px, minuse it to avoid scroll
        paddingTop: "5vh", // "Register" text has gap with navbar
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
        <h1 style={{ color: "#f0f0f0" }}>👏🏻Welcome Looby!👏🏻</h1>
        <hr />
        <h3 style={{ color: "#f0f0f0" }}>Game not started yet,</h3>
        <h3 style={{ color: "#f0f0f0" }}>
          Let&#39;s read some jokes about programming!🤣
        </h3>

        <div
          style={{
            width: "100%",
            marginTop: "30vh",
            padding: "20px",
            border: "2px solid #f0f0f0",
            backgroundColor: "rgba(169, 169, 169, 0.75)",
            color: "#fdfdfd",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <p>Here&#39;s a funny programming joke:</p>
          <p>{getJokeText()}</p>
        </div>
      </div>
    </Container>
  );
}

export default LobbyRoom;
