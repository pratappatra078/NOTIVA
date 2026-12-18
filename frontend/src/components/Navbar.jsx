import { Link } from "react-router-dom";
import { useAuth, useTheme } from "../context/contexts";

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { dark, toggleTheme } = useTheme();

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
                    <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
                    <span>
                        NOTI<span className="text-indigo-500">VA</span>
                    </span>
                </Link>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        {dark ? "☀️ Light" : "🌙 Dark"}
                    </button>

                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/dashboard"
                                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline-block"
                            >
                                My Notes
                            </Link>
                            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 md:flex">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span>{user?.name || user?.email}</span>
                            </div>
                            <button
                                type="button"
                                onClick={logout}
                                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}
