import { useState } from "react";
import {
  Palette,
  Keyboard,
  ArrowUpDown,
  ShieldCheck,
  Save,
  Eye,
  X,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Lock,
  Sparkles,
} from "lucide-react";

const TABS = [
  {
    id: "editor",
    label: "Live Editor & Moods",
    badge: "5,000 chars · 6 themes",
    icon: Palette,
    summary:
      "Write inside ambient color backgrounds with real-time character, word, and reading-time telemetry.",
  },
  {
    id: "shortcuts",
    label: "Keyboard-First Flow",
    badge: "3 instant shortcuts",
    icon: Keyboard,
    summary:
      "Trigger saves and full-note previews without ever lifting your hands off the keyboard.",
  },
  {
    id: "organize",
    label: "Filter & Sort Engine",
    badge: "5 tags · 4 sort modes",
    icon: ArrowUpDown,
    summary:
      "Combine category filtering, pinned prioritization, and 4 instant sort modes across your library.",
  },
  {
    id: "security",
    label: "Safe Trash & Privacy",
    badge: "Soft-delete + JWT",
    icon: ShieldCheck,
    summary:
      "Mistakes stay recoverable in Trash while every note stays locked behind HTTP-only JWT cookies.",
  },
];

const MOOD_COLORS = [
  {
    key: "default",
    label: "Obsidian",
    dot: "bg-zinc-500",
    surface: "bg-zinc-50 border-zinc-200 dark:bg-[#0e0e12] dark:border-zinc-800",
  },
  {
    key: "purple",
    label: "Purple",
    dot: "bg-purple-500",
    surface:
      "bg-purple-50/90 border-purple-200 dark:bg-purple-950/35 dark:border-purple-500/35",
  },
  {
    key: "blue",
    label: "Blue",
    dot: "bg-blue-500",
    surface:
      "bg-blue-50/90 border-blue-200 dark:bg-blue-950/35 dark:border-blue-500/35",
  },
  {
    key: "green",
    label: "Green",
    dot: "bg-green-500",
    surface:
      "bg-emerald-50/90 border-emerald-200 dark:bg-emerald-950/35 dark:border-emerald-500/35",
  },
  {
    key: "yellow",
    label: "Yellow",
    dot: "bg-yellow-500",
    surface:
      "bg-amber-50/90 border-amber-200 dark:bg-amber-950/30 dark:border-amber-500/35",
  },
  {
    key: "red",
    label: "Red",
    dot: "bg-red-500",
    surface:
      "bg-rose-50/90 border-rose-200 dark:bg-rose-950/30 dark:border-rose-500/35",
  },
];

const SAMPLE_SORT_ITEMS = [
  { id: 4, title: "Release Readiness Checklist", tag: "Work", pinned: true, age: "5m ago" },
  { id: 2, title: "API Architecture Notes", tag: "Projects", pinned: true, age: "2h ago" },
  { id: 1, title: "Atomic Habits Summary", tag: "Learning", pinned: false, age: "1d ago" },
  { id: 3, title: "Morning Reflection Log", tag: "Personal", pinned: false, age: "3d ago" },
];

