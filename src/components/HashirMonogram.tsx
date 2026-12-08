interface HashirMonogramProps {
  className?: string;
}

export function HashirMonogram({ className = 'w-8 h-8' }: HashirMonogramProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" fill="var(--color-surface-charcoal)" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        stroke="var(--color-accent)"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M17 15H24.5V28.5H39.5V15H47V49H39.5V35H24.5V49H17V15Z"
        fill="var(--color-ink)"
      />
      <rect x="49" y="43" width="6" height="6" fill="var(--color-accent)" />
    </svg>
  );
}
