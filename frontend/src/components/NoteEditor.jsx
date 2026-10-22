import { useEffect, useState } from "react";

import Button from "./ui/Button";
import Input from "./ui/Input";

const buildInitialForm = (note) => ({
    title: note?.title ?? "",
    content: note?.content ?? "",
    tags: (note?.tags ?? []).join(", "),
});

export default function NoteEditor({ note, saving, onClose, onSubmit }) {
    // The editor is mounted fresh every time it opens, so the initial state can
    // be derived from the note without an extra render pass.
    const [form, setForm] = useState(() => buildInitialForm(note));
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !saving) onClose?.();
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [saving, onClose]);

    const handleChange = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const nextErrors = {};
        const title = form.title.trim();

        if (!title) {
            nextErrors.title = "Give your note a title.";
        } else if (title.length > 200) {
            nextErrors.title = "Titles are limited to 200 characters.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        onSubmit({
            title,
            content: form.content,
            tags: form.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
        });
    };

    const isEditing = Boolean(note);

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm sm:items-center"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) onClose?.();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="note-editor-title"
                className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            >
                <h2
                    id="note-editor-title"
                    className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                    {isEditing ? "Edit note" : "New note"}
                </h2>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <Input
                        label="Title"
                        value={form.title}
                        onChange={handleChange("title")}
                        error={errors.title}
                        placeholder="What is this note about?"
                        maxLength={200}
                        autoFocus
                    />

                    <div className="space-y-1.5">
                        <label
                            htmlFor="note-content"
                            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                        >
                            Content
                        </label>
                        <textarea
                            id="note-content"
                            value={form.content}
                            onChange={handleChange("content")}
                            rows={8}
                            placeholder="Write down everything you want to remember…"
                            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                        />
                    </div>

                    <Input
                        label="Tags"
                        value={form.tags}
                        onChange={handleChange("tags")}
                        placeholder="work, ideas, personal"
                        hint="Separate tags with commas."
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="secondary" onClick={onClose} disabled={saving}>
                            Cancel
                        </Button>
                        <Button type="submit" loading={saving}>
                            {isEditing ? "Save changes" : "Create note"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
