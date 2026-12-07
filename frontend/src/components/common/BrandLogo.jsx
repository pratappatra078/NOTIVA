import { useId } from "react";

/**
 * Custom geometric SVG brand mark for NOTIVA.
 * Uses unique gradient IDs per instance so multiple logos on one page render cleanly.
 */
export function BrandMark({ size = 32, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const bgId = `notiva-bg-${uid}`;
  const sparkId = `notiva-spark-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="8"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="55%" stopColor="#6d28d9" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient
          id={sparkId}
          x1="38"
          y1="14"
          x2="50"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f5d0fe" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />

      <path
        d="M18 47V19C18 17.3431 19.3431 16 21 16H24.6C25.92 16 27.14 16.69 27.82 17.82L38 34.8V19C38 17.3431 39.3431 16 41 16H43C44.6569 16 46 17.3431 46 19V45C46 46.6569 44.6569 48 43 48H39.4C38.08 48 36.86 47.31 36.18 46.18L26 29.2V47C26 48.1046 25.1046 49 24 49H20C18.8954 49 18 48.1046 18 47Z"
        fill="#ffffff"
      />

      <circle cx="46.5" cy="15.5" r="4.5" fill={`url(#${sparkId})`} />
    </svg>
  );
}

/**
 * Unified NOTIVA brand mark + wordmark lockup.
 */
function BrandLogo({
  size = 32,
  textClassName = "text-xl",
  showText = true,
  className = "",
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark
        size={size}
        className="shadow-md shadow-violet-600/20 rounded-xl"
      />
      {showText && (
        <span className={`font-bold tracking-tight ${textClassName}`}>
          NOTIVA
          <span className="text-violet-600 dark:text-violet-500">.</span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
