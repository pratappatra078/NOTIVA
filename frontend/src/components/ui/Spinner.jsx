export default function Spinner({ className = "h-5 w-5", label = "Loading" }) {
    return (
        <span role="status" aria-label={label} className="inline-flex">
            <span
                aria-hidden="true"
                className={`${className} animate-spin rounded-full border-2 border-current border-t-transparent`}
            />
        </span>
    );
}
