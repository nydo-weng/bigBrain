import Form from "react-bootstrap/Form";

function QuestionMetaForm({
  question,
  onMetaChange,
  onTypeChange,
  onFileChange,
}) {
  return (
    <>
      <Form.Group controlId="formQuestionType" className="mb-3">
        <Form.Label>Question Type</Form.Label>
        <Form.Select name="type" value={question.type} onChange={onTypeChange}>
          <option value="single">Single Choice</option>
          <option value="multiple">Multiple Choice</option>
          <option value="judgement">Judgement</option>
        </Form.Select>
      </Form.Group>

      <Form.Group controlId="formQuestionText" className="mb-3">
        <Form.Label>Question Text</Form.Label>
        <Form.Control
          type="text"
          name="text"
          value={question.text}
          onChange={onMetaChange}
          placeholder="Enter question text"
        />
      </Form.Group>

      <Form.Group controlId="formDuration" className="mb-3">
        <Form.Label>Time Limit (seconds)</Form.Label>
        <Form.Control
          type="number"
          name="duration"
          value={question.duration}
          onChange={onMetaChange}
        />
      </Form.Group>

      <Form.Group controlId="formPoints" className="mb-3">
        <Form.Label>Points</Form.Label>
        <Form.Control
          type="number"
          name="points"
          value={question.points}
          onChange={onMetaChange}
        />
      </Form.Group>

      <Form.Group controlId="formYoutubeUrl" className="mb-3">
        <Form.Label>YouTube URL (optional)</Form.Label>
        <Form.Control
          type="text"
          name="youtubeUrl"
          value={question.youtubeUrl}
          onChange={onMetaChange}
          placeholder="Enter YouTube URL"
        />
      </Form.Group>

      <Form.Group controlId="formImageUpload" className="mb-3">
        <Form.Label>Or Upload Image (optional)</Form.Label>
        <Form.Control type="file" accept="image/*" onChange={onFileChange} />
      </Form.Group>
    </>
  );
}

export default QuestionMetaForm;
