import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pin, Tag ,Pencil,Trash2, X} from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

const sampleNotes = [
  {
    id: 1,
    title: "Learning React",
    content: "Understanding components, props, state and hooks. React helps us build reusable UI components and interactive applications.",
    tag: "Learning",
    date: "Today",
    pinned: true,
  },
  {
    id: 2,
    title: "Project Ideas",
    content: "Build useful applications to improve development skills.",
    tag: "Projects",
    date: "Yesterday",
    pinned: false,
  },
  {
    id: 3,
    title: "Daily Journal",
    content: "Track daily progress and important thoughts.",
    tag: "Personal",
    date: "Today",
    pinned: false,
  },
];

function NoteDetailsPage() {
  const { id } = useParams();
  const note = sampleNotes.find((item) => item.id === Number(id));
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!note) {
    return (
      <div className="min-h-screen bg-zinc-50 p-10 text-center text-zinc-900 dark:bg-[#09090b] dark:text-white">
        <h1 className="text-2xl font-bold">Note not found</h1>
        <Link to="/dashboard" className="mt-5 inline-block text-violet-600 dark:text-violet-400">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
            <ArrowLeft size={18} /> Back to workspace
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <BrandLogo size={28} textClassName="text-base" />
          </div>
        </header>

        <article className="mt-14">
          <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-2">
              <Tag size={15} /> {note.tag}
            </span>
            {note.pinned && <Pin size={15} className="text-violet-600 dark:text-violet-400" />}
            <span>{note.date}</span>
          </div>

          <h1 className="mt-7 text-4xl font-bold">{note.title}</h1>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate(`/notes/${note.id}/edit`)}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              <Pencil size={16} />
              Edit Note
            </button>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-2 rounded-lg border border-red-300 px-5 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <Trash2 size={16} />
              Delete Note
            </button>
          </div>

          <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-zinc-700 dark:text-zinc-300">
            {note.content}
          </div>
        </article>
      </div>
      {showDeleteModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5 backdrop-blur-xs dark:bg-black/70">
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xl dark:border-zinc-800 dark:bg-[#18181b] dark:text-white">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Delete Note?</h2>

        <button onClick={() => setShowDeleteModal(false)}>
          <X className="text-zinc-500 dark:text-zinc-400" />
        </button>
      </div>

      <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
        Are you sure you want to delete this note?
        This action will move it to Trash.
      </p>

      <div className="mt-7 flex justify-end gap-3">
        <button
          onClick={() => setShowDeleteModal(false)}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>

        <button
          onClick={() => {
            alert("Delete UI working! Backend integration comes later.");
            setShowDeleteModal(false);
            navigate("/dashboard");
          }}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default NoteDetailsPage;
