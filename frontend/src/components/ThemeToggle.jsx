import { useTheme } from "../hooks/useTheme";

const LABELS = {
    light: "☀️",
    dark: "🌙",
    system: "💻",
};

const NAMES = {
    light: "Light",
    dark: "Dark",
    system: "System",
};

export default function ThemeToggle({ className = "" }) {
    const { theme, cycleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={cycleTheme}
            title={`Theme: ${NAMES[theme]}`}
            aria-label={`Current theme: ${NAMES[theme]}. Activate to change theme.`}
            className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${className}`}
        >
            <span aria-hidden="true">{LABELS[theme]}</span>
            <span className="hidden sm:inline">{NAMES[theme]}</span>
        </button>
    );
}
