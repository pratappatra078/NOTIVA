import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    AUTH_EXPIRED_EVENT,
    clearStoredToken,
    getStoredToken,
    setStoredToken,
} from "../services/api";
import { getCurrentUser, loginUser } from "../services/auth.api";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore the session on a hard refresh when a token is still stored.
    useEffect(() => {
        let cancelled = false;

        const restoreSession = async () => {
            const token = getStoredToken();

            if (!token) {
                if (!cancelled) setLoading(false);
                return;
            }

            try {
                const { data } = await getCurrentUser();

                if (!cancelled) setUser(data.user);
            } catch {
                clearStoredToken();

                if (!cancelled) setUser(null);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);

    // The axios interceptor broadcasts this when a token expires mid-session.
    useEffect(() => {
        const handleExpired = () => {
            clearStoredToken();
            setUser(null);
        };

        window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);

        return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    }, []);

    const login = useCallback(async (email, password) => {
        const { data } = await loginUser({ email, password });

        setStoredToken(data.token);
        setUser(data.user);

        return data.user;
    }, []);

    const logout = useCallback(() => {
        clearStoredToken();
        setUser(null);
    }, []);

    const refreshUser = useCallback(async () => {
        const { data } = await getCurrentUser();
        setUser(data.user);
        return data.user;
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            isAuthenticated: Boolean(user),
            login,
            logout,
            refreshUser,
        }),
        [user, loading, login, logout, refreshUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
