import Button from "react-bootstrap/Button";
import AnswerItem from "./AnswerItem";

function AnswerList({
  answers,
  type,
  onTextChange,
  onCorrectChange,
  onAdd,
  onRemove,
}) {
  return (
    <>
      <h3>Answers</h3>
      {answers.map((ans, idx) => (
        <AnswerItem
          key={idx}
          index={idx}
          answer={ans}
          type={type}
          onTextChange={onTextChange}
          onCorrectChange={onCorrectChange}
          onRemove={onRemove}
        />
      ))}
      {type !== "judgement" && (
        <Button variant="success" className="mb-3" onClick={onAdd}>
          Add Answer
        </Button>
      )}
    </>
  );
}

export default AnswerList;
