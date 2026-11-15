
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, NotebookPen, Pin, Tag ,Pencil} from "lucide-react";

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

  if (!note) {
    return (
      <div className="min-h-screen bg-[#09090b] p-10 text-center text-white">
        <h1 className="text-2xl font-bold">Note not found</h1>
        <Link to="/dashboard" className="mt-5 inline-block text-violet-400">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] px-5 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-white">
            <ArrowLeft size={18} /> Back to workspace
          </Link>
          <NotebookPen className="text-violet-500" />
        </header>

        <article className="mt-14">
          <div className="flex items-center gap-3 text-sm text-zinc-400">
            <span className="flex items-center gap-2">
              <Tag size={15} /> {note.tag}
            </span>
            {note.pinned && <Pin size={15} className="text-violet-400" />}
            <span>{note.date}</span>
          </div>

          <h1 className="mt-7 text-4xl font-bold">{note.title}</h1>

          <button
            onClick={() => navigate(`/notes/${note.id}/edit`)}
            className="mt-6 flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-500"
            >
            <Pencil size={16} />
            Edit Note
            </button>

          <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-zinc-300">
            {note.content}
          </div>
        </article>
      </div>
    </div>
  );
}

export default NoteDetailsPage;
