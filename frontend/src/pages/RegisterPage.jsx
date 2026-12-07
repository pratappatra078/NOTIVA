import { useState } from "react"
import { Link , useNavigate} from "react-router-dom";
import { ArrowLeft, User, Mail, Lock } from "lucide-react";
import api from "../services/api";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
const handleRegister = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    alert(response.data.message);
    navigate("/login");
  } catch (error) {
    setError(
      error.response?.data?.message || "Registration failed."
    );
  } finally {
    setLoading(false);
  }
};

  const navigate = useNavigate();
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-50 px-5 py-10 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-0 h-80 w-[32rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-[130px] dark:bg-violet-700/20"
      />
      <div className="relative z-10 w-full max-w-md">

        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo size={34} textClassName="text-2xl" />
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Start organizing your thoughts with NOTIVA.
          </p>

          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Full name
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-zinc-50/70 px-4 transition focus-within:border-violet-500 dark:border-zinc-700 dark:bg-transparent">
                <User size={18} className="text-zinc-400 dark:text-zinc-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e)=> setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-transparent py-3 text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email address
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-zinc-50/70 px-4 transition focus-within:border-violet-500 dark:border-zinc-700 dark:bg-transparent">
                <Mail size={18} className="text-zinc-400 dark:text-zinc-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e)=> setEmail(e.target.value)}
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
                  onChange={(e)=> setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full bg-transparent py-3 text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                />
              </div>
            </div>
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
            
            <button
              type="submit" 
              disabled={loading}
              
              className="w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
              >
              {loading ? "Creating Account..." : "Create Account"} 
            </button>
              </form>

          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300">
              Sign in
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

export default RegisterPage;
