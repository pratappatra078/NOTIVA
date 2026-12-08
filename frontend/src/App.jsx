import { Routes, Route } from "react-router-dom";

import PublicRoute from "./components/common/PublicRoute.jsx";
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
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* Public Route */}
      <Route element={<PublicRoute/>}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected Routes with Persistent Sidebar Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/notes/new" element={<NoteEditorPage />} />
          <Route path="/trash" element={<TrashPage />} />
          <Route path="/pinned" element={<PinnedPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/notes/:id" element={<NoteDetailsPage />} />
          <Route path="/notes/:id/edit" element={<EditNotePage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
