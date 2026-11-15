import { Link } from "react-router-dom";
import { Pin, MoreVertical, Clock } from "lucide-react";

function NoteCard({ id,title, content, tag, date, pinned = false }) {
  return (
    <Link to={`/notes/${id}`} className="block">
      <article className="group rounded-xl border border-zinc-800 bg-[#111114] p-5 transition hover:-translate-y-1 hover:border-violet-500/50">
        <div className="flex items-start justify-between">
          <span className="rounded-md bg-violet-500/10 px-3 py-1 text-xs text-violet-400">
            {tag}
          </span>

          <div className="flex items-center gap-2">
            {pinned && <Pin size={16} className="text-violet-400" />}
            <button
              aria-label="More note options"
              className="text-zinc-500 hover:text-white"
            >
              <MoreVertical size={18} />
            </button>
          </div>
        </div>

        <h3 className="mt-5 text-lg font-semibold">{title}</h3>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-400">
          {content}
        </p>

        <div className="mt-6 flex items-center gap-2 text-xs text-zinc-600">
          <Clock size={14} />
          {date}
        </div>
      </article>
    </Link>
  );
}

export default NoteCard;
