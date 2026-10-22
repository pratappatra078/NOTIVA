import { formatFullDate, formatRelativeDate, truncate } from "../utils/format";

function TagBadge({ tag, onClick, active }) {
    const className = `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
        active
            ? "bg-indigo-600 text-white"
            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
    }`;

    if (!onClick) {
        return <span className={className}>#{tag}</span>;
    }

    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`${className} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`}
        >
            #{tag}
        </button>
    );
}

export default function NoteCard({ note, activeTag, onTagClick, onEdit, onDelete, onToggleFavourite, onToggleArchive }) {
    const updatedAt = formatRelativeDate(note.updatedAt);

    return (
        <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
            <header className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {note.title}
                </h3>

                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={() => onToggleFavourite(note)}
                        aria-pressed={note.isFavourite}
                        aria-label={note.isFavourite ? "Remove from favourites" : "Add to favourites"}
                        title={note.isFavourite ? "Remove from favourites" : "Add to favourites"}
                        className={`rounded-lg p-1.5 text-lg transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 ${
                            note.isFavourite ? "text-amber-500" : "text-slate-300 dark:text-slate-600"
                        }`}
                    >
                        {note.isFavourite ? "★" : "☆"}
                    </button>

                    <button
                        type="button"
                        onClick={() => onToggleArchive(note)}
                        aria-pressed={note.isArchived}
                        aria-label={note.isArchived ? "Restore from archive" : "Move to archive"}
                        title={note.isArchived ? "Restore from archive" : "Move to archive"}
                        className={`rounded-lg p-1.5 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 ${
                            note.isArchived
                                ? "text-indigo-500"
                                : "text-slate-300 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-300"
                        }`}
                    >
                        <span aria-hidden="true">🗄️</span>
                    </button>
                </div>
            </header>

            <p className="mt-2 flex-1 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-400">
                {note.content ? truncate(note.content, 180) : <span className="italic opacity-60">No content</span>}
            </p>

            {note.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                    {note.tags.map((tag) => (
                        <TagBadge
                            key={tag}
                            tag={tag}
                            onClick={() => onTagClick?.(tag)}
                            active={activeTag === tag}
                        />
                    ))}
                </div>
            )}

            <footer className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <time
                    dateTime={note.updatedAt}
                    title={formatFullDate(note.updatedAt)}
                    className="text-xs text-slate-400 dark:text-slate-500"
                >
                    {updatedAt}
                </time>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => onEdit(note)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(note)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                        Delete
                    </button>
                </div>
            </footer>
        </article>
    );
}
