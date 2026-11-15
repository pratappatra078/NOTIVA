
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";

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
    return <div className="p-10 text-white">Note not found.</div>;
  }

  const handleSave = (e) => {
    e.preventDefault();

    // Temporary frontend demonstration
    alert("Edit UI working! Backend integration comes later.");
    navigate(`/notes/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#09090b] px-5 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        <Link
          to={`/notes/${id}`}
          className="flex items-center gap-2 text-zinc-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to note
        </Link>

        <h1 className="mt-10 text-3xl font-bold">Edit Note</h1>

        <form onSubmit={handleSave} className="mt-8 space-y-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            required
            className="w-full border-b border-zinc-800 bg-transparent pb-4 text-2xl font-bold outline-none"
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note..."
            required
            className="min-h-[400px] w-full resize-y bg-transparent leading-8 text-zinc-300 outline-none"
          />

          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-3 font-semibold hover:bg-violet-500"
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
