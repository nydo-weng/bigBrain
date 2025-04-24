import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";

function GameMetaForm({ game, onMetaChange, onSave, onCancel }) {
  // Handle local file selection and convert to Base64 string
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Update the converted value into the thumbnail field
        onMetaChange({
          target: { name: "thumbnail", value: reader.result },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Form className="mb-2">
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
      <Form.Group controlId="formThumbnailURL" className="mb-3">
        <Form.Label>Thumbnail URL</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter thumbnail URL"
          name="thumbnail"
          value={game.thumbnail}
          onChange={onMetaChange}
        />
      </Form.Group>
      <Form.Group controlId="formThumbnailFile" className="mb-3">
        <Form.Label>Or Select Local Image</Form.Label>
        <Form.Control
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />
      </Form.Group>
      <div className="d-flex gap-2">
        <Button
          variant="primary"
          style={{ width: "150px" }}
          onClick={onSave}
          name="game-edit-submit"
        >
          Save Changes
        </Button>
        <Button
          variant="secondary"
          style={{ width: "150px" }}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </Form>
  );
}

export default GameMetaForm;
