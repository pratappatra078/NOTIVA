import { Link } from 'react-router-dom'

export default function RegisterPage(){
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">

      <form className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-lg dark:bg-slate-900">
        
         <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Create Account
        </h1>
        <input name="name" placeholder="Full name" required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="username" placeholder="Username" required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="username" placeholder="Username" required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <input name="password" type="password" placeholder="Password" minLength={8} required className="w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />

        <button className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-500">
          Register
        </button>

         <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Already registered? <Link to="/login" className="text-indigo-500">Login</Link>
        </p>
      </form>
    </div>
  )
}
