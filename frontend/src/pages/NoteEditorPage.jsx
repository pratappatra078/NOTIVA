
import { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Pin,
  Tag,
} from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";


function NoteEditorPage() {
  const MAX_CHARACTERS = 5000;
  const MAX_TITLE_LENGTH = 100 ;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag,setTag] = useState("General");
  const [pinned,setPinned] = useState(false);
  const [noteColor, setNoteColor] = useState("default");

  const colorClasses = {
  default: "bg-zinc-50 dark:bg-[#09090b]",
  purple: "bg-purple-50 dark:bg-purple-950/40",
  blue: "bg-blue-50 dark:bg-blue-950/40",
  green: "bg-green-50 dark:bg-green-950/40",
  yellow: "bg-yellow-50 dark:bg-yellow-950/40",
  red: "bg-red-50 dark:bg-red-950/40",
};
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");
  const wordCount = content.trim()
  ? content.trim().split(/\s+/).length
  : 0;

const readingTime = Math.ceil(wordCount / 200);

  const handleSave = () => {
    if (!title.trim()) {
      setError("Please enter a note title.");
      return;
    }

    if (!content.trim()) {
      setError("Please write some note content.");
      return;
    }

    setError("");
    alert("Note validation successful!");
  };

  const handleClear = () => {
    const confirmClear = window.confirm("Are you sure you want to clear this note?");

    if (!confirmClear) return;

    setTitle("");
    setContent("");
    setTag("General");
    setPinned(false);
    setNoteColor("default");
    setError("");
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }

      if (e.ctrlKey && e.key === "Enter") {
        setShowPreview(true);
      }

      if (e.key === "Escape") {
        setShowPreview(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [title, content, tag, pinned, noteColor]);

    useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (title.trim() || content.trim()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [title, content]);


  return (
    <div className={`min-h-screen ${colorClasses[noteColor]} px-5 py-8 text-zinc-900 transition-colors duration-300 dark:text-white`}>
      <div className="mx-auto max-w-4xl">

        <header className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft size={19} />
            Back to workspace
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <BrandLogo size={28} textClassName="text-base" />
          </div>
        </header>

        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-500">Create a new note</p>
            <div className="flex items-center gap-2">
              <button onClick={handleSave} className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 font-semibold text-white hover:bg-violet-500">
                <Save size={17} />
                Save Note
              </button>
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Preview
              </button>
              <button
                onClick={handleClear}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Clear
              </button>
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="Give your note a title..."
            className="mt-8 w-full border-b border-zinc-200 bg-transparent pb-5 text-3xl font-bold outline-none placeholder:text-zinc-400 dark:border-zinc-800 dark:placeholder:text-zinc-600"
          />
          <p className="mt-1 text-right text-xs text-zinc-500">
            {title.length}/{MAX_TITLE_LENGTH} characters
          </p>
          {error && (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm">
            
            {/* Tag Selector */}
            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <Tag size={16} />
                <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 outline-none dark:border-zinc-700 dark:bg-[#111114]"
                >
                <option>General</option>
                <option>Personal</option>
                <option>Work</option>
                <option>Learning</option>
                <option>Projects</option>
                </select>
            </div>

            {/* Pin Toggle */}
            <button
                type="button"
                onClick={() => setPinned(!pinned)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                pinned
                    ? "border-violet-500 bg-violet-100 text-violet-700 dark:bg-transparent dark:text-violet-400"
                    : "border-zinc-300 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-400"
                }`}
            >
                <Pin size={16} />
                {pinned ? "Pinned" : "Not pinned"}
            </button>
            <div className="mt-6">
              <label className="mb-3 block text-sm text-zinc-700 dark:text-zinc-300">
                Note Color
              </label>

              <div className="flex gap-3">
                {[
                  { name: "default", color: "bg-zinc-400 dark:bg-zinc-800" },
                  { name: "purple", color: "bg-purple-500" },
                  { name: "blue", color: "bg-blue-500" },
                  { name: "green", color: "bg-green-500" },
                  { name: "yellow", color: "bg-yellow-500" },
                  { name: "red", color: "bg-red-500" },
                ].map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setNoteColor(item.name)}
                    className={`h-8 w-8 rounded-full ${item.color} ${
                      noteColor === item.name
                        ? "ring-2 ring-zinc-900 ring-offset-2 ring-offset-zinc-50 dark:ring-white dark:ring-offset-[#09090b]"
                        : ""
                    }`}
                    aria-label={`Select ${item.name} color`}
                  />
                ))}
              </div>
            </div>
            
            </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_CHARACTERS}
            placeholder="Start writing your thoughts..."
            className="mt-8 min-h-400px w-full resize-y bg-transparent text-base leading-8 text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-300 dark:placeholder:text-zinc-600"
          />

          <div className="border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-600">
            <div className="flex flex-wrap justify-between gap-3 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800">
          <span>
            {content.length} / {MAX_CHARACTERS} characters
          </span>

          <span>{wordCount} words</span>

          <span>
            {readingTime} min read
          </span>
        </div>
          </div>
        </div>
      </div>
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs dark:bg-black/80">
          <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xl dark:border-zinc-700 dark:bg-[#18181b] dark:text-white">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Note Preview</h2>

              <button
                onClick={() => setShowPreview(false)}
                className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              >
                Close
              </button>
            </div>

            <h3 className="mt-6 text-2xl font-bold">
              {title || "Untitled Note"}
            </h3>

            <p className="mt-4 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
              {content || "Nothing written yet."}
            </p>

            <p className="mt-6 text-sm text-violet-600 dark:text-violet-400">
              Category: {tag}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default NoteEditorPage;
