import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Menu,
  X,
  Sparkles,
  ChevronDown,
  BookOpen,
  Code2,
  Layers,
  PenLine,
  CheckCircle2,
  Minus,
  Check,
  Zap,
  Clock,
  Pin,
} from "lucide-react";
import { useAuth } from "../context/AuthContex";
import BrandLogo from "../components/common/BrandLogo";
import ThemeToggle from "../components/common/ThemeToggle";
import WorkspacePreview from "../components/landing/WorkspacePreview";
import InteractiveFeatureShowcase from "../components/landing/InteractiveFeatureShowcase";

const HERO_METRICS = [
  {
    value: "5,000",
    label: "Characters per note",
    detail: "Focused capacity with live word & reading-time stats",
  },
  {
    value: "6",
    label: "Ambient note moods",
    detail: "Default, Purple, Blue, Green, Yellow & Red themes",
  },
  {
    value: "4",
    label: "Instant sort modes",
    detail: "Newest, Oldest, Title A–Z, and Title Z–A filtering",
  },
  {
    value: "100%",
    label: "Trash recovery safety",
    detail: "Soft-delete protection before permanent removal",
  },
];

const ROLE_TEMPLATES = [
  {
    id: "developers",
    label: "Developers",
    icon: Code2,
    tag: "Projects",
    colorName: "Purple Accent",
    badgeClass:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    sampleTitle: "Backend Auth & Rate-Limit Audit",
    sampleBody:
      "Verify HTTP-only cookie flags on /auth/me, validate MongoDB compound index (userId + isDeleted + updatedAt), and confirm 429 headers on auth routes.",
    readingTime: "1 min read · 26 words",
    checklist: [
      "Pin active sprint checklists to top of dashboard",
      "Filter architecture notes instantly by Projects tag",
      "Keep deprecated drafts safely in Trash for reference",
    ],
  },
  {
    id: "students",
    label: "Students",
    icon: BookOpen,
    tag: "Learning",
    colorName: "Blue Accent",
    badgeClass:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    sampleTitle: "Distributed Systems — Lecture 07",
    sampleBody:
      "Raft consensus splits leader election and log replication. Key takeaway: quorum intersection guarantees at most one leader per term.",
    readingTime: "1 min read · 22 words",
    checklist: [
      "Color-code subjects (Blue for CS, Green for Readings)",
      "Use Ctrl + Enter preview mode for distraction-free review",
      "Sort study sheets A–Z before exam week",
    ],
  },
  {
    id: "writers",
    label: "Daily Writers",
    icon: PenLine,
    tag: "Personal",
    colorName: "Green Accent",
    badgeClass:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    sampleTitle: "Morning Pages — Clarity & Craft",
    sampleBody:
      "Great writing starts before editing. Capture raw observations in a calm dark canvas, watch live word counts climb, and refine later.",
    readingTime: "1 min read · 23 words",
    checklist: [
      "Write cleanly with live character, word, and reading time",
      "Switch between Day and Night mode anytime",
      "Save drafts in a keystroke using Ctrl + S",
    ],
  },
  {
    id: "planners",
    label: "Project Leads",
    icon: Layers,
    tag: "Work",
    colorName: "Yellow Accent",
    badgeClass:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    sampleTitle: "Weekly Milestones & Priorities",
    sampleBody:
      "1. Ship landing page interactive sandbox. 2. Run static lint & production build. 3. Review Trash & Pinned edge cases before launch.",
    readingTime: "1 min read · 23 words",
    checklist: [
      "Isolate top priorities in the dedicated Pinned view",
      "Search across titles, bodies, and tags in milliseconds",
      "Protect team specs behind private account sessions",
    ],
  },
];

