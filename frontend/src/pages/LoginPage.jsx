import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import { NotebookPen, ArrowLeft, Mail, Lock } from "lucide-react";
import api from "../services/api";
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
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-5 text-white">
      <div className="w-full max-w-md">

        <Link to="/" className="mb-10 flex items-center gap-2">
          <NotebookPen className="text-violet-500" size={28} />
          <span className="text-2xl font-bold">
            NOTIVA<span className="text-violet-500">.</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-8">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to continue to your workspace.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Email address
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-700 px-4">
                <Mail size={18} className="text-zinc-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-transparent py-3 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-700 px-4">
                <Lock size={18} className="text-zinc-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-3 outline-none"
                />
              </div>
            </div>
            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full rounded-lg bg-violet-600 py-3 font-semibold transition hover:bg-violet-500"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Don't have an account?{" "}
            <Link to="/register" className="text-violet-400 hover:text-violet-300">
              Create account
            </Link>
          </p>
        </div>

        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm text-zinc-500 hover:text-white">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;
