import { Link } from "react-router-dom";

import ThemeToggle from "../components/ThemeToggle";
import { useAuth } from "../hooks/useAuth";

// Features of the 
const features = [
  {
    icon: "✍️",
    title: "Capture your thoughts",
    description: "Write down ideas,notes,and important moments in seconds.",
  },
  {
    icon: "🗂️",
    title: "Stay organized",
    description:
      "Keep your notes organized and easy to find whenever you need them .",
  },
  {
    icon: "🔒",
    title: "Your notes,private",
    description: "Sign in to access your personal workspace and notes.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">

      {/* navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        {/* notiva text */}
        <Link to="/" className="text-2xl font-bold tracking-tight">{" "}NOTI <span className="text-indigo-400">VA</span>{" "}
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400"
              >
                Dashboard
              </Link>
            ) : (
              <>
                {/* login button */}
                <Link
                  to={"/login"}
                  className="rounded-lg px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:text-white"
                >
                  {" "}Login{" "}
                </Link>

                {/* Get Started text  */}
                <Link
                  to={"/register"}
                  className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main>
        <section className="mx-auto flex max-w-7xl flex-col items-center px-6 pb-20 pt-24 text-center sm:pt-32">
          <span className="mb-6 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-sm text-indigo-300">
            {" "}
            Your personal space for ideas{" "}
          </span>

          <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {" "}
            Your thoughts,
            <span className="block text-indigo-400">
              {" "}
              beautifully organized.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            {" "}
            Capture ideas, organize your notes, and focus on what matters.
            Welcome to a simpler way to think with NOTIVA.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            {/* Start taking notes  */}
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="rounded-xl bg-indigo-500 px-7 py-3.5 font-semibold hover:bg-indigo-400"
            >
              {isAuthenticated ? "Open your notes →" : "Start Taking Notes →"}{" "}
            </Link>

            {/* sign in button  */}
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="rounded-xl border border-slate-700 px-7 py-3.5 font-semibold hover:bg-slate-900"
            >
              {" "}
              {isAuthenticated ? "Dashboard" : "Sign In"}{" "}
            </Link>
          </div>

          <div className="mt-16 w-full max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center gap-2 border-b border-slate-800 pb-4">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-400" />

              <span className="ml-3 text-sm text-slate-400">
                {" "}
                Your workspace{" "}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {" "}
              {[
                "Ideas for tomorrow",
                "DBMS Study Notes",
                "Project Roadmap",
              ].map((title, index) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                >
                  <div className="mb-4 text-xl">
                    {" "}
                    {["💡", "📚", "🚀"][index]}{" "}
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {" "}
                    Your ideas and important notes, all in one place.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features  */}
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              {" "}
              Everything you need to think clearly
            </h2>
            <p className="mt-4 text-slate-400">
              Simple tools to keep your ideas organized.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 text-3xl">{feature.icon}</div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 leading-7 text-slate-400">
                  {" "}
                  {feature.description}{" "}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Footer  */}
      <footer className="border-t border-slate-800 px-6 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} NOTIVA. Your thoughts, beautifully
        organized.
      </footer>
    </div>
  );
}