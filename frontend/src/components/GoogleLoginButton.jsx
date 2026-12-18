import { useEffect, useRef, useState } from "react";
import { loginWithFirebase, loginWithGoogle } from "../api";
import { useAuth } from "../context/contexts";
import { isFirebaseConfigured, signInWithGoogleFirebase } from "../firebase";

function GoogleIcon() {
    return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
        </svg>
    );
}

/**
 * Google Sign-In with 3 modes:
 * 1. Google Identity Services (One Tap Auto Login + button) when GOOGLE_CLIENT_ID is set.
 * 2. Real Firebase Google Sign-In popup when Firebase is configured.
 * 3. Local Demo fallback only when neither is configured.
 */
export default function GoogleLoginButton({ onSuccess, onError, autoPrompt = true }) {
    const { authConfig, setSession } = useAuth();
    const buttonRef = useRef(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const clientId = authConfig.googleClientId;
        if (!clientId) return;

        let cancelled = false;

        function initGoogle() {
            if (cancelled || !window.google?.accounts?.id) return;

            window.google.accounts.id.initialize({
                client_id: clientId,
                auto_select: true, // Enables Google Auto Login when a Google session is active
                cancel_on_tap_outside: false,
                callback: async (response) => {
                    if (!response?.credential) return;
                    setLoading(true);
                    try {
                        const data = await loginWithGoogle({ credential: response.credential });
                        setSession(data.token, data.user);
                        onSuccess?.(data.user);
                    } catch (err) {
                        onError?.(err.response?.data?.message || "Google sign-in failed.");
                    } finally {
                        setLoading(false);
                    }
                },
            });

            if (buttonRef.current) {
                buttonRef.current.innerHTML = "";
                window.google.accounts.id.renderButton(buttonRef.current, {
                    theme: "outline",
                    size: "large",
                    width: buttonRef.current.offsetWidth || 340,
                    text: "continue_with",
                });
            }

            if (autoPrompt) {
                window.google.accounts.id.prompt();
            }
        }

        if (window.google?.accounts?.id) {
            initGoogle();
        } else {
            const existing = document.querySelector('script[data-google-gsi="true"]');
            if (existing) {
                existing.addEventListener("load", initGoogle);
            } else {
                const script = document.createElement("script");
                script.src = "https://accounts.google.com/gsi/client";
                script.async = true;
                script.defer = true;
                script.dataset.googleGsi = "true";
                script.onload = initGoogle;
                document.head.appendChild(script);
            }
        }

        return () => {
            cancelled = true;
        };
    }, [authConfig.googleClientId, autoPrompt, onError, onSuccess, setSession]);

    const handleFirebaseGoogleLogin = async () => {
        setLoading(true);
        try {
            const idToken = await signInWithGoogleFirebase();
            const data = await loginWithFirebase(idToken);
            setSession(data.token, data.user);
            onSuccess?.(data.user);
        } catch (err) {
            if (err?.code === "auth/operation-not-allowed") {
                onError?.(
                    "Enable 'Google' in Firebase Console -> Authentication -> Sign-in method."
                );
            } else if (err?.code !== "auth/popup-closed-by-user") {
                onError?.(err.response?.data?.message || err.message || "Google sign-in failed.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDemoGoogleLogin = async () => {
        setLoading(true);
        try {
            const data = await loginWithGoogle({
                demo: true,
                email: "demo.google@notiva.local",
                name: "Google Demo User",
            });
            setSession(data.token, data.user);
            onSuccess?.(data.user);
        } catch (err) {
            onError?.(err.response?.data?.message || "Google demo sign-in failed.");
        } finally {
            setLoading(false);
        }
    };

    if (authConfig.googleClientId) {
        return (
            <div className="space-y-1.5">
                <div ref={buttonRef} className="flex min-h-[44px] w-full justify-center" />
                {loading && (
                    <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                        Signing in with Google…
                    </p>
                )}
            </div>
        );
    }

    if (isFirebaseConfigured) {
        return (
            <button
                type="button"
                onClick={handleFirebaseGoogleLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
            >
                <GoogleIcon />
                <span>{loading ? "Signing in with Google…" : "Continue with Google"}</span>
            </button>
        );
    }

    if (!authConfig.googleDemoEnabled) {
        return null;
    }

    return (
        <div className="space-y-1.5">
            <button
                type="button"
                onClick={handleDemoGoogleLogin}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
            >
                <GoogleIcon />
                <span>{loading ? "Signing in…" : "Continue with Google (Demo)"}</span>
            </button>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                Set <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">GOOGLE_CLIENT_ID</code> in{" "}
                <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">.env</code> for real Google One Tap auto-login.
            </p>
        </div>
    );
}