const COMPARISON_ROWS = [
  {
    dimension: "Capture & Formatting",
    traditional: "Slow nested folders, heavy toolbars, and distracting menus",
    notiva: "Instant blank editor with live word count, reading time & 6 moods",
  },
  {
    dimension: "Finding Old Notes",
    traditional: "Manual folder digging or generic filename guessing",
    notiva: "Real-time search across title, content & tags + 4 sort modes",
  },
  {
    dimension: "Priority Management",
    traditional: "Important checklists buried under newer drafts",
    notiva: "One-click Pin toggle + dedicated Pinned workspace view",
  },
  {
    dimension: "Accidental Deletion",
    traditional: "Permanent loss or buried version history",
    notiva: "Soft-delete Trash with instant Restore or Empty Trash control",
  },
  {
    dimension: "Keyboard Speed",
    traditional: "Mouse-heavy dialogs for saving and previewing",
    notiva: "Ctrl+S save, Ctrl+Enter live preview modal & Esc exit",
  },
];

const FAQS = [
  {
    question: "How does NOTIVA keep my notes private?",
    answer:
      "Every account uses salted bcrypt password hashing and HTTP-only cookie JWT authentication, ensuring your notes are isolated strictly to your own user-scoped workspace.",
  },
  {
    question: "What happens if I delete a note by mistake?",
    answer:
      "Deleting a note sets a soft-delete state and moves it safely to Trash first instead of erasing it immediately. You can restore it back to your workspace or permanently delete it anytime.",
  },
  {
    question: "Can I organize notes beyond plain folders?",
    answer:
      "Yes. You can tag notes by category (General, Personal, Work, Learning, Projects), assign 6 ambient color accents, pin key priorities, and sort by newest, oldest, or A–Z / Z–A.",
  },
  {
    question: "Does NOTIVA support both Day and Night themes?",
    answer:
      "Yes. Toggle between crisp Day Mode and high-contrast Obsidian Night Mode from the top navigation bar or inside Settings—your choice is saved automatically.",
  },
];

function LandingPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState("developers");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const primaryCtaPath = user ? "/dashboard" : "/register";
  const primaryCtaLabel = user ? "Open Workspace" : "Start Writing Free";

  const activeRole =
    ROLE_TEMPLATES.find((role) => role.id === selectedRoleId) ||
    ROLE_TEMPLATES[0];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 selection:bg-violet-500/20 selection:text-violet-900 dark:bg-[#09090b] dark:text-white dark:selection:bg-violet-500/30 dark:selection:text-violet-100">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-zinc-50/85 backdrop-blur-md dark:border-zinc-800/70 dark:bg-[#09090b]/85">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center">
            <BrandLogo size={36} textClassName="text-xl" />
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-400">
            <a
              href="#workspace"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Sandbox
            </a>
            <a
              href="#features"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Interactive Demo
            </a>
            <a
              href="#templates"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Use Cases
            </a>
            <a
              href="#compare"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Compare
            </a>
            <a
              href="#faq"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              FAQ
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle />

            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Open Workspace
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2 text-sm font-medium text-zinc-700 transition hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-600 dark:bg-white dark:text-black dark:hover:bg-violet-200"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-6 py-5 md:hidden dark:border-zinc-800/80 dark:bg-[#0d0d10]">
            <div className="flex flex-col gap-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {[
                { href: "#workspace", label: "Live Sandbox" },
                { href: "#features", label: "Interactive Demo" },
                { href: "#templates", label: "Use Cases" },
                { href: "#compare", label: "Why NOTIVA" },
                { href: "#faq", label: "FAQ" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-zinc-950 dark:hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <ThemeToggle showLabel className="w-full" />

              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Open Workspace
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-zinc-300 px-5 py-2.5 text-center text-sm font-medium text-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-zinc-900 px-5 py-2.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-black"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-6 pb-20 pt-14 text-center md:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#d4d4d855_1px,transparent_1px),linear-gradient(to_bottom,#d4d4d855_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_55%,transparent_100%)] dark:bg-[linear-gradient(to_right,#27272a33_1px,transparent_1px),linear-gradient(to_bottom,#27272a33_1px,transparent_1px)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 -z-10 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-[140px] dark:bg-violet-700/20"
          />

          <div className="relative mx-auto max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-xs font-medium text-violet-700 sm:text-sm dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
              <Zap size={14} />
              Fast, private &amp; keyboard-driven notes workspace
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
              Your ideas move fast.
              <br />
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-indigo-400">
                Your notes should keep up.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-zinc-600 md:text-lg md:leading-8 dark:text-zinc-400">
              NOTIVA pairs a calm, distraction-free writing surface with instant
              keyword search, 6 color moods, pinned priorities, and soft-delete
              Trash recovery—built for deep daily focus.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to={primaryCtaPath}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
              >
                {primaryCtaLabel}
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-7 py-3.5 font-semibold text-zinc-800 shadow-xs transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-[#111114]/80 dark:text-zinc-200 dark:shadow-none dark:hover:border-zinc-500 dark:hover:text-white"
              >
                Explore Interactive Demos
              </a>
            </div>

            {/* Data-Backed Hero Metrics Strip */}
            <div className="mx-auto mt-12 grid max-w-5xl gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
              {HERO_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-zinc-200/90 bg-white/90 p-4 shadow-xs backdrop-blur dark:border-zinc-800/90 dark:bg-[#111114]/90 dark:shadow-none"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-2xl font-bold tracking-tight text-violet-600 dark:text-violet-400">
                      {metric.value}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-violet-500/70" />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-white">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                    {metric.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Pane Interactive Workspace Sandbox */}
          <WorkspacePreview />
        </section>

        {/* Interactive Feature Explorer Section */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-zinc-200/80 bg-zinc-100/60 px-6 py-24 dark:border-zinc-800/70 dark:bg-[#0b0b0e]"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-400">
                Interactive Feature Lab
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                Test every core workflow right here
              </h2>
              <p className="mt-4 text-zinc-600 dark:text-zinc-400">
                Don&apos;t just read feature bullets—type in the live editor,
                trigger keyboard shortcuts, sort notes, and simulate Trash
                recovery.
              </p>
            </div>

            <InteractiveFeatureShowcase />
          </div>
        </section>

        {/* Interactive Role & Template Switcher */}
        <section
          id="templates"
          className="scroll-mt-20 border-t border-zinc-200/80 px-6 py-24 dark:border-zinc-800/70"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-400">
                  Adaptive Workspaces
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                  See how NOTIVA fits your daily flow
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {ROLE_TEMPLATES.map((role) => {
                  const Icon = role.icon;
                  const active = role.id === activeRole.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRoleId(role.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-violet-600 text-white shadow-md shadow-violet-600/20"
                          : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-zinc-700"
                      }`}
                    >
                      <Icon size={14} />
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Live Sample Note Card for Selected Role */}
              <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${activeRole.badgeClass}`}
                      >
                        {activeRole.tag}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">
                        {activeRole.colorName}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                      <Pin size={12} />
                      Pinned Example
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold text-zinc-900 dark:text-white">
                    {activeRole.sampleTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                    {activeRole.sampleBody}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 font-mono text-xs text-zinc-500 dark:border-zinc-800">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={13} />
                    {activeRole.readingTime}
                  </span>
                  <Link
                    to={primaryCtaPath}
                    className="inline-flex items-center gap-1.5 font-sans font-semibold text-violet-600 hover:text-violet-500 dark:text-violet-400"
                  >
                    Use this workflow
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Role Workflow Breakdown */}
              <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-7 dark:border-zinc-800 dark:bg-[#0e0e12]">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    <Sparkles size={13} />
                    Recommended Setup · {activeRole.label}
                  </div>
                  <h4 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-white">
                    How {activeRole.label.toLowerCase()} stay organized
                  </h4>

                  <ul className="mt-5 space-y-3.5">
                    {activeRole.checklist.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-1 shrink-0 text-violet-600 dark:text-violet-400"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-[#141418] dark:text-zinc-400">
                  Tip: Combine <strong className="text-zinc-900 dark:text-white">{activeRole.tag}</strong> filtering with <strong className="text-zinc-900 dark:text-white">Pinned Only</strong> to create an instant focus dashboard.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Matrix */}
        <section
          id="compare"
          className="scroll-mt-20 border-t border-zinc-200/80 bg-zinc-100/60 px-6 py-24 dark:border-zinc-800/70 dark:bg-[#0b0b0e]"
        >
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-400">
                Why switch
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                Built to replace bloated note apps
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none">
              <div className="grid grid-cols-1 border-b border-zinc-200 bg-zinc-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 md:grid-cols-[1fr_1.2fr_1.2fr] dark:border-zinc-800 dark:bg-[#0d0d10]">
                <div>Capability</div>
                <div className="hidden md:block">Cluttered Note Tools</div>
                <div className="hidden text-violet-600 md:block dark:text-violet-400">
                  NOTIVA Workspace
                </div>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.dimension}
                    className="grid grid-cols-1 gap-3 px-6 py-5 md:grid-cols-[1fr_1.2fr_1.2fr] md:items-center md:gap-6"
                  >
                    <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {row.dimension}
                    </div>
                    <div className="flex items-start gap-2 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                      <Minus size={14} className="mt-0.5 shrink-0 text-zinc-400" />
                      <span>{row.traditional}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs font-medium leading-5 text-zinc-800 dark:text-zinc-200">
                      <Check
                        size={15}
                        className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                      <span>{row.notiva}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-zinc-200/80 px-6 py-24 dark:border-zinc-800/70"
        >
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-400">
                FAQ
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                Frequently asked questions
              </h2>
            </div>

            <div className="mt-12 space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={faq.question}
                    className="rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#111114] dark:shadow-none dark:hover:border-zinc-700"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="text-sm font-semibold text-zinc-900 sm:text-base dark:text-white">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-zinc-500 transition-transform duration-200 dark:text-zinc-400 ${
                          isOpen
                            ? "rotate-180 text-violet-600 dark:text-violet-400"
                            : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-zinc-200/80 px-6 pb-5 pt-4 text-sm leading-6 text-zinc-600 dark:border-zinc-800/70 dark:text-zinc-400">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section id="about" className="px-6 pb-24 pt-6">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-b from-violet-50 to-white px-7 py-16 text-center shadow-xl shadow-violet-200/40 dark:border-violet-500/30 dark:from-[#171324] dark:to-[#111114] dark:shadow-2xl dark:shadow-violet-950/30">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-violet-400/20 blur-[90px] dark:bg-violet-600/20"
            />

            <div className="relative">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-violet-700 dark:text-violet-300">
                Start in 15 seconds
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Ready for a calmer, faster notes workspace?
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">
                Create your private NOTIVA account today and keep every idea
                organized with tags, color moods, pins, and instant search.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                <Link
                  to={primaryCtaPath}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white transition hover:bg-violet-500"
                >
                  {user ? "Go to My Workspace" : "Create Free Account"}
                  <ArrowRight size={18} />
                </Link>
                {!user && (
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-7 py-3.5 font-semibold text-zinc-800 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:text-white"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Footer */}
      <footer className="border-t border-zinc-200/80 bg-zinc-50 px-6 py-12 dark:border-zinc-800/80 dark:bg-[#09090b]">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo size={30} textClassName="text-lg" />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-500">
              A calm, private workspace to capture ideas, organize notes with
              tags and colors, and find anything instantly.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-500">
              <li>
                <a
                  href="#workspace"
                  className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                >
                  Live Sandbox
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                >
                  Interactive Demo
                </a>
              </li>
              <li>
                <a
                  href="#templates"
                  className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                >
                  Use Cases
                </a>
              </li>
              <li>
                <a
                  href="#compare"
                  className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                >
                  Compare
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-300">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-500">
              {user ? (
                <li>
                  <Link
                    to="/dashboard"
                    className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                  >
                    Dashboard
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      to="/register"
                      className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                    >
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="transition hover:text-zinc-950 dark:hover:text-zinc-200"
                    >
                      Sign in
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-zinc-200/80 pt-8 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800/70">
          <p>© {new Date().getFullYear()} NOTIVA. All rights reserved.</p>
          <p>Made for thinkers and creators.</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
