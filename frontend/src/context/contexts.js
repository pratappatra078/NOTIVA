import { createContext, useContext } from "react";

export const AuthContext = createContext(null);
export const ThemeContext = createContext(null);

export function useAuth() {
    return useContext(AuthContext);
}

export function useTheme() {
    return useContext(ThemeContext);
}
