import {useState } from "react";
import Form from "react-bootstrap/Form";
import FormModal from "../../components/FormModal";

function AddQuestionModal({ show, onClose, onSubmit }) {
  const [questionText, setQuestionText] = useState("");
  const [duration, setDuration] = useState("");
  const [correctAnswers, setCorrectAnswers] = useState("");

  const handleSubmit = () => {
    const parsedDuration = parseInt(duration, 10);
    const answers = correctAnswers
      .split(",")
      .map((a) => a.trim())
      .filter((a) => a.length > 0);
    if (!questionText || isNaN(parsedDuration) || answers.length === 0) {
      alert("Please provide valid inputs for all fields.");
      return;
    }
    onSubmit({
      id: Date.now(),
      text: questionText,
      duration: parsedDuration,
      correctAnswers: answers,
    });
    // Reset the state of the input field after a successful submission
    setQuestionText("");
    setDuration("");
    setCorrectAnswers("");
  };

  return (
    <FormModal show={show} onClose={onClose} title="Add New Question" onSubmit={handleSubmit}>
      <Form>
        <Form.Group controlId="formQuestionText" className="mb-3">
          <Form.Label>Question Text</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter question text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
          />
        </Form.Group>
        <Form.Group controlId="formQuestionDuration" className="mb-3">
          <Form.Label>Duration (in seconds)</Form.Label>
          <Form.Control
            type="number"
            placeholder="Enter duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </Form.Group>
        <Form.Group controlId="formCorrectAnswers" className="mb-3">
          <Form.Label>Correct Answers (comma separated)</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter correct answers"
            value={correctAnswers}
            onChange={(e) => setCorrectAnswers(e.target.value)}
          />
        </Form.Group>
      </Form>
    </FormModal>
  );
}

export default AddQuestionModal;
