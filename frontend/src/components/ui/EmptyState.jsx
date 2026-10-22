export default function EmptyState({ icon = "🗒️", title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-slate-700">
            <span aria-hidden="true" className="mb-4 text-4xl">
                {icon}
            </span>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>

            {description && (
                <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            )}

            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}
