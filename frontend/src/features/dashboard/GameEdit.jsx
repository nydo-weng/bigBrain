import { useLocation } from "react-router-dom";

function GameEdit() {
  const location = useLocation();
  const { games, game } = location.state || {};

  // using url direct to an game not exist
  if (!game) {
    return <h1>404 game not founded.</h1>;
  }

  const currentGame = games?.find((g) => g.id === game.id);
  console.log(currentGame);

  const questions = currentGame.questions;
  console.log(questions)

  return (
    <>
      <h1>editing |{currentGame.name}| </h1>
    </>
  );
}

export default GameEdit;
