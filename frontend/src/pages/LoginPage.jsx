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
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-100/70 via-zinc-50 to-indigo-100/70 px-5 py-6 text-zinc-900 transition-colors duration-200 sm:px-8 sm:py-8 dark:from-[#0c0816] dark:via-[#09090b] dark:to-[#080d1a] dark:text-white">
      {/* Glossy Ambient Mesh Orbs & Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#c4b5fd_1px,transparent_1px)] bg-[size:26px_26px] opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_40%,transparent_100%)] dark:bg-[radial-gradient(#3f3f46_1px,transparent_1px)] dark:opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-1/4 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/35 blur-[110px] dark:bg-violet-600/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 right-1/4 h-80 w-80 translate-x-1/3 translate-y-1/3 rounded-full bg-fuchsia-400/25 blur-[120px] dark:bg-fuchsia-600/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/25 blur-[120px] dark:bg-indigo-600/25"
      />

      {/* Glossy Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/75 bg-white/55 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_-10px_rgba(24,24,27,0.12)] backdrop-blur-xl dark:border-white/12 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_30px_-12px_rgba(0,0,0,0.7)]">
        <Link to="/" className="inline-flex items-center">
          <BrandLogo size={34} textClassName="text-xl" />
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/70 px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition hover:bg-white/95 hover:text-zinc-950 dark:border-white/15 dark:bg-white/[0.07] dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:hover:bg-white/[0.12] dark:hover:text-white"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <ThemeToggle className="border-white/80 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
        </div>
      </header>

      {/* Glossy Glassmorphic Sign-In Card */}
      <main className="relative z-10 mx-auto my-8 w-full max-w-[450px]">
        <div className="relative rounded-3xl bg-gradient-to-br from-white/90 via-violet-300/50 to-white/70 p-[1.5px] shadow-[0_24px_60px_-15px_rgba(109,40,217,0.22),0_8px_24px_-10px_rgba(0,0,0,0.1)] dark:from-white/25 dark:via-violet-500/35 dark:to-white/10 dark:shadow-[0_28px_70px_-15px_rgba(0,0,0,0.85)]">
          <div className="relative overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-gradient-to-b from-white/80 via-white/65 to-white/55 p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-9 dark:from-white/[0.09] dark:via-[#141419]/85 dark:to-[#0d0d12]/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            {/* Specular Gloss Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-20 h-44 w-72 rotate-12 rounded-full bg-gradient-to-r from-white/70 via-white/30 to-transparent blur-xl dark:from-white/15 dark:via-white/5"
            />

            {/* Emblem & Heading */}
            <div className="relative text-center">
              <div className="mx-auto inline-flex rounded-2xl border border-white/90 bg-white/75 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_8px_20px_-6px_rgba(124,58,237,0.3)] backdrop-blur-md dark:border-white/20 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <BrandMark size={40} />
              </div>

              <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300/80">
                Sign in to continue to your workspace
              </p>
            </div>

            {/* Glossy Form */}
            <form onSubmit={handleLogin} className="relative mt-8 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                >
                  Email address
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                  <Mail
                    size={17}
                    className="shrink-0 text-zinc-500 dark:text-zinc-400"
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                >
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                  <Lock
                    size={17}
                    className="shrink-0 text-zinc-500 dark:text-zinc-400"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="rounded-md p-1 text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300/80 bg-red-50/85 px-4 py-3 text-sm text-red-700 backdrop-blur-md dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_14px_30px_-8px_rgba(124,58,237,0.55)] transition hover:from-violet-500 hover:via-purple-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Card Footer Link */}
            <div className="relative mt-7 border-t border-zinc-200/70 pt-6 text-center dark:border-white/10">
              <p className="text-sm text-zinc-600 dark:text-zinc-300/80">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-300 dark:hover:text-violet-200"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Glossy Bottom Security Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 rounded-2xl border border-white/70 bg-white/45 px-4 py-3 text-xs text-zinc-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-lg sm:flex-row dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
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
