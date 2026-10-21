import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/auth.api";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const data = new FormData(e.target);
    const name = data.get("name").trim();
    const username = data.get("username").trim();
    const email = data.get("email").trim().toLowerCase();
    const password = data.get("password");

    if (!name || !username || !email || !password) {
      return setError("All fields are required.");
    }

    try {
      setLoading(true);
      await registerUser({ name, username, email, password });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-lg dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Create Account
        </h1>

        <input name="name" placeholder="Full name" required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="username" placeholder="Username" minLength={3} maxLength={20} required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="email" type="email" placeholder="Email" required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="password" type="password" placeholder="Password" minLength={8} required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button disabled={loading} className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Already registered? <Link to="/login" className="text-indigo-500">Login</Link>
        </p>
      </form>
    </div>
  );
}
