import { Link,useNavigate } from "react-router-dom";
import {
  NotebookPen,
  ArrowLeft,
  Trash2,
  RotateCcw,
  Trash,
} from "lucide-react";

function TrashPage() {
  const deletedNotes = [
    {
      id: 1,
      title: "Old Project Ideas",
      content: "Some previous project concepts...",
      date: "Deleted yesterday",
    },
    {
      id: 2,
      title: "Temporary Notes",
      content: "Temporary information and reminders...",
      date: "Deleted 2 days ago",
    },
  ];

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#09090b] px-6 py-8 text-white">
      <div className="mx-auto max-w-5xl">

        <header className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to workspace
          </Link>

          <div className="flex items-center gap-2">
            <NotebookPen className="text-violet-500" />
            <span className="font-bold">NOTIVA.</span>
          </div>
        </header>

        <section className="mt-12">
          <div className="flex items-center gap-3">
            <Trash2 className="text-red-400" size={28} />
            <div>
              <h1 className="text-3xl font-bold">Trash</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Deleted notes stay here until permanently removed.
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between">
            <h2 className="font-semibold">Recently Deleted</h2>
            <button className="text-sm text-red-400 hover:text-red-300">
              Empty Trash
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {deletedNotes.map((note) => (
              <article
                key={note.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold">{note.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    {note.content}
                  </p>
                  <p className="mt-3 text-xs text-zinc-600">
                    {note.date}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                  onClick={() => {
                    alert("Restore UI working! Backend integration comes later.");
                    navigate("/dashboard");
                  }}
                  className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                  <RotateCcw size={16} />
                  Restore
                </button>

                  <button className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10">
                    <Trash size={16} />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default TrashPage;
