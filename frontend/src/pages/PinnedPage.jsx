
import { Link } from "react-router-dom";
import { ArrowLeft, Pin } from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";
import NoteCard from "../components/common/NoteCard";

function PinnedPage() {
  const pinnedNotes = [
    {
      id: 1,
      title: "Important Goals",
      content: "Complete NOTIVA and prepare for product-based company interviews.",
      tag: "Personal",
      date: "Today",
    },
    {
      id: 2,
      title: "DSA Roadmap",
      content: "Practice arrays, graphs, dynamic programming and trees.",
      tag: "Learning",
      date: "Yesterday",
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div className="mx-auto max-w-6xl">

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
            <Pin className="text-violet-600 dark:text-violet-400" size={28} />
            <div>
              <h1 className="text-3xl font-bold">Pinned Notes</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Keep your most important notes within reach.
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between">
            <h2 className="font-semibold">Your Pinned Notes</h2>
            <span className="text-sm text-zinc-500">
              {pinnedNotes.length} notes
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pinnedNotes.map((note) => (
              <NoteCard
                key={note.id}
                id={note.id}
                title={note.title}
                content={note.content}
                tag={note.tag}
                date={note.date}
                pinned={true}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default PinnedPage;
