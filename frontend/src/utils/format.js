const RELATIVE_UNITS = [
    { limit: 60, divisor: 1, unit: "second" },
    { limit: 3600, divisor: 60, unit: "minute" },
    { limit: 86400, divisor: 3600, unit: "hour" },
    { limit: 604800, divisor: 86400, unit: "day" },
];

/**
 * Formats an ISO date as a short relative string ("3 minutes ago") for recent
 * dates and as an absolute date for anything older than a week.
 */
export function formatRelativeDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const seconds = Math.round((Date.now() - date.getTime()) / 1000);

    if (seconds < 45) return "just now";

    for (const { limit, divisor, unit } of RELATIVE_UNITS) {
        if (seconds < limit) {
            const amount = Math.round(seconds / divisor);
            return `${amount} ${unit}${amount === 1 ? "" : "s"} ago`;
        }
    }

    return new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    }).format(date);
}

/** Full timestamp used for the `title` attribute of the date element. */
export function formatFullDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function truncate(text, length = 160) {
    if (typeof text !== "string") return "";

    if (text.length <= length) return text;

    return `${text.slice(0, length).trimEnd()}…`;
}
