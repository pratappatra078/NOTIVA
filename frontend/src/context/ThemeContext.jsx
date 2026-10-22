import { useCallback, useEffect, useMemo, useState } from "react";

import { ThemeContext, THEME_STORAGE_KEY, THEMES } from "./theme-context";

const getInitialTheme = () => {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return THEMES.includes(stored) ? stored : "system";
    } catch {
        return "system";
    }
};

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);
    const [isDark, setIsDark] = useState(false);

    // Applies the theme to <html> and keeps it in sync with the OS preference
    // while the "system" option is selected.
    useEffect(() => {
        const root = document.documentElement;
        const media = window.matchMedia("(prefers-color-scheme: dark)");

        const applyTheme = () => {
            const dark = theme === "dark" || (theme === "system" && media.matches);

            root.classList.toggle("dark", dark);
            root.style.colorScheme = dark ? "dark" : "light";
            setIsDark(dark);

            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) {
                meta.setAttribute("content", dark ? "#0f172a" : "#f8fafc");
            }
        };

        applyTheme();

        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            /* ignore */
        }

        if (theme === "system") {
            media.addEventListener("change", applyTheme);
        }

        return () => {
            media.removeEventListener("change", applyTheme);
        };
    }, [theme]);

    const cycleTheme = useCallback(() => {
        setTheme((current) =>
            current === "light" ? "dark" : current === "dark" ? "system" : "light"
        );
    }, []);

    const value = useMemo(
        () => ({ theme, setTheme, cycleTheme, isDark, themes: THEMES }),
        [theme, cycleTheme, isDark]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export default ThemeProvider;
