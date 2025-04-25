import { Modal, Button } from "react-bootstrap";

function FormModal({
  show,
  onClose,
  title,
  onSubmit,
  children,
  text1 = "Cancel",
  text2 = "Submit",
}) {
  return (
    <Modal show={show} onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{children}</Modal.Body>

      <Modal.Footer>
        <Button
          variant="primary"
          onClick={onSubmit}
          data-testid="modal-submit-button"
          name="modal-submit-button"
        >
          {text2}
        </Button>

        <Button
          variant="secondary"
          onClick={onClose}
          data-testid="modal-cancel-button"
        >
          {text1}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default FormModal;
