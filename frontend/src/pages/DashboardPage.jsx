import { useNavigate } from "react-router-dom";
import { useState,useEffect } from "react";
import { NotebookPen,LayoutDashboard,Trash2,Settings,Plus,Search,Pin,Menu,X,LogOut } from "lucide-react";
import api from "../services/api.js";
import NoteCard from "../components/common/NoteCard";
import { useAuth } from "../context/AuthContex.jsx";  


function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterTag, setFilterTag] = useState("All");
  const [showPinned, setShowPinned] = useState(false);

  const { user, loading, logout } = useAuth();

  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState("");


  const navigate = useNavigate();

  // Search notes
    const filteredNotes = notes.filter((note) => {
    const matchesSearch = `${note.title} ${note.content} ${note.tag}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesTag =
      filterTag === "All" || note.tag === filterTag;
    const matchesPinned = !showPinned || note.pinned;

    return matchesSearch && matchesTag && matchesPinned;
  });

  // Sort notes
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return a.id - b.id;
      case "az":
        return a.title.localeCompare(b.title);
      case "za":
          return b.title.localeCompare(a.title);
        default:
          return b.id - a.id;
      }
    });

  const handleLogout = async () => {
    const success = await logout();

    if (success) {
      navigate("/login", { replace: true });
    }
  };

    useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await api.get("/notes");

        const notesData =
          response.data.data?.notes ??
          response.data.notes ??
          [];

        setNotes(notesData);
      } catch (error) {
        setNotesError(
          error.response?.data?.message || "Failed to load notes."
        );
      } finally {
        setNotesLoading(false);
      }
    };

    fetchNotes();
  }, []);

    if (notesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white">
        Loading your notes...
      </div>
    );
  }

  if (notesError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-red-400">
        {notesError}
      </div>
    );
  }
  return (
    <div className="flex min-h-screen bg-[#09090b] text-white">

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-800 bg-[#111114] p-6 transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <NotebookPen className="text-violet-500" size={25} />
            <span className="text-xl font-bold">
              NOTIVA<span className="text-violet-500">.</span>
            </span>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
          >
            <X />
          </button>
        </div>
        <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-sm font-semibold text-white">
            {user?.name || "User"}
          </p>

          <p className="mt-1 truncate text-xs text-zinc-500">
            {user?.email || "No email available"}
          </p>
        </div>

        <button
          onClick={() => navigate("/notes/new")}
          className="mt-10 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-3 font-semibold hover:bg-violet-500"
        >
          <Plus size={18} /> New Note
        </button>

        {/* all notes button  */}
        <nav className="mt-10 space-y-3">

            {/* all notes */}
          <button 
          className="flex w-full items-center gap-3 rounded-lg bg-violet-500/10 px-4 py-3 text-violet-400">
            <LayoutDashboard size={19} /> All Notes
          </button>

          {/* Pinned notes */}
          <button
            onClick={() => navigate("/pinned")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800"
          >
            <Pin size={19} /> Pinned
          </button>

        {/* trash notes */}
          <button
            onClick={() => navigate("/trash")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800"
          >
            <Trash2 size={19} /> Trash
          </button>

        </nav>

        <div className="absolute bottom-6 left-6 right-6 space-y-2">

          {/* Settings */}
          <button
            onClick={() => navigate("/settings")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800"
          >
            <Settings size={19} />
            Settings
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Logout
          </button>

        
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
            >
              <Menu />
            </button>

            <div>
              <h1 className="text-2xl font-bold">My Workspace</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Organize your thoughts in one place.
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2 sm:flex">
            <Search size={18} className="text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-40 bg-transparent text-sm outline-none"
            />
          </div>
        </header>

        {/* Notes Section */}
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">All Notes</h2>

            <span className="text-sm text-zinc-500">
              {filteredNotes.length} notes
            </span>
          </div>

          <button
            onClick={() => setShowPinned(!showPinned)}
            className={`mt-5 rounded-lg border px-4 py-2 text-sm ${
              showPinned
                ? "border-violet-500 bg-violet-500/10 text-violet-400"
                : "border-zinc-700 text-zinc-400"
            }`}
          >
            <Pin size={15} className="mr-2 inline" />
            {showPinned ? "Showing Pinned" : "Pinned Only"}
          </button>

          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="mr-3 mt-5 rounded-lg border border-zinc-700 bg-[#111114] px-3 py-2 text-sm text-zinc-300"
          >
            <option value="All">All Categories</option>
            <option value="Personal">Personal</option>
            <option value="Work">Work</option>
            <option value="Learning">Learning</option>
            <option value="Projects">Projects</option>
          </select>

          {/* Sorting */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="mt-5 rounded-lg border border-zinc-700 bg-[#111114] px-3 py-2 text-sm text-zinc-300"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="az">Title: A–Z</option>
            <option value="za">Title: Z–A</option>
          </select>

          {/* Workspace */}
          <div className="mt-8">
            {sortedNotes.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {sortedNotes.map((note) => (
                  <NoteCard key={note.id} {...note} />
                ))}
              </div>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 text-center">
                <Search size={35} className="text-zinc-600" />

                <h3 className="mt-5 text-lg font-semibold">
                  No notes found
                </h3>

                <p className="mt-2 text-sm text-zinc-500">
                  Try searching with a different keyword.
                </p>

                <button
                  onClick={() => setSearch("")}
                  className="mt-5 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold hover:bg-violet-500"
                >
                  Clear Search
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
