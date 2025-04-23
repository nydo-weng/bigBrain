import { useState } from "react";
import Form from "react-bootstrap/Form";
import FormModal from "../../components/FormModal";

function AddQuestionModal({ show, onClose, onSubmit }) {
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("single"); // 默认 Single Choice

  const handleSubmit = () => {
    if (!questionText.trim()) {
      alert("Please enter the question text.");
      return;
    }
    // Construct new question, durations and correctAnswers using default
    const newQuestion = {
      id: Date.now(),
      text: questionText.trim(),
      type: questionType,
      duration: 10,
      points: 1,
      answers: [
        { text: "Correct", isCorrect: true },
        { text: "Incorrect", isCorrect: false },
      ],
      correctAnswers: ["Correct"],
    };
    onSubmit(newQuestion);
    setQuestionText("");
    setQuestionType("single");
  };

  return (
    <FormModal
      text2="Add"
      show={show}
      onClose={onClose}
      title="Add New Question"
      onSubmit={handleSubmit}
    >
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
        <Form.Group controlId="formQuestionType" className="mb-3">
          <Form.Label>Question Type</Form.Label>
          <Form.Select
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value)}
          >
            <option value="single">Single Choice</option>
            <option value="multiple">Multiple Choice</option>
            <option value="judgement">Judgement</option>
          </Form.Select>
        </Form.Group>
      </Form>
    </FormModal>
  );
}

export default AddQuestionModal;
