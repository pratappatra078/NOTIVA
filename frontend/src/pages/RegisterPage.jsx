import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  Globe,
} from "lucide-react";
import api from "../services/api";
import BrandLogo, { BrandMark } from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const todayIso = new Date().toISOString().split("T")[0];

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!dateOfBirth) {
      setError("Please select your date of birth.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter carefully.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        name: name.trim(),
        email,
        password,
        dateOfBirth,
      });

      alert(response.data.message);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-100/70 via-zinc-50 to-indigo-100/70 px-5 py-6 text-zinc-900 transition-colors duration-200 sm:px-8 sm:py-8 dark:from-[#0c0816] dark:via-[#09090b] dark:to-[#080d1a] dark:text-white">
      {/* Glossy Ambient Mesh Orbs & Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#c4b5fd_1px,transparent_1px)] bg-[size:26px_26px] opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_40%,transparent_100%)] dark:bg-[radial-gradient(#3f3f46_1px,transparent_1px)] dark:opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/35 blur-[120px] dark:bg-violet-600/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 right-1/4 h-96 w-96 translate-x-1/3 translate-y-1/3 rounded-full bg-fuchsia-400/25 blur-[130px] dark:bg-fuchsia-600/20"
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

      {/* Larger Glossy Signup Panel */}
      <main className="relative z-10 mx-auto my-8 w-full max-w-2xl">
        <div className="relative rounded-3xl bg-gradient-to-br from-white/90 via-violet-300/50 to-white/70 p-[1.5px] shadow-[0_24px_60px_-15px_rgba(109,40,217,0.22),0_8px_24px_-10px_rgba(0,0,0,0.1)] dark:from-white/25 dark:via-violet-500/35 dark:to-white/10 dark:shadow-[0_28px_70px_-15px_rgba(0,0,0,0.85)]">
          <div className="relative overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-gradient-to-b from-white/80 via-white/65 to-white/55 p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-10 lg:p-11 dark:from-white/[0.09] dark:via-[#141419]/85 dark:to-[#0d0d12]/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            {/* Specular Gloss Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-20 h-48 w-80 rotate-12 rounded-full bg-gradient-to-r from-white/70 via-white/30 to-transparent blur-xl dark:from-white/15 dark:via-white/5"
            />

            {/* Header with Connect With Us Banner */}
            <div className="relative flex flex-col items-start justify-between gap-4 border-b border-zinc-200/70 pb-7 sm:flex-row sm:items-center dark:border-white/10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/90 bg-violet-100/80 px-3 py-1 text-xs font-semibold text-violet-700 backdrop-blur dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300">
                  <Sparkles size={13} />
                  Connect with us
                </span>

                <h1 className="mt-3.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  Create your NOTIVA account
                </h1>
                <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300/80">
                  Connect with us and start organizing your thoughts in a calm,
                  private workspace.
                </p>
              </div>

              <div className="hidden shrink-0 rounded-2xl border border-white/90 bg-white/75 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_8px_20px_-6px_rgba(124,58,237,0.3)] backdrop-blur-md sm:inline-flex dark:border-white/20 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <BrandMark size={42} />
              </div>
            </div>

            {/* Expanded 2-Column Signup Form */}
            <form onSubmit={handleRegister} className="relative mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="register-name"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                  >
                    Full name
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                    <User
                      size={17}
                      className="shrink-0 text-zinc-500 dark:text-zinc-400"
                    />
                    <input
                      id="register-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoComplete="name"
                      placeholder="Your full name"
                      className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                {/* Date of Birth */}
                <div>
                  <label
                    htmlFor="register-dob"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                  >
                    Date of birth
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                    <Calendar
                      size={17}
                      className="shrink-0 text-zinc-500 dark:text-zinc-400"
                    />
                    <input
                      id="register-dob"
                      type="date"
                      value={dateOfBirth}
                      max={todayIso}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      required
                      className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="register-email"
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
                    id="register-email"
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

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="register-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                    >
                      Password
                    </label>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      Min 8 chars
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                    <Lock
                      size={17}
                      className="shrink-0 text-zinc-500 dark:text-zinc-400"
                    />
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="rounded-md p-1 text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Re-enter Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="register-confirm-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
                    >
                      Re-enter password
                    </label>
                    {confirmPassword.length > 0 && (
                      <span
                        className={`font-mono text-[11px] font-medium ${
                          passwordsMatch
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {passwordsMatch ? "Matched" : "Mismatch"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md transition focus-within:border-violet-500 focus-within:bg-white/90 focus-within:ring-3 focus-within:ring-violet-500/20 dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:focus-within:border-violet-400 dark:focus-within:bg-white/[0.09]">
                    <Lock
                      size={17}
                      className="shrink-0 text-zinc-500 dark:text-zinc-400"
                    />
                    <input
                      id="register-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      className="w-full bg-transparent py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirmed password"
                          : "Show confirmed password"
                      }
                      className="rounded-md p-1 text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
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
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Connect With Us & Sign In Strip */}
            <div className="relative mt-7 flex flex-col items-center justify-between gap-4 border-t border-zinc-200/70 pt-6 sm:flex-row dark:border-white/10">
              <p className="text-sm text-zinc-600 dark:text-zinc-300/80">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-300 dark:hover:text-violet-200"
                >
                  Sign in
                </Link>
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Connect with us:
                </span>
                <Link
                  to="/#features"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/60 px-2.5 py-1 transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                >
                  <Globe size={12} className="text-violet-500" />
                  Explore NOTIVA
                </Link>
                <Link
                  to="/#faq"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/60 px-2.5 py-1 transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                >
                  <MessageCircle size={12} className="text-violet-500" />
                  Support FAQ
                </Link>
              </div>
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

export default RegisterPage;
