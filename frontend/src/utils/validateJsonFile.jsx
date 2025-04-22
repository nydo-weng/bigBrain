import errorHandler from "./errorHandler";

const validateJsonFile = (file, setErrorMessage, setShowError) => {
  const reader = new FileReader();

  return new Promise((resolve) => {
    reader.onload = (e) => {
      const fileContent = e.target.result;

      try {
        const data = JSON.parse(fileContent);

        // basic structure
        if (
          !data.name ||
          typeof data.name !== "string" ||
          !data.name.trim() ||
          !data.thumbnail ||
          typeof data.thumbnail !== "string" ||
          !data.thumbnail.trim() ||
          !Array.isArray(data.questions)
        ) {
          setErrorMessage("Invalid game structure.");
          setShowError(true);
          resolve(false);
          return;
        }

        // check question structure
        for (const question of data.questions) {
          if (
            !question.type ||
            typeof question.type !== "string" ||
            !question.type.trim() || // Check that it's a non-empty string
            !["judgement", "multiple", "single"].includes(question.type) || // Ensure question type is valid
            !question.text ||
            typeof question.text !== "string" ||
            !question.text.trim() || // Check that it's a non-empty string
            typeof question.duration !== "number" ||
            question.duration < 0 || // Check that duration is not negative
            typeof question.points !== "number" ||
            question.points < 0 || // Check that points is not negative
            !Array.isArray(question.answers) ||
            question.answers.length === 0 || // Ensure that answers is an array and is not empty
            !Array.isArray(question.correctAnswers) ||
            question.correctAnswers.length === 0 // Ensure that correctAnswers is an array and is not empty
          ) {
            setErrorMessage("Invalid question structure.");
            setShowError(true);
            resolve(false);
            return;
          }
        }

        resolve(true); // return true if all validations pass
      } catch (err) {
        errorHandler(err);
        setErrorMessage(err);
        setShowError(true);
        resolve(false);
      }
    };

    reader.onerror = () => {
      setErrorMessage("Failed to read the file.");
      setShowError(true);
      resolve(false);
    };

    reader.readAsText(file);
  });
};

export default validateJsonFile;
