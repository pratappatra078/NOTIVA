import { Link } from "react-router-dom";

import ThemeToggle from "./ThemeToggle";

export default function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
            <header className="flex items-center justify-between px-6 py-5">
                <Link to="/" className="text-2xl font-bold tracking-tight">
                    NOTI<span className="text-indigo-500">VA</span>
                </Link>
                <ThemeToggle />
            </header>

            <main className="flex flex-1 items-center justify-center px-4 pb-16">
                <div className="w-full max-w-md">
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>

                        <div className="mt-6">{children}</div>
                    </div>

                    {footer && (
                        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
                            {footer}
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
