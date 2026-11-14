
import { Link } from "react-router-dom";
import {
  NotebookPen,
  ArrowRight,
  ShieldCheck,
  Cloud,
  Search,
  Tag,
  Check,
  Menu,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Private by Design",
    description: "Keep your personal thoughts secure and accessible only to you.",
  },
  {
    icon: Search,
    title: "Find Anything",
    description: "Quickly search and organize your notes without wasting time.",
  },
  {
    icon: Tag,
    title: "Stay Organized",
    description: "Use tags, colors and pinned notes to manage everything.",
  },
  {
    icon: Cloud,
    title: "Access Anywhere",
    description: "A seamless workspace for all your important ideas.",
  },
];

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white">

      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-violet-600 p-2">
            <NotebookPen size={22} />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            NOTIVA<span className="text-violet-500">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a href="#features" className="transition hover:text-white">Features</a>
          <a href="#about" className="transition hover:text-white">About</a>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            to="/login"
            className="text-sm text-zinc-300 transition hover:text-white"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-violet-200"
          >
            Get Started
          </Link>
        </div>

        <button className="md:hidden" aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      {/* Hero */}
      <main>
        <section className="relative overflow-hidden px-6 pb-24 pt-20 text-center md:pt-28">

          <div className="pointer-events-none absolute left-1/2 top-10 -z-0 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-700/20 blur-[120px]" />

          <div className="relative mx-auto max-w-4xl">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
              <Sparkles size={15} />
              Your thoughts deserve a better space
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl md:text-7xl">
              Think clearly.
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Write freely.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-zinc-400 md:text-lg">
              A simple, powerful and private space to capture your ideas,
              organize your thoughts and turn inspiration into action.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500"
              >
                Start Writing Free
                <ArrowRight size={19} />
              </Link>

              <a
                href="#features"
                className="rounded-xl border border-zinc-700 px-7 py-4 font-semibold text-zinc-300 transition hover:border-zinc-500 hover:text-white"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto mt-20 max-w-5xl">
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-3 shadow-2xl shadow-violet-950/30 md:p-5">

              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <NotebookPen className="text-violet-400" size={20} />
                  <span className="font-semibold">My Workspace</span>
                </div>
                <span className="text-xs text-zinc-500">Your personal space</span>
              </div>

              <div className="grid gap-4 py-5 text-left sm:grid-cols-2 md:grid-cols-3">

                <div className="rounded-xl border border-zinc-800 bg-[#18181b] p-5">
                  <span className="text-xs text-violet-400">PERSONAL</span>
                  <h3 className="mt-4 font-semibold">Ideas for tomorrow</h3>
                  <p className="mt-2 text-sm text-zinc-500">
                    Every great idea starts with a single thought...
                  </p>
                  <p className="mt-6 text-xs text-zinc-600">Edited recently</p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#18181b] p-5">
                  <span className="text-xs text-emerald-400">WORK</span>
                  <h3 className="mt-4 font-semibold">Project roadmap</h3>
                  <p className="mt-2 text-sm text-zinc-500">
                    Planning, development and future goals...
                  </p>
                  <p className="mt-6 text-xs text-zinc-600">Edited yesterday</p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#18181b] p-5 sm:col-span-2 md:col-span-1">
                  <span className="text-xs text-amber-400">IMPORTANT</span>
                  <h3 className="mt-4 font-semibold">Daily journal</h3>
                  <p className="mt-2 text-sm text-zinc-500">
                    Record your thoughts and everyday progress...
                  </p>
                  <p className="mt-6 text-xs text-zinc-600">Edited today</p>
                </div>

              </div>
            </div>
            <p className="mt-4 text-xs text-zinc-600">
              A preview of your future workspace
            </p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-zinc-800/70 px-6 py-24">
          <div className="mx-auto max-w-6xl">

            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
                Features
              </p>
              <h2 className="mt-4 text-3xl font-bold md:text-4xl">
                Everything your ideas need.
              </h2>
              <p className="mt-4 text-zinc-400">
                Less distraction. More creation. Everything in one place.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 transition hover:-translate-y-1 hover:border-violet-500/50"
                  >
                    <div className="mb-5 inline-flex rounded-xl bg-violet-500/10 p-3 text-violet-400">
                      <Icon size={24} />
                    </div>

                    <h3 className="text-lg font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="px-6 py-20 text-center">
          <div className="mx-auto max-w-3xl rounded-3xl border border-zinc-800 bg-[#111114] px-7 py-14">
            <h2 className="text-3xl font-bold">
              Your mind is full of ideas.
              <br />
              Give them a home.
            </h2>

            <p className="mt-5 text-zinc-400">
              Start organizing your thoughts with NOTIVA.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold transition hover:bg-violet-500"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} NOTIVA. All rights reserved.</p>
          <p>Made for thinkers and creators.</p>
        </div>
      </footer>

    </div>
  );
}

export default LandingPage;
