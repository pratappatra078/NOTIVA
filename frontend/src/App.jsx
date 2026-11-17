import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import NoteEditorPage from "./pages/NoteEditorPage";
import TrashPage from "./pages/TrashPage";
import PinnedPage from "./pages/PinnedPage";
import SettingsPage from "./pages/SettingsPage";
import NoteDetailsPage from "./pages/NoteDetailsPage";
import EditNotePage from "./pages/EditNotePage";

import { useEffect } from "react";
import testApiConnection from "./services/apiTest.js";

function App() {
  useEffect(() => {
  testApiConnection();
}, []);
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/notes/new" element={<NoteEditorPage />} />
      <Route path="/trash" element={<TrashPage />} />
      <Route path="/pinned" element={<PinnedPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/notes/:id" element={<NoteDetailsPage />} />
      <Route path="/notes/:id/edit" element={<EditNotePage />} />
    </Routes>
  );
}

export default App;
