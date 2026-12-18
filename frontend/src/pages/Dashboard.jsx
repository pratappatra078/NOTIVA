import { useCallback, useEffect, useState } from "react";
import {
    createNote,
    deleteNote,
    fetchNotes,
    fetchNoteStats,
    updateNote,
} from "../api";
import Navbar from "../components/Navbar";
import NoteModal from "../components/NoteModal";
import { useAuth } from "../context/contexts";

export default function Dashboard() {
    const { user } = useAuth();

    const [notes, setNotes] = useState([]);
    const [stats, setStats] = useState({ active: 0, favourites: 0, archived: 0, tags: [] });
    const [view, setView] = useState("all"); // all | favourites | archived
    const [selectedTag, setSelectedTag] = useState("");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [notesRes, statsRes] = await Promise.all([
                fetchNotes({
                    view,
                    tag: selectedTag || undefined,
                    search: search.trim() || undefined,
                }),
                fetchNoteStats(),
            ]);
            setNotes(notesRes.notes);
            setStats(statsRes);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load notes.");
        } finally {
            setLoading(false);
        }
    }, [view, selectedTag, search]);

    useEffect(() => {
        const timer = setTimeout(loadData, search ? 250 : 0);
        return () => clearTimeout(timer);
    }, [loadData, search]);

    const handleSaveNote = async (values) => {
        setSaving(true);
        try {
            if (editingNote) {
                await updateNote(editingNote.id, values);
            } else {
                await createNote(values);
            }
            setModalOpen(false);
            setEditingNote(null);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save note.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleFavourite = async (note) => {
        await updateNote(note.id, { isFavourite: !note.isFavourite });
        await loadData();
    };

    const handleToggleArchive = async (note) => {
        await updateNote(note.id, { isArchived: !note.isArchived });
        await loadData();
    };

    const handleDelete = async (note) => {
        if (!window.confirm(`Delete "${note.title}"?`)) return;
        await deleteNote(note.id);
        await loadData();
    };

    const sidebarTabs = [
        { key: "all", label: "All Notes", count: stats.active },
        { key: "favourites", label: "Favourites", count: stats.favourites },
        { key: "archived", label: "Archived", count: stats.archived },
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Navbar />

            <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
                {/* Sidebar */}
                <aside className="space-y-6">
                    <div className="flex gap-2 overflow-x-auto lg:flex-col">
                        {sidebarTabs.map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                    setView(item.key);
                                    setSelectedTag("");
                                }}
                                className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    view === item.key && !selectedTag
                                        ? "bg-indigo-600 text-white"
                                        : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                }`}
                            >
                                <span>{item.label}</span>
                                <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs dark:bg-white/10">
                                    {item.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {stats.tags.length > 0 && (
                        <div>
                            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Tags
                            </h2>
                            <div className="flex flex-wrap gap-1.5">
                                {stats.tags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() =>
                                            setSelectedTag((prev) => (prev === tag ? "" : tag))
                                        }
                                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                                            selectedTag === tag
                                                ? "bg-indigo-600 text-white"
                                                : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                        }`}
                                    >
                                        #{tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>

                {/* Notes area */}
                <section>
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">
                                {selectedTag
                                    ? `#${selectedTag}`
                                    : sidebarTabs.find((t) => t.key === view)?.label}
                            </h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Signed in as {user?.name} ({user?.email})
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setEditingNote(null);
                                setModalOpen(true);
                            }}
                            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                        >
                            + New Note
                        </button>
                    </div>

                    <div className="mb-6">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search your notes by title, content, or tag..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900"
                        />
                    </div>

                    {error && (
                        <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                            Loading notes from SQL…
                        </div>
                    ) : notes.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-2 text-3xl">📝</div>
                            <h2 className="text-lg font-semibold">No notes found</h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {search
                                    ? "Try clearing your search filter."
                                    : "Create your first note to store it in the SQL database."}
                            </p>
                            {!search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingNote(null);
                                        setModalOpen(true);
                                    }}
                                    className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Create Note
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {notes.map((note) => (
                                <article
                                    key={note.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-400/60 dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold leading-snug">
                                                {note.title}
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() => handleToggleFavourite(note)}
                                                title={
                                                    note.isFavourite
                                                        ? "Remove favourite"
                                                        : "Add to favourites"
                                                }
                                                className={`text-lg leading-none ${
                                                    note.isFavourite
                                                        ? "text-amber-400"
                                                        : "text-slate-300 hover:text-amber-400 dark:text-slate-600"
                                                }`}
                                            >
                                                ★
                                            </button>
                                        </div>

                                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 line-clamp-4 dark:text-slate-400">
                                            {note.content || "No content."}
                                        </p>

                                        {note.tags.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                {note.tags.map((tag) => (
                                                    <button
                                                        key={tag}
                                                        type="button"
                                                        onClick={() => setSelectedTag(tag)}
                                                        className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-300"
                                                    >
                                                        #{tag}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
                                        <span>
                                            {new Date(
                                                String(note.updatedAt).replace(" ", "T") +
                                                    (String(note.updatedAt).endsWith("Z")
                                                        ? ""
                                                        : "Z")
                                            ).toLocaleDateString()}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingNote(note);
                                                    setModalOpen(true);
                                                }}
                                                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleToggleArchive(note)}
                                                className="hover:underline"
                                            >
                                                {note.isArchived ? "Restore" : "Archive"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(note)}
                                                className="text-rose-500 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {modalOpen && (
                <NoteModal
                    note={editingNote}
                    saving={saving}
                    onClose={() => {
                        if (!saving) {
                            setModalOpen(false);
                            setEditingNote(null);
                        }
                    }}
                    onSave={handleSaveNote}
                />
            )}
        </div>
    );
}
