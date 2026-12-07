import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import api from "../services/api";
import BrandLogo, { BrandMark } from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";
import { useAuth } from "../context/AuthContex";

function LoginPage() {
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/login", { email, password });
      await refreshUser();
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-zinc-50 px-5 py-6 text-zinc-900 transition-colors duration-200 sm:px-8 sm:py-8 dark:bg-[#09090b] dark:text-white">
      {/* Subtle Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] bg-[size:24px_24px] opacity-60 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_45%,#000_40%,transparent_100%)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] dark:opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/20 blur-[140px] dark:bg-violet-700/20"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center">
          <BrandLogo size={34} textClassName="text-xl" />
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white/90 px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur transition hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111114]/90 dark:text-zinc-300 dark:shadow-none dark:hover:border-zinc-700 dark:hover:text-white"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Standalone Sign-In Card */}
      <main className="relative z-10 mx-auto my-8 w-full max-w-[440px]">
        <div className="rounded-3xl bg-gradient-to-b from-violet-500/25 via-zinc-200/70 to-zinc-200/60 p-[1px] shadow-2xl shadow-zinc-300/50 dark:from-violet-500/35 dark:via-zinc-800/80 dark:to-zinc-800/60 dark:shadow-black/60">
          <div className="rounded-[calc(1.5rem-1px)] bg-white/95 p-7 backdrop-blur-xl sm:p-9 dark:bg-[#111114]/95">
            {/* Emblem & Heading */}
            <div className="text-center">
              <div className="mx-auto inline-flex rounded-2xl border border-violet-200/80 bg-violet-50 p-2 shadow-sm dark:border-violet-500/25 dark:bg-violet-500/10">
                <BrandMark size={38} />
              </div>

              <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Sign in to continue to your workspace
              </p>
            </div>

            {/* Sign-In Form */}
            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
                >
                  Email address
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-zinc-300 bg-zinc-50/80 px-4 transition focus-within:border-violet-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-violet-500/15 dark:border-zinc-800 dark:bg-[#09090b] dark:focus-within:border-violet-500 dark:focus-within:bg-[#09090b]">
                  <Mail
                    size={17}
                    className="shrink-0 text-zinc-400 dark:text-zinc-500"
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
                >
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-zinc-300 bg-zinc-50/80 px-4 transition focus-within:border-violet-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-violet-500/15 dark:border-zinc-800 dark:bg-[#09090b] dark:focus-within:border-violet-500 dark:focus-within:bg-[#09090b]">
                  <Lock
                    size={17}
                    className="shrink-0 text-zinc-400 dark:text-zinc-500"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="rounded-md p-1 text-zinc-400 transition hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Footer Link inside Card */}
            <div className="mt-7 border-t border-zinc-200/80 pt-6 text-center dark:border-zinc-800/80">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Minimal Security Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 text-xs text-zinc-500 sm:flex-row">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-500" />
          Protected by encrypted HTTP-only session cookies
        </span>
        <span>© {new Date().getFullYear()} NOTIVA</span>
      </footer>
    </div>
  );
}

export default LoginPage;
