
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  NotebookPen,
  Save,
  Pin,
  Tag,
} from "lucide-react";

function NoteEditorPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  return (
    <div className="min-h-screen bg-[#09090b] px-5 py-8 text-white">
      <div className="mx-auto max-w-4xl">

        <header className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={19} />
            Back to workspace
          </Link>

          <div className="flex items-center gap-2">
            <NotebookPen className="text-violet-500" />
            <span className="font-bold">NOTIVA.</span>
          </div>
        </header>

        <div className="mt-12">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Create a new note</p>
            <button className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 font-semibold hover:bg-violet-500">
              <Save size={17} />
              Save Note
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your note a title..."
            className="mt-8 w-full border-b border-zinc-800 bg-transparent pb-5 text-3xl font-bold outline-none placeholder:text-zinc-600"
          />

          <div className="mt-6 flex items-center gap-5 text-sm text-zinc-500">
            <span className="flex items-center gap-2">
              <Tag size={16} /> General
            </span>
            <span className="flex items-center gap-2">
              <Pin size={16} /> Not pinned
            </span>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing your thoughts..."
            className="mt-8 min-h-[400px] w-full resize-y bg-transparent text-base leading-8 text-zinc-300 outline-none placeholder:text-zinc-600"
          />

          <div className="border-t border-zinc-800 pt-4 text-xs text-zinc-600">
            {content.length} characters
          </div>
        </div>
      </div>
    </div>
  );
}

export default NoteEditorPage;
