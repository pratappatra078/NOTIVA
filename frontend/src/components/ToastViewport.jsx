import { useToast } from "../hooks/useToast";

const STYLES = {
    success:
        "border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100",
    error:
        "border-red-500/40 bg-red-50 text-red-900 dark:bg-red-950/60 dark:text-red-100",
    info: "border-indigo-500/40 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100",
};

export default function ToastViewport() {
    const { toasts, dismiss } = useToast();

    return (
        <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-0 sm:top-0 sm:items-end"
        >
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    role="status"
                    className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
                        STYLES[toast.type] || STYLES.info
                    }`}
                >
                    <span className="flex-1">{toast.message}</span>
                    <button
                        type="button"
                        onClick={() => dismiss(toast.id)}
                        aria-label="Dismiss notification"
                        className="rounded p-0.5 text-lg leading-none opacity-60 transition hover:opacity-100"
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
}
