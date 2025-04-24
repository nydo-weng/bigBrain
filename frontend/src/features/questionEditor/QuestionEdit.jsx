import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import { updateGames } from "../../apis/AdminAPI";
import errorHandler from "../../utils/errorHandler";

import QuestionMetaForm from "./QuestionMetaForm";
import AnswerList from "./AnswerList";

function QuestionEdit() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentGame, question, games } = location.state || {};

  const [editedQuestion, setEditedQuestion] = useState({
    id: question.id,
    type: question.type || "single",
    text: question.text || "",
    duration: question.duration ? String(question.duration) : "30",
    points: question.points ? String(question.points) : "1",
    youtubeUrl: question.youtubeUrl || "",
    image: question.image || "",
    answers: question.answers
      ? question.answers.map((a) => ({ text: a.text, isCorrect: a.isCorrect }))
      : [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedQuestion((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedQuestion((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    let updatedAnswers = editedQuestion.answers;
    if (newType === "judgement") {
      updatedAnswers = [
        { text: updatedAnswers[0]?.text || "Correct", isCorrect: true },
        { text: updatedAnswers[1]?.text || "Incorrect", isCorrect: false },
      ];
    } else if (newType === "single") {
      updatedAnswers = updatedAnswers.map((ans, idx) => ({
        ...ans,
        isCorrect: idx === 0,
      }));
    }
    setEditedQuestion((prev) => ({
      ...prev,
      type: newType,
      answers: updatedAnswers,
    }));
  };

  const handleAnswerTextChange = (index, value) => {
    const updated = editedQuestion.answers.map((ans, idx) =>
      idx === index ? { ...ans, text: value } : ans
    );
    setEditedQuestion((prev) => ({ ...prev, answers: updated }));
  };

  const handleAnswerCorrectChange = (index) => {
    const updated = editedQuestion.answers.map((ans, idx) => {
      if (editedQuestion.type === "multiple") {
        return idx === index ? { ...ans, isCorrect: !ans.isCorrect } : ans;
      }
      return { ...ans, isCorrect: idx === index };
    });
    setEditedQuestion((prev) => ({ ...prev, answers: updated }));
  };

  const handleAddAnswer = () => {
    if (editedQuestion.answers.length < 6) {
      setEditedQuestion((prev) => ({
        ...prev,
        answers: [...prev.answers, { text: "", isCorrect: false }],
      }));
    } else {
      alert("Cannot add more than 6 answers.");
    }
  };

  const handleRemoveAnswer = (index) => {
    if (editedQuestion.type === "judgement") {
      alert("Judgement type must have exactly two answers.");
      return;
    }
    if (editedQuestion.answers.length > 2) {
      const updated = editedQuestion.answers.filter((_, idx) => idx !== index);
      setEditedQuestion((prev) => ({ ...prev, answers: updated }));
    } else {
      alert("At least 2 answers are required.");
    }
  };

  const handleSave = async () => {
    const parsedDuration = parseInt(editedQuestion.duration, 10);
    const parsedPoints = parseInt(editedQuestion.points, 10);
    if (!parsedDuration) return alert("Time limit must be > 0");
    if (!parsedPoints) return alert("Points must be > 0");

    const correctCount = editedQuestion.answers.filter(
      (a) => a.isCorrect
    ).length;
    if (editedQuestion.type === "multiple" && correctCount === 0)
      return alert("Multiple choice needs ≥1 correct");
    if (editedQuestion.type !== "multiple" && correctCount !== 1)
      return alert("Single/judgement needs exactly 1 correct");

    const finalQ = {
      ...editedQuestion,
      duration: parsedDuration,
      points: parsedPoints,
      correctAnswers: editedQuestion.answers
        .filter((a) => a.isCorrect)
        .map((a) => a.text),
    };

    const updatedQuestions = currentGame.questions.map((q) =>
      q.id === finalQ.id ? finalQ : q
    );
    const updatedGame = { ...currentGame, questions: updatedQuestions };

    try {
      const updatedGames = games.map((g) =>
        g.id === currentGame.id ? updatedGame : g
      );
      await updateGames(updatedGames);
      alert("Question updated successfully.");
      navigate(`/game/${currentGame.id}`, {
        state: { games: updatedGames, game: updatedGame },
      });
    } catch (err) {
      errorHandler(err, "Failed to update question.");
    }
  };

  const handleCancel = () => {
    navigate(`/game/${currentGame.id}`, {
      state: { games, game: currentGame },
    });
  };

  return (
    <div className="container mt-4">
      <h1>Edit Question</h1>
      <Form className="mb-4">
        <QuestionMetaForm
          question={editedQuestion}
          onMetaChange={handleChange}
          onTypeChange={handleTypeChange}
          onFileChange={handleFileChange}
        />
        <AnswerList
          answers={editedQuestion.answers}
          type={editedQuestion.type}
          onTextChange={handleAnswerTextChange}
          onCorrectChange={handleAnswerCorrectChange}
          onAdd={handleAddAnswer}
          onRemove={handleRemoveAnswer}
        />
        <div className="d-flex gap-2">
          <Button variant="primary" onClick={handleSave}>
            Save Question
          </Button>
          <Button variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
        </div>
      </Form>
    </div>
  );
}

export default QuestionEdit;
