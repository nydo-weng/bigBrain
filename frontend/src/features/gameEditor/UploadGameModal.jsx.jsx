import { useState, useRef } from "react";

import FormModal from "../../components/FormModal";
import ErrorAlert from "../../components/ErrorAlert";
import validateJsonFile from "../../utils/validateJsonFile";

import Form from "react-bootstrap/Form";

function UploadGameModal({ show, onClose, onUpload }) {
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false);

  const handleSubmit = async () => {
    if (!file) {
      setErrorMessage("Please select a file to upload!");
      setShowError(true);
      return;
    }

    // check the file before upload
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".json")) {
      // validating json
      const jsonValid = await validateJsonFile(
        file,
        setErrorMessage,
        setShowError
      );

      if (!jsonValid) {
        return;
      } else {
        // structure OK, close the modal and update game
        onClose();
      }
    } else if (fileName.endsWith(".csv")) {
      validateCsvFile(file);
    } else {
      // should not reach here since only .csv and .json are accept by Form.Control
      setErrorMessage("Invalid file type. Only .csv or .json allowed.");
      setShowError(true);
      return;
    }
    // reache here if the file is .json or .csv and sturcture valid
    onUpload(file);

    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateCsvFile = (file) => {
    console.log("check csv");
    console.log(file);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  return (
    <FormModal
      text2="Upload"
      show={show}
      onClose={onClose}
      title="Upload your game"
      onSubmit={handleSubmit}
    >
      <Form>
        <Form.Group controlId="formUploadFile" className="mb-3">
          <Form.Label>Select .CSV or .JSON file (.CSV not supported yet)</Form.Label>
          <Form.Control
            type="file"
            accept=".csv,.json"
            onChange={handleFileChange}
            ref={fileInputRef}
            name="file-upload-input"
          />
        </Form.Group>
      </Form>

      <ErrorAlert
        errorMessage={errorMessage}
        showError={showError}
        setShowError={setShowError}
        errorHeader="Upload Failed"
      />
    </FormModal>
  );
}

export default UploadGameModal;
