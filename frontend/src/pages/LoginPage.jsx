import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">

      <form className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-lg dark:bg-slate-900">

        <Link to="/" className="text-2xl font-bold text-indigo-600">NOTIVA.</Link>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back</h1>

        <p className="text-sm text-slate-500 dark:text-slate-400">Login to access your notes.</p>

        <input
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          required
          className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          required
          className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-500"
        >
          Login
        </button>

        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Don't have an account?{" "}
          <Link to="/register" className="text-indigo-500">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}