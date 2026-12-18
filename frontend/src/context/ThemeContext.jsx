import { useEffect, useState } from "react";
import { ThemeContext } from "./contexts";

const THEME_KEY = "notiva_theme";

export function ThemeProvider({ children }) {
    const [dark, setDark] = useState(() => {
        try {
            const saved = localStorage.getItem(THEME_KEY);
            if (saved) return saved === "dark";
            return window.matchMedia("(prefers-color-scheme: dark)").matches;
        } catch {
            return true;
        }
    });

    useEffect(() => {
        document.documentElement.classList.toggle("dark", dark);
        try {
            localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
        } catch {
            /* ignore */
        }
    }, [dark]);

    const toggleTheme = () => setDark((prev) => !prev);

    return (
        <ThemeContext.Provider value={{ dark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
