
import { useState } from "react";
import {
  NotebookPen,
  LayoutDashboard,
  Trash2,
  Settings,
  Plus,
  Search,
  Pin,
  Menu,
  X,
} from "lucide-react";

function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#09090b] text-white">

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-800 bg-[#111114] p-6 transition-transform md:static md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <NotebookPen className="text-violet-500" size={25} />
            <span className="text-xl font-bold">
              NOTIVA<span className="text-violet-500">.</span>
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden">
            <X />
          </button>
        </div>

        <button className="mt-10 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-3 font-semibold hover:bg-violet-500">
          <Plus size={18} /> New Note
        </button>

        <nav className="mt-10 space-y-3">
          <button className="flex w-full items-center gap-3 rounded-lg bg-violet-500/10 px-4 py-3 text-violet-400">
            <LayoutDashboard size={19} /> All Notes
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800">
            <Pin size={19} /> Pinned
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800">
            <Trash2 size={19} /> Trash
          </button>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-zinc-400 hover:bg-zinc-800">
            <Settings size={19} /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden">
              <Menu />
            </button>
            <div>
              <h1 className="text-2xl font-bold">My Workspace</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Organize your thoughts in one place.
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2 sm:flex">
            <Search size={18} className="text-zinc-500" />
            <input
              type="text"
              placeholder="Search notes..."
              className="w-40 bg-transparent text-sm outline-none"
            />
          </div>
        </header>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">All Notes</h2>
            <span className="text-sm text-zinc-500">0 notes</span>
          </div>

          <div className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 text-center">
            <div className="rounded-2xl bg-violet-500/10 p-5 text-violet-400">
              <NotebookPen size={32} />
            </div>
            <h3 className="mt-5 text-lg font-semibold">Your workspace is empty</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Create your first note and capture your ideas.
            </p>
            <button className="mt-6 flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500">
              <Plus size={18} /> Create First Note
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
