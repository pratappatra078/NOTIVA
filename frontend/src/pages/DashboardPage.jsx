import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Pin, Folder, X } from "lucide-react";
import api from "../services/api.js";
import NoteCard from "../components/common/NoteCard";

function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeFolder = searchParams.get("folder") || "";

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterTag, setFilterTag] = useState("All");
  const [showPinned, setShowPinned] = useState(false);

  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState("");

  // Search notes
  const filteredNotes = notes.filter((note) => {
    const matchesSearch = `${note.title} ${note.content} ${note.tag || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesTag =
      filterTag === "All" || note.tag === filterTag;
    const matchesPinned = !showPinned || note.pinned || note.isPinned;

    let matchesFolder = true;
    if (activeFolder) {
      const folderLower = activeFolder.toLowerCase();
      if (folderLower === "favorites") {
        matchesFolder =
          Boolean(note.pinned || note.isPinned) ||
          note.tag?.toLowerCase() === "favorites" ||
          Boolean(note.tags?.some((t) => t.toLowerCase() === "favorites"));
      } else {
        matchesFolder =
          note.tag?.toLowerCase() === folderLower ||
          Boolean(note.tags?.some((t) => t.toLowerCase() === folderLower));
      }
    }

    return matchesSearch && matchesTag && matchesPinned && matchesFolder;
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
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-zinc-600 dark:text-zinc-400">
        Loading your notes...
      </div>
    );
  }

  if (notesError) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-red-600 dark:text-red-400">
        {notesError}
      </div>
    );
  }

  return (
    <main className="min-w-0 p-6 md:p-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Workspace</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Organize your thoughts in one place.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-transparent">
          <Search size={18} className="text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400 sm:w-48 dark:placeholder:text-zinc-600"
          />
        </div>
      </header>

        {/* Notes Section */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold">
                {activeFolder ? activeFolder : "All Notes"}
              </h2>
              {activeFolder && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300"
                >
                  <Folder size={12} />
                  Folder active
                  <X size={12} />
                </button>
              )}
            </div>

            <span className="text-sm text-zinc-500">
              {filteredNotes.length} notes
            </span>
          </div>

          <button
            onClick={() => setShowPinned(!showPinned)}
            className={`mr-3 mt-5 rounded-lg border px-4 py-2 text-sm ${
              showPinned
                ? "border-violet-500 bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            <Pin size={15} className="mr-2 inline" />
            {showPinned ? "Showing Pinned" : "Pinned Only"}
          </button>

          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="mr-3 mt-5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-[#111114] dark:text-zinc-300"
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
            className="mt-5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-[#111114] dark:text-zinc-300"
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
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 text-center dark:border-zinc-800">
                <Search size={35} className="text-zinc-400 dark:text-zinc-600" />

                <h3 className="mt-5 text-lg font-semibold">
                  No notes found
                </h3>

                <p className="mt-2 text-sm text-zinc-500">
                  {activeFolder
                    ? `No notes in "${activeFolder}" yet.`
                    : "Try searching with a different keyword."}
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setFilterTag("All");
                    setShowPinned(false);
                    if (activeFolder) setSearchParams({});
                  }}
                  className="mt-5 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500"
                >
                  {activeFolder ? "View All Notes" : "Clear Search"}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
  );
}

export default DashboardPage;
