import { Route, Routes, Navigate } from "react-router-dom";

import useAuth from "../features/auth/useAuth";
import Register from "../features/auth/Register";
import Login from "../features/auth/Login";
import Dashboard from "../features/dashboard/Dashboard";
import NavbarComponent from "../components/NavbarComponent";
import RedirectIfAuthed from "../components/RedirectIfAuthed";
import RequireAuthed from "../components/RequireAuthed";
import GameEdit from "../features/gameEditor/GameEdit";
import QustionEdit from "../features/questionEditor/QuestionEdit";

function Pages() {
  // use custome hook to manage token
  const { token, login, logout, register } = useAuth();

  return (
    <>
      {/* add navbar to all page */}
      <NavbarComponent token={token} logout={logout} />
      <Routes>
        {/* replace is used to clear the duplicate history */}
        <Route
          path="/"
          element={
            token ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/register"
          element={
            <RedirectIfAuthed token={token}>
              <Register register={register} />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/login"
          element={
            <RedirectIfAuthed token={token}>
              <Login login={login} />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuthed token={token}>
              <Dashboard />
            </RequireAuthed>
          }
        />
        <Route
          path="/game/:gameId"
          element={
            <RequireAuthed token={token}>
              <GameEdit />
            </RequireAuthed>
          }
        />
        <Route
          path="/game/:gameId/question/:questionId"
          element={
            <RequireAuthed token={token}>
              <QustionEdit />
            </RequireAuthed>
          }
        />
      </Routes>
    </>
  );
}

export default Pages;