function InteractiveFeatureShowcase() {
  const [activeTab, setActiveTab] = useState("editor");

  // Tab 1 state: live mini editor
  const [draftTitle, setDraftTitle] = useState("Design Sprint Takeaways");
  const [draftBody, setDraftBody] = useState(
    "Keep capture effortless. Use color moods to separate deep research from quick daily checklists, and pin active priorities to the top."
  );
  const [mood, setMood] = useState("purple");

  // Tab 2 state: shortcut simulator
  const [shortcutEvent, setShortcutEvent] = useState("Ready — click any shortcut below");
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // Tab 3 state: sort & filter playground
  const [demoSort, setDemoSort] = useState("newest");
  const [demoPinnedOnly, setDemoPinnedOnly] = useState(false);

  // Tab 4 state: trash lifecycle simulator
  const [noteState, setNoteState] = useState("active"); // active | trashed | restored

  const activeMood = MOOD_COLORS.find((m) => m.key === mood) || MOOD_COLORS[0];
  const wordCount = draftBody.trim() ? draftBody.trim().split(/\s+/).length : 0;
  const charPct = Math.min(100, Math.round((draftBody.length / 5000) * 100));

  const sortedDemoItems = [...SAMPLE_SORT_ITEMS]
    .filter((item) => !demoPinnedOnly || item.pinned)
    .sort((a, b) => {
      if (demoSort === "oldest") return a.id - b.id;
      if (demoSort === "az") return a.title.localeCompare(b.title);
      if (demoSort === "za") return b.title.localeCompare(a.title);
      return b.id - a.id;
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
      {/* Left Interactive Tab Selector */}
      <div className="space-y-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full rounded-2xl border p-5 text-left transition ${
                isActive
                  ? "border-violet-400 bg-white shadow-md shadow-violet-500/10 dark:border-violet-500/60 dark:bg-[#14131c] dark:shadow-violet-950/30"
                  : "border-zinc-200 bg-white/70 hover:border-zinc-300 dark:border-zinc-800/90 dark:bg-[#111114] dark:hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-xl p-2.5 ${
                      isActive
                        ? "bg-violet-600 text-white"
                        : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                    {tab.label}
                  </h3>
                </div>
                <span className="rounded-md bg-zinc-100 px-2.5 py-1 font-mono text-[11px] text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                  {tab.badge}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {tab.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Right Interactive Demo Panel */}
      <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
        {activeTab === "editor" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-violet-600 dark:text-violet-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Interactive Mini-Editor
                </span>
              </div>

              <div className="flex items-center gap-2">
                {MOOD_COLORS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setMood(item.key)}
                    aria-label={`Select ${item.label} theme`}
                    title={item.label}
                    className={`h-5 w-5 rounded-full ${item.dot} transition ${
                      mood === item.key
                        ? "ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#111114]"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className={`mt-5 rounded-xl border p-5 transition-colors duration-300 ${activeMood.surface}`}>
              <input
                type="text"
                value={draftTitle}
                maxLength={100}
                onChange={(e) => setDraftTitle(e.target.value)}
                aria-label="Demo note title"
                className="w-full bg-transparent text-xl font-bold text-zinc-900 outline-none dark:text-white"
              />
              <textarea
                rows={5}
                value={draftBody}
                maxLength={5000}
                onChange={(e) => setDraftBody(e.target.value)}
                aria-label="Demo note content"
                className="mt-3 w-full resize-none bg-transparent text-sm leading-6 text-zinc-700 outline-none dark:text-zinc-300"
              />
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-xs text-zinc-500 dark:text-zinc-400">
                <span>{draftBody.length} / 5,000 characters</span>
                <span>{wordCount} words</span>
                <span>{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all duration-200"
                  style={{ width: `${Math.max(3, charPct)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "shortcuts" && (
          <div>
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Shortcut Command Simulator
              </span>
              <span className="rounded-md bg-violet-100 px-2.5 py-1 font-mono text-[11px] text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                Click a keybind
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  setPreviewModalOpen(false);
                  setShortcutEvent("Saved note validation & payload via Ctrl + S");
                }}
                className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0d0d10] dark:hover:border-violet-500/50"
              >
                <kbd className="rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                  Ctrl + S
                </kbd>
                <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Save size={14} className="text-violet-500" />
                  Quick Save
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreviewModalOpen(true);
                  setShortcutEvent("Opened full-note reading preview via Ctrl + Enter");
                }}
                className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0d0d10] dark:hover:border-violet-500/50"
              >
                <kbd className="rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                  Ctrl + Enter
                </kbd>
                <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <Eye size={14} className="text-violet-500" />
                  Live Preview
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreviewModalOpen(false);
                  setShortcutEvent("Closed preview modal & returned to editor via Esc");
                }}
                className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0d0d10] dark:hover:border-violet-500/50"
              >
                <kbd className="rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                  Esc
                </kbd>
                <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <X size={14} className="text-violet-500" />
                  Exit Preview
                </span>
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#0d0d10]">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Action Feed
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 size={15} />
                {shortcutEvent}
              </p>

              {previewModalOpen && (
                <div className="mt-4 rounded-xl border border-violet-300 bg-white p-4 shadow-sm dark:border-violet-500/40 dark:bg-[#16161b]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                      Preview Modal Active
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewModalOpen(false);
                        setShortcutEvent("Closed preview modal");
                      }}
                      className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <h4 className="mt-2 text-base font-bold text-zinc-900 dark:text-white">
                    {draftTitle}
                  </h4>
                  <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                    {draftBody}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "organize" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Sort &amp; Pin Engine
              </span>

              <button
                type="button"
                onClick={() => setDemoPinnedOnly((prev) => !prev)}
                className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                  demoPinnedOnly
                    ? "border-violet-500 bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                    : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                }`}
              >
                {demoPinnedOnly ? "Showing Pinned Only" : "Pinned Only"}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { id: "newest", label: "Newest First" },
                { id: "oldest", label: "Oldest First" },
                { id: "az", label: "Title: A–Z" },
                { id: "za", label: "Title: Z–A" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDemoSort(s.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    demoSort === s.id
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
              {sortedDemoItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-[#0d0d10]"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {item.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                      <span className="rounded bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                        {item.tag}
                      </span>
                      <span className="font-mono text-[11px]">{item.age}</span>
                    </div>
                  </div>
                  {item.pinned && (
                    <span className="rounded-md bg-violet-100 px-2 py-1 font-mono text-[10px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                      PINNED
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div>
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Soft-Delete &amp; Isolation Simulator
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                <Lock size={12} />
                HTTP-only JWT
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#0d0d10]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                      noteState === "trashed"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    }`}
                  >
                    {noteState === "trashed"
                      ? "isDeleted: true (In Trash)"
                      : "isDeleted: false (Active)"}
                  </span>
                  <h4 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-white">
                    Quarterly Strategy Outline
                  </h4>
                </div>

                {noteState === "trashed" ? (
                  <button
                    type="button"
                    onClick={() => setNoteState("restored")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    <RotateCcw size={13} />
                    Restore Note
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setNoteState("trashed")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/40 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 size={13} />
                    Move to Trash
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { label: "Session Transport", value: "HTTP-Only Cookie JWT" },
                { label: "Password Storage", value: "Salted bcrypt Hashing" },
                { label: "Query Scoping", value: "userId + isDeleted Index" },
                { label: "Abuse Protection", value: "Express Rate Limiter" },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-[#0d0d10]"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {spec.label}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InteractiveFeatureShowcase;
