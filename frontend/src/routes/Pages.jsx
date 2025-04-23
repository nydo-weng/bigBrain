import { Route, Routes } from "react-router-dom";

import useAuth from "../features/auth/useAuth";
import Register from "../features/auth/Register";
import Login from "../features/auth/Login";
import Dashboard from "../features/dashboard/Dashboard";
import NavbarComponent from "../components/NavbarComponent";
import RedirectIfAuthed from "../components/RedirectIfAuthed";
import RequireAuthed from "../components/RequireAuthed";

import GameEdit from "../features/gameEditor/GameEdit";
import JoinSession from "../features/player/JoinSession";
import PlayerName from "../features/player/PlayerName";
import PlayGame from "../features/player/PlayGame";
import HostSession from "../features/dashboard/HostSession";
import QustionEdit from "../features/questionEditor/QuestionEdit";
// import PlayerResults from '../features/player/PlayerResults';
import PastSessions from "../features/dashboard/PastSessions";
import SessionResults from "../features/dashboard/SessionResults";


function Pages() {
  // use custome hook to manage token
  const { token, login, logout, register } = useAuth();

  return (
    <>
      {/* add navbar to all page */}
      <NavbarComponent token={token} logout={logout} />
      <Routes>
        {/* replace is used to clear the duplicate history */}
        <Route path="/" element={<JoinSession />} />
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


        {/* 一个页面, 只有一个框输入 sessionid, 输完之后跳转到 PlayerName */}
        <Route path="/join" element={<JoinSession />} />

        {/* 一个页面, 只有一个框输入 player name, 输完之后跳转到 PlayGame */}
        <Route path="/session/:session_id/player" element={<PlayerName />} />

        {/* 一个页面, 玩游戏的逻辑... */}
        <Route
          path="/session/:session_id/player/:player_id"
          element={<PlayGame />}
        />

        {/* 一个页面, 玩家游戏/查看结果... */}
        {/* <Route path="/session/:session_id/player/:player_id/results" element={<PlayerResults />} /> */}

        <Route
          path="/session/:session_id/results"
          element={
            <RequireAuthed token={token}>
              <SessionResults />
            </RequireAuthed>
          }
        />

        <Route
          path="/game/:gameId/sessions"
          element={
            <RequireAuthed token={token}>
              <PastSessions />
            </RequireAuthed>
          }
        />

        {/* 一个页面, 主持游戏/查看结果... */}
        <Route path="/session/:session_id" element={<HostSession />} />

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
