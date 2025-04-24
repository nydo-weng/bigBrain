import { BrowserRouter as Router } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";

import Pages from "./routes/Pages.jsx";

function App() {
  return (
    <Router>
      <Pages />
    </Router>
  );
}
export default App;
