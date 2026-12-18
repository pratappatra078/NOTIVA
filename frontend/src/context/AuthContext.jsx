import { useCallback, useEffect, useState } from "react";
import { getAuthConfig, getMe, getToken, removeToken, saveToken } from "../api";
import { AuthContext } from "./contexts";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authConfig, setAuthConfig] = useState({
        googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || null,
        googleDemoEnabled: !import.meta.env.VITE_GOOGLE_CLIENT_ID,
    });

    useEffect(() => {
        let active = true;

        async function init() {
            try {
                const cfg = await getAuthConfig();
                if (active) {
                    setAuthConfig((prev) => ({
                        googleClientId: cfg.googleClientId || prev.googleClientId,
                        googleDemoEnabled: Boolean(cfg.googleDemoEnabled),
                    }));
                }
            } catch {
                /* backend might still be starting */
            }

            if (!getToken()) {
                if (active) setLoading(false);
                return;
            }

            try {
                const data = await getMe();
                if (active) setUser(data.user);
            } catch {
                removeToken();
                if (active) setUser(null);
            } finally {
                if (active) setLoading(false);
            }
        }

        init();
        return () => {
            active = false;
        };
    }, []);

    const setSession = useCallback((token, userData) => {
        saveToken(token);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        removeToken();
        setUser(null);
        if (window.google?.accounts?.id) {
            window.google.accounts.id.disableAutoSelect();
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                authConfig,
                setSession,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
