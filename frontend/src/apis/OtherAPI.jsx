import axios from "axios";

export const fetchProgrammingJoke = async () => {
  const response = await axios.get(
    "https://v2.jokeapi.dev/joke/Programming?type=single"
  );
  return response.data.joke;
};
