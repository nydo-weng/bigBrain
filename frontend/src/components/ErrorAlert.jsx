import Alert from "react-bootstrap/Alert";
import { useEffect, useRef } from "react";

function ErrorAlert({
  errorMessage,
  showError,
  setShowError,
  errorHeader = "Error:",
  autoDismissTime = 3000,
}) {
  const alertRef = useRef(null);

  useEffect(() => {
    let timer;
    if (showError) {
      timer = setTimeout(() => {
        setShowError(false);
      }, autoDismissTime);
    }

    // if the click is outside alert, set showError back to false, hide alert
    const handleClickOutside = (e) => {
      if (alertRef.current && !alertRef.current.contains(e.target)) {
        setShowError(false);
      }
    };

    // if alert is showing, add listener for mousedown
    if (showError) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    // clean function
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showError, autoDismissTime, setShowError]);

  if (errorMessage && showError) {
    return (
      <Alert
        ref={alertRef} // use for click outside detect
        variant="danger"
        onClose={() => setShowError(false)}
        dismissible
        style={{
          position: "fixed",
          top: "15vh",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
        }}
        data-testid="error-alert"
      >
        <Alert.Heading>{errorHeader}</Alert.Heading>
        <p>{errorMessage}</p>

        <button
          aria-label="Close"
          className="btn-close"
          data-testid="error-alert-close"
          onClick={() => setShowError(false)}
        />
      </Alert>
    );
  }

  return null;
}

export default ErrorAlert;
