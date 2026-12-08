import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  LayoutDashboard,
  Pin,
  Trash2,
  Settings,
  Plus,
  LogOut,
  Menu,
  X,
  Folder,
  Star,
  FolderPlus,
  Check,
} from "lucide-react";
import BrandLogo from "../common/BrandLogo";
import ThemeToggle from "../common/ThemeToggle";
import { useAuth } from "../../context/AuthContex";

const FOLDERS_STORAGE_KEY = "notiva-folders";

const DEFAULT_FOLDERS = [
  { id: "favorites", name: "Favorites" },
  { id: "personal", name: "Personal" },
  { id: "work", name: "Work" },
  { id: "learning", name: "Learning" },
];

function getInitialFolders() {
  if (typeof window === "undefined") return DEFAULT_FOLDERS;
  try {
    const raw = window.localStorage.getItem(FOLDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_FOLDERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to default folders if localStorage data is invalid
  }
  return DEFAULT_FOLDERS;
}

/**
 * Persistent application shell with top-to-bottom sidebar order:
 * NOTIVA -> All Notes -> New Note -> Folders (add/delete + defaults) -> Pinned -> Trash -> bottom Profile/Settings/Logout.
 */
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [folders, setFolders] = useState(getInitialFolders);
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [folderError, setFolderError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeFolder =
    location.pathname === "/dashboard" ? searchParams.get("folder") || "" : "";

  useEffect(() => {
    window.localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
  }, [folders]);

  const handleNavigate = (path) => {
    setSidebarOpen(false);
    navigate(path);
  };

  const handleAddFolder = (e) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      setFolderError("Enter a folder name.");
      return;
    }

    const exists = folders.some(
      (folder) => folder.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setFolderError("Folder already exists.");
      return;
    }

    const created = {
      id: `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: trimmed,
    };

    setFolders((prev) => [...prev, created]);
    setNewFolderName("");
    setFolderError("");
    setIsAddingFolder(false);
    handleNavigate(`/dashboard?folder=${encodeURIComponent(created.name)}`);
  };

  const handleDeleteFolder = (folderToDelete) => {
    setFolders((prev) => prev.filter((item) => item.id !== folderToDelete.id));
    if (activeFolder.toLowerCase() === folderToDelete.name.toLowerCase()) {
      navigate("/dashboard");
    }
  };

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigate("/login", { replace: true });
    }
  };

  const itemClass = (isActive) =>
    `flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-white"
    }`;

  const userInitial = (user?.name || user?.email || "U").charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-[#09090b] dark:text-white">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Persistent Sticky Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 shrink-0 flex-col border-r border-zinc-200 bg-white p-4 transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 dark:border-zinc-800 dark:bg-[#111114] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Brand Header */}
        <div className="flex items-center justify-between px-1 py-1">
          <button
            type="button"
            onClick={() => handleNavigate("/dashboard")}
            className="text-left"
          >
            <BrandLogo size={30} textClassName="text-xl" />
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 md:hidden dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Primary Workspace Navigation */}
        <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-0.5">
          {/* All Notes */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            <button
              type="button"
              onClick={() => handleNavigate("/dashboard")}
              className={itemClass(
                location.pathname === "/dashboard" && !activeFolder
              )}
            >
              <LayoutDashboard size={18} />
              All Notes
            </button>

            {/* Quick New Note Button under All Notes */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleNavigate("/notes/new")}
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                  location.pathname === "/notes/new"
                    ? "bg-violet-500 ring-2 ring-violet-400/50"
                    : "bg-violet-600 hover:bg-violet-500"
                }`}
              >
                <Plus size={18} />
                New Note
              </button>
            </div>

            {/* Folders Section */}
            <div className="pt-4">
              <div className="mb-1.5 flex items-center justify-between px-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Folders
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFolder((prev) => !prev);
                    setFolderError("");
                  }}
                  aria-label="Add folder"
                  title="Add folder"
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-violet-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-violet-400"
                >
                  <FolderPlus size={14} />
                  <span>Add</span>
                </button>
              </div>

              {isAddingFolder && (
                <form onSubmit={handleAddFolder} className="mb-2 px-1">
                  <div className="flex items-center gap-1.5 rounded-lg border border-violet-400 bg-zinc-50 px-2.5 py-1.5 dark:border-violet-500/60 dark:bg-[#09090b]">
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => {
                        setNewFolderName(e.target.value);
                        if (folderError) setFolderError("");
                      }}
                      placeholder="Folder name..."
                      maxLength={32}
                      autoFocus
                      aria-label="New folder name"
                      className="min-w-0 flex-1 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-600"
                    />
                    <button
                      type="submit"
                      aria-label="Save folder"
                      className="rounded-md bg-violet-600 p-1 text-white transition hover:bg-violet-500"
                    >
                      <Check size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingFolder(false);
                        setNewFolderName("");
                        setFolderError("");
                      }}
                      aria-label="Cancel adding folder"
                      className="rounded-md p-1 text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  {folderError && (
                    <p className="mt-1 px-1 text-[11px] text-red-600 dark:text-red-400">
                      {folderError}
                    </p>
                  )}
                </form>
              )}

              {folders.length > 0 ? (
                <div className="space-y-1">
                  {folders.map((folder) => {
                    const isSelected =
                      activeFolder.toLowerCase() === folder.name.toLowerCase();
                    const isFavorite =
                      folder.name.toLowerCase() === "favorites" ||
                      folder.id === "favorites";

                    return (
                      <div
                        key={folder.id}
                        className={`group flex items-center justify-between rounded-xl pr-1.5 transition ${
                          isSelected
                            ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleNavigate(
                              `/dashboard?folder=${encodeURIComponent(folder.name)}`
                            )
                          }
                          className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-2 text-left text-sm font-medium"
                        >
                          {isFavorite ? (
                            <Star
                              size={16}
                              className={
                                isSelected
                                  ? "shrink-0 text-amber-500"
                                  : "shrink-0 text-amber-500/80"
                              }
                            />
                          ) : (
                            <Folder size={16} className="shrink-0" />
                          )}
                          <span className="truncate">{folder.name}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteFolder(folder)}
                          aria-label={`Delete ${folder.name} folder`}
                          title={`Delete ${folder.name}`}
                          className="rounded-md p-1.5 text-zinc-400 opacity-80 transition hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 dark:text-zinc-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-zinc-200 px-3 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800">
                  <p>No folders yet</p>
                  <button
                    type="button"
                    onClick={() => setFolders(DEFAULT_FOLDERS)}
                    className="mt-1 font-medium text-violet-600 hover:underline dark:text-violet-400"
                  >
                    Restore defaults
                  </button>
                </div>
              )}
            </div>

            {/* Pinned & Trash under Folders */}
            <div className="space-y-1 pt-3">
              <NavLink
                to="/pinned"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => itemClass(isActive)}
              >
                <Pin size={18} />
                Pinned
              </NavLink>

              <NavLink
                to="/trash"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => itemClass(isActive)}
              >
                <Trash2 size={18} />
                Trash
              </NavLink>
            </div>
          </nav>
        </div>

        {/* Bottom Section: Profile, Settings, Theme & Logout */}
        <div className="mt-4 space-y-1.5 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
          {/* Profile */}
          <button
            type="button"
            onClick={() => handleNavigate("/settings")}
            className="flex w-full items-center gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-2.5 text-left transition hover:border-violet-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-violet-500/40"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
                {user?.name || "Profile"}
              </p>
              <p className="truncate text-[11px] text-zinc-500">
                {user?.email || "Manage account"}
              </p>
            </div>
          </button>

          {/* Settings */}
          <NavLink
            to="/settings"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => itemClass(isActive)}
          >
            <Settings size={18} />
            Settings
          </NavLink>

          {/* Theme Toggle */}
          <ThemeToggle
            showLabel
            className="w-full justify-start rounded-xl px-3.5 py-2.5"
          />

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Persistent Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-zinc-50/90 px-5 py-3.5 backdrop-blur-md md:hidden dark:border-zinc-800/80 dark:bg-[#09090b]/90">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 shadow-xs dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200"
          >
            <Menu size={18} />
          </button>

          <button type="button" onClick={() => handleNavigate("/dashboard")}>
            <BrandLogo size={26} textClassName="text-lg" />
          </button>

          <ThemeToggle />
        </header>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
