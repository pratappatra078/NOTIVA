import { useEffect } from "react";

import Button from "./ui/Button";

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = "Delete",
    cancelLabel = "Cancel",
    loading = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onCancel?.();
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel?.();
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-description"
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <h2
                    id="confirm-dialog-title"
                    className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                    {title}
                </h2>

                <p
                    id="confirm-dialog-description"
                    className="mt-2 text-sm text-slate-600 dark:text-slate-400"
                >
                    {description}
                </p>

                <div className="mt-6 flex justify-end gap-2">
                    <Button variant="secondary" onClick={onCancel} disabled={loading}>
                        {cancelLabel}
                    </Button>
                    <Button
                        variant="danger"
                        onClick={onConfirm}
                        loading={loading}
                        autoFocus
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}
