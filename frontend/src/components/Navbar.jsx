import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import ThemeToggle from "./ThemeToggle";
import Button from "./ui/Button";

function Logo() {
    return (
        <Link to="/dashboard" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            NOTI<span className="text-indigo-500">VA</span>
        </Link>
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
    };

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-6">
                    <Logo />

                    <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) =>
                                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                }`
                            }
                        >
                            Notes
                        </NavLink>
                    </nav>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <ThemeToggle />

                    {user && (
                        <div className="hidden items-center gap-3 border-l border-slate-200 pl-3 dark:border-slate-800 md:flex">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {user.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    @{user.username}
                                </p>
                            </div>
                            <Button variant="secondary" size="sm" onClick={handleLogout}>
                                Log out
                            </Button>
                        </div>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        className="md:hidden"
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        Menu
                    </Button>
                </div>
            </div>

            {menuOpen && (
                <div
                    id="mobile-menu"
                    className="border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-800"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {user?.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {user?.email}
                            </p>
                        </div>
                        <Button variant="secondary" size="sm" onClick={handleLogout}>
                            Log out
                        </Button>
                    </div>
                </div>
            )}
        </header>
    );
}
