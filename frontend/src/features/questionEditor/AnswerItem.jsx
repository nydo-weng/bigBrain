import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";

function AnswerItem({
  answer,
  index,
  type,
  onTextChange,
  onCorrectChange,
  onRemove,
}) {
  return (
    <div key={index} className="d-flex align-items-center mb-2">
      <Form.Control
        type="text"
        value={answer.text}
        onChange={(e) => onTextChange(index, e.target.value)}
        placeholder={`Answer ${index + 1}`}
        className="me-2"
      />

      {type === "multiple" ? (
        <Form.Check
          type="checkbox"
          checked={answer.isCorrect}
          onChange={() => onCorrectChange(index)}
          label="Correct"
          className="me-2"
        />
      ) : (
        <Form.Check
          type="radio"
          name="correctAnswer"
          checked={answer.isCorrect}
          onChange={() => onCorrectChange(index)}
          label="Correct"
          className="me-2"
        />
      )}

      {type !== "judgement" && (
        <Button variant="danger" onClick={() => onRemove(index)}>
          Remove
        </Button>
      )}
    </div>
  );
}

export default AnswerItem;
