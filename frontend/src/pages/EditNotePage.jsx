
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

const sampleNotes = [
  {
    id: 1,
    title: "Learning React",
    content: "Understanding components, props, state and hooks.",
  },
  {
    id: 2,
    title: "Project Ideas",
    content: "Build useful applications to improve development skills.",
  },
  {
    id: 3,
    title: "Daily Journal",
    content: "Track daily progress and important thoughts.",
  },
];

function EditNotePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const note = sampleNotes.find((item) => item.id === Number(id));

  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");

  if (!note) {
    return <div className="min-h-screen bg-zinc-50 p-10 text-zinc-900 dark:bg-[#09090b] dark:text-white">Note not found.</div>;
  }

  const handleSave = (e) => {
    e.preventDefault();

    // Temporary frontend demonstration
    alert("Edit UI working! Backend integration comes later.");
    navigate(`/notes/${id}`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <Link
            to={`/notes/${id}`}
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to note
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <BrandLogo size={28} textClassName="text-base" />
          </div>
        </header>

        <h1 className="mt-10 text-3xl font-bold">Edit Note</h1>

        <form onSubmit={handleSave} className="mt-8 space-y-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            required
            className="w-full border-b border-zinc-200 bg-transparent pb-4 text-2xl font-bold outline-none dark:border-zinc-800"
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note..."
            required
            className="min-h-[400px] w-full resize-y bg-transparent leading-8 text-zinc-700 outline-none dark:text-zinc-300"
          />

          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-500"
          >
            <Save size={17} />
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditNotePage;
