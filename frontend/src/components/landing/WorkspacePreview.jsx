import { useState } from "react";
import {
  LayoutDashboard,
  Pin,
  Trash2,
  Search,
  Plus,
  Clock,
  RotateCcw,
  Sparkles,
  ArrowUpDown,
  FileText,
} from "lucide-react";
import BrandLogo, { BrandMark } from "../common/BrandLogo";

const INITIAL_NOTES = [
  {
    id: 1,
    title: "Q4 Product Launch Checklist",
    content:
      "Finalize onboarding flow, verify HTTP-only cookie auth edge cases, test rate-limit headers, and polish workspace keyboard shortcuts before release.",
    tag: "Work",
    color: "purple",
    pinned: true,
    trashed: false,
    updatedAt: "2 mins ago",
  },
  {
    id: 2,
    title: "System Design Study Notes",
    content:
      "Index strategies for user-scoped queries: compound index on userId + isDeleted + updatedAt keeps workspace reads fast even as notes scale.",
    tag: "Learning",
    color: "blue",
    pinned: true,
    trashed: false,
    updatedAt: "1 hour ago",
  },
  {
    id: 3,
    title: "Weekend Reading & Essays",
    content:
      "Essays on clarity in writing, minimalist software craftsmanship, and building calm tools that encourage deep, uninterrupted thinking.",
    tag: "Personal",
    color: "green",
    pinned: false,
    trashed: false,
    updatedAt: "Yesterday",
  },
  {
    id: 4,
    title: "NOTIVA UI Polish Ideas",
    content:
      "Add subtle radial lighting behind hero preview, keep distraction-free writing mode centered with live word count and instant color mood switching.",
    tag: "Projects",
    color: "yellow",
    pinned: false,
    trashed: false,
    updatedAt: "2 days ago",
  },
  {
    id: 5,
    title: "Archived Brainstorm Draft",
    content:
      "Early layout sketches kept safely in Trash so nothing important is lost by accident. Restore with one click anytime.",
    tag: "General",
    color: "red",
    pinned: false,
    trashed: true,
    updatedAt: "3 days ago",
  },
];

