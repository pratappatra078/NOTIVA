import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Lock } from "lucide-react";
import api from "../services/api";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";
import { useAuth } from "../context/AuthContex";



function LoginPage() {
  const { refreshUser } = useAuth();
  
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    // alert(response.data.message || "Login successful!");
    // navigate("/dashboard");
    await api.post("/auth/login",{email,password});
    await refreshUser();
    navigate("/dashboard");
  } catch (error) {
    setError(
      error.response?.data?.message || "Login failed."
    );
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-50 px-5 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-0 h-80 w-[32rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-[130px] dark:bg-violet-700/20"
      />
      <div className="relative z-10 w-full max-w-md">

        <div className="mb-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo size={34} textClassName="text-2xl" />
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Sign in to continue to your workspace.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email address
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-zinc-50/70 px-4 transition focus-within:border-violet-500 dark:border-zinc-700 dark:bg-transparent">
                <Mail size={18} className="text-zinc-400 dark:text-zinc-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-transparent py-3 text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-zinc-50/70 px-4 transition focus-within:border-violet-500 dark:border-zinc-700 dark:bg-transparent">
                <Lock size={18} className="text-zinc-400 dark:text-zinc-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-3 text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                />
              </div>
            </div>
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300">
              Create account
            </Link>
          </p>
        </div>

        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-white">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;
