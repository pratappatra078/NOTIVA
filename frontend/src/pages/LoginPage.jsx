import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
    loginWithFirebase,
    loginWithPassword,
    registerWithPassword,
    sendEmailCode,
    verifyEmailCode,
} from "../api";
import GoogleLoginButton from "../components/GoogleLoginButton";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/contexts";
import {
    getSavedVerificationEmail,
    isFirebaseConfigured,
    isFirebaseVerificationCallback,
    sendFirebaseVerificationEmail,
    verifyFirebaseEmailLink,
} from "../firebase";

export default function LoginPage({ initialRegister = false }) {
    const navigate = useNavigate();
    const { isAuthenticated, setSession } = useAuth();

    const isCallback = isFirebaseConfigured && isFirebaseVerificationCallback();
    const initialSavedEmail = isCallback ? getSavedVerificationEmail() : "";

    // "password" | "email"
    const [tab, setTab] = useState(isCallback ? "email" : "password");
    const [isRegister, setIsRegister] = useState(initialRegister);

    // ID & Password form state
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Firebase Email Verification / Dev Email Code state
    const [verifyEmail, setVerifyEmail] = useState(initialSavedEmail);
    const [otpCode, setOtpCode] = useState("");
    const [verificationSent, setVerificationSent] = useState(false);
    const [awaitingEmailConfirm] = useState(isCallback && !initialSavedEmail);
    const [devCodeHint, setDevCodeHint] = useState("");

    const [loading, setLoading] = useState(Boolean(isCallback && initialSavedEmail));
    const [error, setError] = useState("");
    const [info, setInfo] = useState(
        isCallback
            ? initialSavedEmail
                ? "Verifying your email with Firebase…"
                : "Confirm your email address below to finish verifying your link."
            : ""
    );

    const finishFirebaseLink = useCallback(
        async (targetEmail) => {
            setLoading(true);
            setError("");
            setInfo("Verifying your email with Firebase…");
            try {
                const idToken = await verifyFirebaseEmailLink(targetEmail);
                const data = await loginWithFirebase(idToken);
                setSession(data.token, data.user);
                navigate("/dashboard", { replace: true });
            } catch (err) {
                setInfo("");
                setError(err.response?.data?.message || err.message || "Email verification failed.");
            } finally {
                setLoading(false);
            }
        },
        [navigate, setSession]
    );

    // Complete Firebase email link sign-in automatically when user returns from email link
    useEffect(() => {
        if (!isCallback || !initialSavedEmail) return;

        let active = true;
        verifyFirebaseEmailLink(initialSavedEmail)
            .then((idToken) => loginWithFirebase(idToken))
            .then((data) => {
                if (!active) return;
                setSession(data.token, data.user);
                navigate("/dashboard", { replace: true });
            })
            .catch((err) => {
                if (!active) return;
                setInfo("");
                setError(
                    err.response?.data?.message || err.message || "Email verification failed."
                );
                setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [isCallback, initialSavedEmail, navigate, setSession]);

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleAuthSuccess = () => {
        navigate("/dashboard", { replace: true });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");
        setLoading(true);

        try {
            const data = isRegister
                ? await registerWithPassword({ name, username, email, password })
                : await loginWithPassword({ identifier, password });

            setSession(data.token, data.user);
            handleAuthSuccess();
        } catch (err) {
            setError(err.response?.data?.message || "Authentication failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleEmailVerifySubmit = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");
        setDevCodeHint("");

        // If user opened Firebase verification link in a different browser, complete it now
        if (awaitingEmailConfirm && isFirebaseConfigured) {
            await finishFirebaseLink(verifyEmail.trim());
            return;
        }

        setLoading(true);
        try {
            if (isFirebaseConfigured) {
                await sendFirebaseVerificationEmail(verifyEmail.trim());
                setVerificationSent(true);
                setInfo(`Verification email sent to ${verifyEmail.trim()}. Click the link in your inbox to sign in.`);
            } else {
                const data = await sendEmailCode(verifyEmail.trim());
                setVerificationSent(true);
                setInfo(data.message);
                if (data.devCode) {
                    setDevCodeHint(data.devCode);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Could not send verification email.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyDevCode = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await verifyEmailCode({ email: verifyEmail.trim(), code: otpCode });
            setSession(data.token, data.user);
            handleAuthSuccess();
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired code.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Navbar />

            <main className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold">
                            {tab === "email"
                                ? "Email Verification"
                                : isRegister
                                  ? "Create your NOTIVA account"
                                  : "Welcome back"}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Access your personal notes stored in SQL.
                        </p>
                    </div>

                    {/* Google Auto Login / Continue with Google */}
                    <GoogleLoginButton
                        autoPrompt
                        onSuccess={handleAuthSuccess}
                        onError={(msg) => setError(msg)}
                    />

                    <div className="my-5 flex items-center gap-3">
                        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            or
                        </span>
                        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                    </div>

                    {/* Method Switcher */}
                    <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                        <button
                            type="button"
                            onClick={() => {
                                setTab("password");
                                setError("");
                                setInfo("");
                            }}
                            className={`rounded-lg py-2 text-xs font-semibold transition ${
                                tab === "password"
                                    ? "bg-white text-slate-900 shadow dark:bg-slate-900 dark:text-white"
                                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            }`}
                        >
                            ID &amp; Password
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setTab("email");
                                setError("");
                                setInfo("");
                            }}
                            className={`rounded-lg py-2 text-xs font-semibold transition ${
                                tab === "email"
                                    ? "bg-white text-slate-900 shadow dark:bg-slate-900 dark:text-white"
                                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            }`}
                        >
                            Email Verify
                        </button>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mb-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                        >
                            {error}
                        </div>
                    )}

                    {info && (
                        <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                            {info}
                            {devCodeHint && (
                                <p className="mt-1 font-mono text-xs font-bold">
                                    Dev Mode Code: {devCodeHint}
                                </p>
                            )}
                        </div>
                    )}

                    {tab === "password" ? (
                        <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                            {isRegister ? (
                                <>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Ada Lovelace"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium">
                                            User ID (Username)
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="ada_01"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-medium">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@example.com"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                        />
                                    </div>
                                </>
                            ) : (
                                <div>
                                    <label className="mb-1 block text-xs font-medium">
                                        User ID or Email
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        placeholder="ada_01 or you@example.com"
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="password-input" className="mb-1 block text-xs font-medium">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password-input"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        minLength={6}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-16 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        aria-pressed={showPassword}
                                        className="absolute inset-y-0 right-2 flex items-center px-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                            >
                                {loading
                                    ? "Please wait…"
                                    : isRegister
                                      ? "Create Account"
                                      : "Sign In"}
                            </button>

                            <p className="pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                                {isRegister ? "Already have an account?" : "New to NOTIVA?"}{" "}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsRegister((v) => !v);
                                        setError("");
                                    }}
                                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    {isRegister ? "Sign in" : "Create one"}
                                </button>
                            </p>
                        </form>
                    ) : isFirebaseConfigured ? (
                        !verificationSent || awaitingEmailConfirm ? (
                            <form onSubmit={handleEmailVerifySubmit} className="space-y-3.5">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">
                                        Email Address (verified via Firebase)
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={verifyEmail}
                                        onChange={(e) => setVerifyEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                                >
                                    {loading
                                        ? "Please wait…"
                                        : awaitingEmailConfirm
                                          ? "Complete Email Verification"
                                          : "Send Verification Link"}
                                </button>
                            </form>
                        ) : (
                            <div className="space-y-3 text-center">
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Open the Firebase verification email sent to{" "}
                                    <span className="font-semibold">{verifyEmail}</span> and click
                                    the link to sign in automatically.
                                </p>
                                <div className="flex justify-center gap-4 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setVerificationSent(false);
                                            setInfo("");
                                        }}
                                        className="text-slate-500 hover:underline dark:text-slate-400"
                                    >
                                        Change email
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleEmailVerifySubmit}
                                        disabled={loading}
                                        className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        Resend email
                                    </button>
                                </div>
                            </div>
                        )
                    ) : !verificationSent ? (
                        <form onSubmit={handleEmailVerifySubmit} className="space-y-3.5">
                            <div>
                                <label className="mb-1 block text-xs font-medium">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={verifyEmail}
                                    onChange={(e) => setVerifyEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                            >
                                {loading ? "Sending code…" : "Send 6-Digit Code"}
                            </button>
                            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                                Add <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">VITE_FIREBASE_*</code> in{" "}
                                <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">frontend/.env</code> &amp;{" "}
                                <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">FIREBASE_PROJECT_ID</code> in{" "}
                                <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">backend/.env</code> for Firebase Email Verification.
                            </p>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyDevCode} className="space-y-3.5">
                            <div>
                                <label className="mb-1 block text-xs font-medium">
                                    Enter 6-Digit Code sent to {verifyEmail}
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="\d{6}"
                                    maxLength={6}
                                    required
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                                    placeholder="123456"
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || otpCode.length !== 6}
                                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                            >
                                {loading ? "Verifying…" : "Verify & Sign In"}
                            </button>

                            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setVerificationSent(false);
                                        setOtpCode("");
                                        setInfo("");
                                        setDevCodeHint("");
                                    }}
                                    className="hover:underline"
                                >
                                    Change email
                                </button>
                                <button
                                    type="button"
                                    onClick={handleEmailVerifySubmit}
                                    disabled={loading}
                                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    Resend code
                                </button>
                            </div>
                        </form>
                    )}

                    <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        <Link to="/" className="hover:underline">
                            ← Back to landing page
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}
