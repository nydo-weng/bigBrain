import ListGroup from "react-bootstrap/ListGroup";
import Button from "react-bootstrap/Button";

function QuestionList({ questions, onEdit, onDelete }) {
  if (!questions || questions.length === 0) {
    return <p>No questions added yet.</p>;
  }

  return (
    <ListGroup>
      {questions.map((question, index) => (
        <ListGroup.Item
          key={question.id ? question.id : index}
          className="d-flex justify-content-between align-items-center"
        >
          <div>
            <strong>Question {index + 1}:</strong> {question.text}
          </div>
          <div>
            <Button
              variant="outline-secondary"
              className="me-2"
              onClick={() => onEdit(question)}
            >
              Edit
            </Button>
            <Button
              variant="outline-danger"
              onClick={() => onDelete(question.id)}
            >
              Delete
            </Button>
          </div>
        </ListGroup.Item>
      ))}
    </ListGroup>
  );
}

export default QuestionList;
