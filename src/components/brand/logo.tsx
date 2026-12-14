import Link from "next/link";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M5 10.5A5.5 5.5 0 0 1 10.5 5h11A5.5 5.5 0 0 1 27 10.5v7A5.5 5.5 0 0 1 21.5 23H14l-5.6 4.2A1 1 0 0 1 6.8 26.4V21.9A5.5 5.5 0 0 1 5 17.5v-7Z"
        fill="currentColor"
        className="text-accent"
      />
      <path
        d="M11.5 11.5 14.2 16l2.7-4.5M14.2 16v4.5"
        stroke="var(--accent-ink)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="Yapping, ke beranda"
    >
      <LogoMark className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6" />
      <span className="font-display text-xl font-semibold tracking-tight">
        Yapping
      </span>
    </Link>
  );
}
