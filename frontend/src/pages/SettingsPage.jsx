
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Palette,
  Bell,
  Shield,
} from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";

function SettingsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      <div className="mx-auto max-w-4xl">

        <header className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to workspace
          </Link>

          <BrandLogo size={28} textClassName="text-base" />
        </header>

        <section className="mt-12">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your account and preferences.
          </p>

          {/* Profile */}
          <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
            <div className="flex items-center gap-3">
              <User className="text-violet-400" />
              <h2 className="text-lg font-semibold">Profile</h2>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm text-zinc-600 dark:text-zinc-400">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-lg border border-zinc-300 bg-transparent px-4 py-3 outline-none focus:border-violet-500 dark:border-zinc-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-600 dark:text-zinc-400">
                  Email Address
                </label>
                <div className="flex items-center gap-3 rounded-lg border border-zinc-300 px-4 dark:border-zinc-700">
                  <Mail size={17} className="text-zinc-500" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="w-full bg-transparent py-3 outline-none"
                  />
                </div>
              </div>

              <button className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500">
                Save Profile
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
            <div className="flex items-center gap-3">
              <Palette className="text-violet-600 dark:text-violet-400" />
              <h2 className="text-lg font-semibold">Preferences</h2>
            </div>

            <div className="mt-6 flex items-center justify-between border-b border-zinc-200 pb-5 dark:border-zinc-800">
              <div>
                <p className="font-medium">Appearance</p>
                <p className="mt-1 text-sm text-zinc-500">
                  Switch between day and night mode.
                </p>
              </div>
              <ThemeToggle showLabel />
            </div>

            <div className="flex items-center justify-between pt-5">
              <div>
                <p className="font-medium">Notifications</p>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage notification preferences.
                </p>
              </div>
              <Bell className="text-zinc-500" />
            </div>
          </div>

          {/* Security */}
          <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
            <div className="flex items-center gap-3">
              <Shield className="text-violet-600 dark:text-violet-400" />
              <h2 className="text-lg font-semibold">Security</h2>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">Password</p>
                <p className="mt-1 text-sm text-zinc-500">
                  Keep your account secure.
                </p>
              </div>
              <button className="flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
                <Lock size={16} />
                Change
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SettingsPage;
