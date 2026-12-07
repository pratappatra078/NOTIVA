
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  ArrowLeft,
  Trash2,
  RotateCcw,
} from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

function TrashPage() {
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [deletedNotes, setDeletedNotes] = useState([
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
  ]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEmptyTrashModal , setShowEmptyTrashModal] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to workspace
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <BrandLogo size={28} textClassName="text-base" />
          </div>
        </header>

        <section className="mt-12">
          <div className="flex items-center gap-3">
            <Trash2 className="text-red-500 dark:text-red-400" size={28} />
            <div>
              <h1 className="text-3xl font-bold">Trash</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Deleted notes stay here until permanently removed.
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between">
            <h2 className="font-semibold">Recently Deleted</h2>
            <button
              onClick={() => setShowEmptyTrashModal(true)}
              disabled={deletedNotes.length === 0}
              className="text-sm text-red-600 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:text-red-300"
            >
              Empty Trash
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {deletedNotes.length === 0 ? (
              <div className="py-16 text-center">
                <Trash2 size={40} className="mx-auto text-zinc-400 dark:text-zinc-600" />
                <h2 className="mt-4 text-xl font-semibold">
                  Your trash is empty
                </h2>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  Deleted notes will appear here.
                </p>
              </div>
            ) : (
              deletedNotes.map((note) => (
                <article
                  key={note.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none"
                >
                  <div>
                    <h3 className="font-semibold">{note.title}</h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {note.content}
                    </p>
                    <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-600">
                      {note.date}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                      setDeletedNotes((prev) =>
                        prev.filter((item) => item.id !== note.id)
                      );

                      alert("Note restored successfully!");
                    }}
                      className="flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <RotateCcw size={16} />
                      Restore
                    </button>

                    <button
                      onClick={() => {
                        setSelectedNoteId(note.id);
                        setShowDeleteModal(true);
                      }}
                      className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      Delete Permanently
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs dark:bg-black/70">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xl dark:border-zinc-700 dark:bg-[#18181b] dark:text-white">
            <h2 className="text-lg font-semibold">
              Delete Permanently?
            </h2>

            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg px-4 py-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setDeletedNotes((prev) =>
                    prev.filter((note) => note.id !== selectedNoteId)
                  );
                  setShowDeleteModal(false);
                  setSelectedNoteId(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {showEmptyTrashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs dark:bg-black/70">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xl dark:border-zinc-700 dark:bg-[#18181b] dark:text-white">
            <h2 className="text-lg font-semibold">
              Empty Entire Trash?
            </h2>

            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              All deleted notes will be permanently removed. This cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowEmptyTrashModal(false)}
                className="rounded-lg px-4 py-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setDeletedNotes([]);
                  setShowEmptyTrashModal(false);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-500"
              >
                Empty Trash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrashPage;
