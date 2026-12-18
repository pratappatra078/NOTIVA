import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/contexts";

const AUTH_OPTIONS = [
    {
        icon: "⚡",
        title: "Google Auto Login",
        description: "Sign in automatically with Google One Tap or one click.",
    },
    {
        icon: "🔑",
        title: "ID & Password",
        description: "Use your personal username ID or email with your password.",
    },
    {
        icon: "✉️",
        title: "Firebase Email Verification",
        description: "Verify your email via Firebase Authentication (with local code fallback in dev).",
    },
];

const SAMPLE_NOTES = [
    {
        emoji: "💡",
        title: "Ideas for tomorrow",
        body: "Sketch the new product onboarding flow and share notes with the team.",
        tag: "ideas",
    },
    {
        emoji: "📚",
        title: "SQL Study Notes",
        body: "Tables, foreign keys, and fast indexed queries keep every note reliable.",
        tag: "study",
    },
    {
        emoji: "🚀",
        title: "Weekend Roadmap",
        body: "Finish landing page polish, test email code login, and deploy.",
        tag: "roadmap",
    },
];

export default function LandingPage() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Navbar />

            <main>
                {/* Hero */}
                <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
                    <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                        Simple • Fast • SQL-backed Notes
                    </span>

                    <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl">
                        Your thoughts,{" "}
                        <span className="text-indigo-600 dark:text-indigo-400">
                            beautifully organized.
                        </span>
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
                        Capture ideas, organize notes with tags and favourites, and sign in your
                        way — with Google Auto Login, ID &amp; Password, or Email Code.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Link
                            to={isAuthenticated ? "/dashboard" : "/login"}
                            className="w-full rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 sm:w-auto"
                        >
                            {isAuthenticated ? "Open My Notes →" : "Login to Your Notes →"}
                        </Link>
                        {!isAuthenticated && (
                            <Link
                                to="/register"
                                className="w-full rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:w-auto"
                            >
                                Create Free Account
                            </Link>
                        )}
                    </div>

                    {/* Preview Window */}
                    <div className="mx-auto mt-14 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                        <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full bg-rose-400" />
                                <span className="h-3 w-3 rounded-full bg-amber-400" />
                                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                                <span className="ml-2 text-xs font-medium text-slate-400">
                                    NOTIVA Workspace
                                </span>
                            </div>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                SQL Database
                            </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            {SAMPLE_NOTES.map((note) => (
                                <div
                                    key={note.title}
                                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                                >
                                    <div className="mb-2 text-xl">{note.emoji}</div>
                                    <h3 className="font-semibold">{note.title}</h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                        {note.body}
                                    </p>
                                    <span className="mt-3 inline-block rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                                        #{note.tag}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Login options highlight */}
                <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                    <div className="mb-10 text-center">
                        <h2 className="text-2xl font-bold sm:text-3xl">
                            Three effortless ways to sign in
                        </h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                            Every account keeps its private notes securely stored in SQL.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        {AUTH_OPTIONS.map((item) => (
                            <article
                                key={item.title}
                                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="mb-3 text-3xl">{item.icon}</div>
                                <h3 className="text-lg font-semibold">{item.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    {item.description}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="border-t border-slate-200 px-6 py-7 text-center text-xs text-slate-500 dark:border-slate-800">
                © {new Date().getFullYear()} NOTIVA — React, Node.js, Express, Tailwind CSS &amp; SQL.
            </footer>
        </div>
    );
}
