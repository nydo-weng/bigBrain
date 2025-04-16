import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";

function GameMetaForm({ game, onMetaChange, onSave, onCancel }) {
  return (
    <Form className="mb-4">
      <Form.Group controlId="formGameName" className="mb-3">
        <Form.Label>Game Name</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter game name"
          name="name"
          value={game.name}
          onChange={onMetaChange}
        />
      </Form.Group>
      <Form.Group controlId="formThumbnail" className="mb-3">
        <Form.Label>Thumbnail URL</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter thumbnail URL"
          name="thumbnail"
          value={game.thumbnail}
          onChange={onMetaChange}
        />
      </Form.Group>
      <div className="d-flex gap-2">
        <Button variant="primary" onClick={onSave}>
          Save Changes
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Form>
  );
}

export default GameMetaForm;