const COLOR_STYLES = {
  default: {
    label: "Default",
    card: "bg-white border-zinc-200 dark:bg-[#18181b] dark:border-zinc-800/90",
    pane: "bg-zinc-50/70 dark:bg-[#141418]",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    dot: "bg-zinc-400 dark:bg-zinc-600",
  },
  purple: {
    label: "Purple",
    card: "bg-violet-50/80 border-violet-200 dark:bg-violet-950/25 dark:border-violet-500/30",
    pane: "bg-violet-50/40 dark:bg-violet-950/15",
    badge:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  blue: {
    label: "Blue",
    card: "bg-blue-50/80 border-blue-200 dark:bg-blue-950/25 dark:border-blue-500/30",
    pane: "bg-blue-50/40 dark:bg-blue-950/15",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  green: {
    label: "Green",
    card: "bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/25 dark:border-emerald-500/30",
    pane: "bg-emerald-50/40 dark:bg-emerald-950/15",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  yellow: {
    label: "Yellow",
    card: "bg-amber-50/80 border-amber-200 dark:bg-amber-950/20 dark:border-amber-500/30",
    pane: "bg-amber-50/40 dark:bg-amber-950/15",
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  red: {
    label: "Red",
    card: "bg-rose-50/80 border-rose-200 dark:bg-rose-950/20 dark:border-rose-500/30",
    pane: "bg-rose-50/40 dark:bg-rose-950/15",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

const TAGS = ["All", "General", "Personal", "Work", "Learning", "Projects"];
const NOTE_TAGS = ["General", "Personal", "Work", "Learning", "Projects"];

/**
 * Interactive 3-pane workspace preview in the hero section.
 * Lets visitors create notes, edit text live, switch categories/sort order, pin, trash, and restore.
 */
function WorkspacePreview() {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [activeView, setActiveView] = useState("all");
  const [activeTag, setActiveTag] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState(1);

  const filteredNotes = notes.filter((note) => {
    if (activeView === "trash") {
      if (!note.trashed) return false;
    } else {
      if (note.trashed) return false;
      if (activeView === "pinned" && !note.pinned) return false;
    }

    if (activeTag !== "All" && note.tag !== activeTag) return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    return `${note.title} ${note.content} ${note.tag}`
      .toLowerCase()
      .includes(query);
  });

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

  const selectedNote =
    sortedNotes.find((note) => note.id === selectedNoteId) ||
    sortedNotes[0] ||
    null;

  const updateNote = (id, patch) => {
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, ...patch } : note))
    );
  };

  const handleCreateDemoNote = () => {
    const nextId = Math.max(0, ...notes.map((n) => n.id)) + 1;
    const newNote = {
      id: nextId,
      title: `Quick Idea #${nextId}`,
      content:
        "Type right here in the live inspector to test word count, character limits, tags, and color accents.",
      tag: activeTag === "All" ? "Personal" : activeTag,
      color: "purple",
      pinned: activeView === "pinned",
      trashed: false,
      updatedAt: "Just now",
    };
    setNotes((prev) => [newNote, ...prev]);
    if (activeView === "trash") setActiveView("all");
    setSelectedNoteId(nextId);
  };

  const selectedStyle = selectedNote
    ? COLOR_STYLES[selectedNote.color] || COLOR_STYLES.default
    : COLOR_STYLES.default;

  const selectedWordCount = selectedNote?.content.trim()
    ? selectedNote.content.trim().split(/\s+/).length
    : 0;

  return (
    <div id="workspace" className="relative mx-auto mt-14 max-w-7xl scroll-mt-24">
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-b from-violet-500/20 via-fuchsia-500/5 to-transparent blur-2xl dark:from-violet-600/20 dark:via-fuchsia-600/5" />

      <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl shadow-zinc-300/40 backdrop-blur dark:border-zinc-800/90 dark:bg-[#111114]/95 dark:shadow-violet-950/30">
        {/* Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 bg-zinc-50 px-4 py-3 sm:px-6 dark:border-zinc-800/80 dark:bg-[#0d0d10]">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
            <span className="ml-3 hidden rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-mono text-[11px] text-zinc-500 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
              notiva.app/dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
              {notes.filter((n) => !n.trashed).length} active ·{" "}
              {notes.filter((n) => !n.trashed && n.pinned).length} pinned
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-medium text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300">
              <Sparkles size={12} />
              Live Interactive Sandbox
            </div>
          </div>
        </div>

        <div className="grid text-left lg:grid-cols-[210px_1.1fr_0.9fr]">
          {/* Left Sidebar */}
          <aside className="border-b border-zinc-200/80 bg-zinc-50/70 p-4 lg:border-b-0 lg:border-r dark:border-zinc-800/80 dark:bg-[#0e0e11]">
            <div className="flex items-center justify-between">
              <BrandLogo size={24} textClassName="text-sm text-zinc-900 dark:text-white" />
              <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                v1.0
              </span>
            </div>

            <button
              type="button"
              onClick={handleCreateDemoNote}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-500"
            >
              <Plus size={14} />
              New Note
            </button>

            <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1.5">
              {[
                {
                  id: "all",
                  label: "All Notes",
                  icon: LayoutDashboard,
                  count: notes.filter((n) => !n.trashed).length,
                },
                {
                  id: "pinned",
                  label: "Pinned",
                  icon: Pin,
                  count: notes.filter((n) => !n.trashed && n.pinned).length,
                },
                {
                  id: "trash",
                  label: "Trash",
                  icon: Trash2,
                  count: notes.filter((n) => n.trashed).length,
                },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveView(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                        : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-200"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon size={14} />
                      {item.label}
                    </span>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 hidden rounded-xl border border-zinc-200 bg-white p-3 lg:block dark:border-zinc-800/80 dark:bg-[#141418]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Try it live
              </p>
              <p className="mt-1.5 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                Click <strong className="text-zinc-900 dark:text-zinc-200">+ New Note</strong>, search keywords, or edit any note in the right pane.
              </p>
            </div>
          </aside>

          {/* Middle Notes Feed */}
          <div className="border-b border-zinc-200/80 p-4 sm:p-5 lg:border-b-0 lg:border-r dark:border-zinc-800/80">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 sm:flex-1 dark:border-zinc-800 dark:bg-[#0d0d10]">
                <Search size={14} className="text-zinc-400 dark:text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, body, or tag..."
                  aria-label="Search preview notes"
                  className="w-full bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                />
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-[#0d0d10]">
                <ArrowUpDown size={13} className="text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort preview notes"
                  className="bg-transparent text-xs font-medium text-zinc-700 outline-none dark:text-zinc-300"
                >
                  <option value="newest" className="dark:bg-zinc-900">
                    Newest First
                  </option>
                  <option value="oldest" className="dark:bg-zinc-900">
                    Oldest First
                  </option>
                  <option value="az" className="dark:bg-zinc-900">
                    Title: A–Z
                  </option>
                  <option value="za" className="dark:bg-zinc-900">
                    Title: Z–A
                  </option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                    activeTag === tag
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {sortedNotes.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {sortedNotes.map((note) => {
                  const style = COLOR_STYLES[note.color] || COLOR_STYLES.default;
                  const isSelected = selectedNote?.id === note.id;

                  return (
                    <div
                      key={note.id}
                      onClick={() => setSelectedNoteId(note.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedNoteId(note.id);
                        }
                      }}
                      className={`group cursor-pointer rounded-xl border p-3.5 transition hover:-translate-y-0.5 ${style.card} ${
                        isSelected
                          ? "ring-2 ring-violet-500/70"
                          : "opacity-90 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${style.badge}`}
                        >
                          {note.tag}
                        </span>

                        {note.trashed ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateNote(note.id, { trashed: false });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-2 py-0.5 text-[10px] font-medium text-zinc-700 transition hover:border-emerald-500/60 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
                          >
                            <RotateCcw size={11} />
                            Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateNote(note.id, { pinned: !note.pinned });
                            }}
                            aria-label={note.pinned ? "Unpin note" : "Pin note"}
                            className={`rounded-md p-1 transition ${
                              note.pinned
                                ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
                                : "text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                            }`}
                          >
                            <Pin size={13} />
                          </button>
                        )}
                      </div>

                      <h3 className="mt-2.5 truncate text-xs font-semibold text-zinc-900 dark:text-white">
                        {note.title || "Untitled Note"}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-zinc-600 dark:text-zinc-400">
                        {note.content || "Empty note..."}
                      </p>

                      <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {note.updatedAt}
                        </span>
                        <span>
                          {note.content.trim()
                            ? note.content.trim().split(/\s+/).length
                            : 0}{" "}
                          w
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 p-6 text-center dark:border-zinc-800">
                <Search size={22} className="text-zinc-400 dark:text-zinc-600" />
                <p className="mt-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  No matching notes in this view
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveTag("All");
                    setActiveView("all");
                  }}
                  className="mt-3 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {/* Right Live Inspector / Quick-Edit Pane */}
          <div className={`flex flex-col justify-between p-4 sm:p-5 ${selectedStyle.pane}`}>
            {selectedNote ? (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-200/80 pb-3 dark:border-zinc-800/80">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      <FileText size={12} className="text-violet-500" />
                      Live Note Editor
                    </span>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedNote.tag}
                        onChange={(e) =>
                          updateNote(selectedNote.id, { tag: e.target.value })
                        }
                        aria-label="Edit selected note category"
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        {NOTE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>

                      {!selectedNote.trashed && (
                        <button
                          type="button"
                          onClick={() =>
                            updateNote(selectedNote.id, { trashed: true })
                          }
                          aria-label="Move preview note to trash"
                          title="Move to Trash"
                          className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-500 transition hover:border-rose-300 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={selectedNote.title}
                    maxLength={100}
                    onChange={(e) =>
                      updateNote(selectedNote.id, {
                        title: e.target.value,
                        updatedAt: "Edited now",
                      })
                    }
                    placeholder="Note title..."
                    aria-label="Edit preview note title"
                    className="mt-3 w-full bg-transparent text-base font-bold text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                  />

                  <textarea
                    rows={5}
                    value={selectedNote.content}
                    maxLength={5000}
                    onChange={(e) =>
                      updateNote(selectedNote.id, {
                        content: e.target.value,
                        updatedAt: "Edited now",
                      })
                    }
                    placeholder="Start writing..."
                    aria-label="Edit preview note content"
                    className="mt-2.5 w-full resize-none bg-transparent text-xs leading-6 text-zinc-700 outline-none placeholder:text-zinc-400 dark:text-zinc-300 dark:placeholder:text-zinc-600"
                  />
                </div>

                <div className="mt-4 space-y-3 border-t border-zinc-200/80 pt-3 dark:border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Color Mood
                    </span>
                    <div className="flex items-center gap-2">
                      {Object.keys(COLOR_STYLES).map((colorKey) => (
                        <button
                          key={colorKey}
                          type="button"
                          onClick={() =>
                            updateNote(selectedNote.id, { color: colorKey })
                          }
                          aria-label={`Set color mood to ${COLOR_STYLES[colorKey].label}`}
                          className={`h-4 w-4 rounded-full ${COLOR_STYLES[colorKey].dot} transition ${
                            selectedNote.color === colorKey
                              ? "ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#141418]"
                              : "opacity-70 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    <span>{selectedNote.content.length} / 5,000 chars</span>
                    <span>{selectedWordCount} words</span>
                    <span>{Math.max(1, Math.ceil(selectedWordCount / 200))} min read</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-48 flex-col items-center justify-center text-center">
                <BrandMark size={28} className="opacity-70" />
                <p className="mt-2 text-xs text-zinc-500">
                  Select a note or create a new one to inspect it live.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkspacePreview;
