import { useCallback, useEffect, useMemo, useState } from "react";

import AppLayout from "../components/AppLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import NoteCard from "../components/NoteCard";
import NoteEditor from "../components/NoteEditor";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Spinner from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
    createNote,
    deleteNote,
    fetchNotes,
    fetchNoteStats,
    updateNote,
} from "../services/note.api";

const VIEWS = {
    ALL: "all",
    FAVOURITES: "favourites",
    ARCHIVED: "archived",
};

const TAG_PREFIX = "tag:";

const EMPTY_STATS = { total: 0, active: 0, favourites: 0, archived: 0, tags: [] };

export default function Dashboard() {
    const { user } = useAuth();
    const { showToast } = useToast();

    const [notes, setNotes] = useState([]);
    const [stats, setStats] = useState(EMPTY_STATS);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const [view, setView] = useState(VIEWS.ALL);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [editorOpen, setEditorOpen] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [saving, setSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Debounce the search box so we do not fire a request on every keystroke.
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 300);

        return () => clearTimeout(timer);
    }, [search]);

    const requestParams = useMemo(() => {
        const params = {};

        if (debouncedSearch.trim()) {
            params.search = debouncedSearch.trim();
        }

        if (view === VIEWS.FAVOURITES) {
            params.favourite = true;
        } else if (view === VIEWS.ARCHIVED) {
            params.archived = true;
        } else if (view.startsWith(TAG_PREFIX)) {
            params.tag = view.slice(TAG_PREFIX.length);
            params.archived = false;
        } else {
            params.archived = false;
        }

        return params;
    }, [view, debouncedSearch]);

    const applyNotes = useCallback((data) => {
        setNotes(data.notes);
        setError("");
        setStatus("ready");
    }, []);

    const applyLoadError = useCallback((err) => {
        setError(
            err.response?.data?.message || "We could not load your notes. Please try again."
        );
        setStatus("error");
    }, []);

    // Initial load + reload whenever the filters change.
    useEffect(() => {
        let cancelled = false;

        fetchNotes(requestParams)
            .then(({ data }) => {
                if (!cancelled) applyNotes(data);
            })
            .catch((err) => {
                if (!cancelled) applyLoadError(err);
            });

        return () => {
            cancelled = true;
        };
    }, [requestParams, applyNotes, applyLoadError]);

    // Dashboard statistics are decorative — a failure must not break the page.
    useEffect(() => {
        let cancelled = false;

        fetchNoteStats()
            .then(({ data }) => {
                if (!cancelled) setStats(data);
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, []);

    const refresh = useCallback(async () => {
        setRefreshing(true);

        try {
            const [notesResponse, statsResponse] = await Promise.all([
                fetchNotes(requestParams),
                fetchNoteStats(),
            ]);

            setNotes(notesResponse.data.notes);
            setStats(statsResponse.data);
            setError("");
            setStatus("ready");
        } catch (err) {
            applyLoadError(err);
        } finally {
            setRefreshing(false);
        }
    }, [requestParams, applyLoadError]);

    const activeTag = view.startsWith(TAG_PREFIX) ? view.slice(TAG_PREFIX.length) : null;

    const handleCreate = () => {
        setEditingNote(null);
        setEditorOpen(true);
    };

    const handleEdit = (note) => {
        setEditingNote(note);
        setEditorOpen(true);
    };

    const handleSave = async (values) => {
        setSaving(true);

        try {
            if (editingNote) {
                await updateNote(editingNote._id, values);
                showToast("Note updated.");
            } else {
                await createNote(values);
                showToast("Note created.");
            }

            setEditorOpen(false);
            setEditingNote(null);

            await refresh();
        } catch (err) {
            showToast(err.response?.data?.message || "Something went wrong. Please try again.", {
                type: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleToggleFavourite = async (note) => {
        const nextValue = !note.isFavourite;

        setNotes((current) =>
            current.map((item) =>
                item._id === note._id ? { ...item, isFavourite: nextValue } : item
            )
        );

        try {
            await updateNote(note._id, { isFavourite: nextValue });
            showToast(nextValue ? "Added to favourites." : "Removed from favourites.");
            fetchNoteStats().then(({ data }) => setStats(data)).catch(() => {});
        } catch (err) {
            setNotes((current) =>
                current.map((item) =>
                    item._id === note._id ? { ...item, isFavourite: note.isFavourite } : item
                )
            );

            showToast(err.response?.data?.message || "Could not update the note.", {
                type: "error",
            });
        }
    };

    const handleToggleArchive = async (note) => {
        const nextValue = !note.isArchived;

        setNotes((current) =>
            current.map((item) =>
                item._id === note._id ? { ...item, isArchived: nextValue } : item
            )
        );

        try {
            await updateNote(note._id, { isArchived: nextValue });
            showToast(nextValue ? "Note archived." : "Note restored.");
            fetchNoteStats().then(({ data }) => setStats(data)).catch(() => {});
        } catch (err) {
            setNotes((current) =>
                current.map((item) =>
                    item._id === note._id ? { ...item, isArchived: note.isArchived } : item
                )
            );

            showToast(err.response?.data?.message || "Could not update the note.", {
                type: "error",
            });
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        setDeleting(true);

        try {
            await deleteNote(deleteTarget._id);
            setDeleteTarget(null);
            showToast("Note deleted.");
            await refresh();
        } catch (err) {
            showToast(err.response?.data?.message || "Could not delete the note.", {
                type: "error",
            });
        } finally {
            setDeleting(false);
        }
    };

    const handleTagClick = (tag) => {
        setView(activeTag === tag ? VIEWS.ALL : `${TAG_PREFIX}${tag}`);
    };

    const filterItems = [
        { key: VIEWS.ALL, label: "All notes", count: stats.active },
        { key: VIEWS.FAVOURITES, label: "Favourites", count: stats.favourites },
        { key: VIEWS.ARCHIVED, label: "Archived", count: stats.archived },
    ];

    const viewTitle = useMemo(() => {
        if (activeTag) return `#${activeTag}`;
        if (view === VIEWS.FAVOURITES) return "Favourites";
        if (view === VIEWS.ARCHIVED) return "Archived notes";

        return "All notes";
    }, [view, activeTag]);

    return (
        <AppLayout>
            <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
                {/* Sidebar filters */}
                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <nav
                        aria-label="Note filters"
                        className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
                    >
                        {filterItems.map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => setView(item.key)}
                                aria-current={view === item.key ? "page" : undefined}
                                className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 lg:w-full ${
                                    view === item.key
                                        ? "bg-indigo-600 text-white"
                                        : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                }`}
                            >
                                <span>{item.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                        view === item.key
                                            ? "bg-indigo-500/40"
                                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                    }`}
                                >
                                    {item.count}
                                </span>
                            </button>
                        ))}
                    </nav>

                    {stats.tags?.length > 0 && (
                        <div className="mt-6">
                            <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                                Tags
                            </h2>
                            <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-wrap lg:overflow-visible lg:pb-0">
                                {stats.tags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => handleTagClick(tag)}
                                        aria-pressed={activeTag === tag}
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                                            activeTag === tag
                                                ? "bg-indigo-600 text-white"
                                                : "bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                        }`}
                                    >
                                        #{tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>

                {/* Main content */}
                <div>
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                                {viewTitle}
                            </h1>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Welcome back{user?.name ? `, ${user.name}` : ""} — here are your
                                notes.
                            </p>
                        </div>

                        <Button onClick={handleCreate} className="w-full sm:w-auto">
                            <span aria-hidden="true">＋</span> New note
                        </Button>
                    </div>

                    <div className="mb-6">
                        <label htmlFor="note-search" className="sr-only">
                            Search notes
                        </label>
                        <input
                            id="note-search"
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by title, content or tag…"
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                        />
                    </div>

                    {status === "loading" ? (
                        <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-20 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                            <Spinner className="h-6 w-6 text-indigo-600" label="Loading notes" />
                            <span>Loading your notes…</span>
                        </div>
                    ) : status === "error" ? (
                        <div
                            role="alert"
                            className="rounded-2xl border border-red-300 bg-red-50 p-8 text-center dark:border-red-800 dark:bg-red-950/40"
                        >
                            <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
                            <Button variant="secondary" size="sm" className="mt-4" onClick={refresh}>
                                Try again
                            </Button>
                        </div>
                    ) : notes.length === 0 ? (
                        <EmptyState
                            icon={search ? "🔍" : "📝"}
                            title={
                                search
                                    ? "No notes match your search"
                                    : view === VIEWS.ARCHIVED
                                      ? "Nothing archived yet"
                                      : view === VIEWS.FAVOURITES
                                        ? "No favourites yet"
                                        : activeTag
                                          ? `No notes tagged #${activeTag}`
                                          : "No notes yet"
                            }
                            description={
                                search
                                    ? "Try a different keyword or clear the search box."
                                    : "Create your first note and it will show up right here."
                            }
                            action={
                                search ? (
                                    <Button variant="secondary" onClick={() => setSearch("")}>
                                        Clear search
                                    </Button>
                                ) : (
                                    <Button onClick={handleCreate}>Create a note</Button>
                                )
                            }
                        />
                    ) : (
                        <div
                            className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${
                                refreshing ? "opacity-60 transition-opacity" : "transition-opacity"
                            }`}
                        >
                            {notes.map((note) => (
                                <NoteCard
                                    key={note._id}
                                    note={note}
                                    activeTag={activeTag}
                                    onTagClick={handleTagClick}
                                    onEdit={handleEdit}
                                    onDelete={setDeleteTarget}
                                    onToggleFavourite={handleToggleFavourite}
                                    onToggleArchive={handleToggleArchive}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {editorOpen && (
                <NoteEditor
                    key={editingNote?._id ?? "new-note"}
                    note={editingNote}
                    saving={saving}
                    onClose={() => {
                        if (!saving) {
                            setEditorOpen(false);
                            setEditingNote(null);
                        }
                    }}
                    onSubmit={handleSave}
                />
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete this note?"
                description={
                    deleteTarget
                        ? `"${deleteTarget.title}" will be permanently removed. This cannot be undone.`
                        : ""
                }
                loading={deleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </AppLayout>
    );
}
