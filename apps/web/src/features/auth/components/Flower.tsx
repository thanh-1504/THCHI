export function Flower({ className, petal }: { className: string; petal: string }) {
  return (
    <svg viewBox="0 0 34 20" className={`absolute ${className}`}>
      <ellipse cx="8" cy="14" rx="8" ry="4" fill="#7fc793" transform="rotate(18 8 14)" />
      <ellipse cx="26" cy="14" rx="8" ry="4" fill="#7fc793" transform="rotate(-18 26 14)" />
      <g fill={petal}>
        <circle cx="12" cy="9" r="4.5" /><circle cx="22" cy="9" r="4.5" /><circle cx="17" cy="5" r="4.5" /><circle cx="17" cy="11" r="4.5" />
      </g>
      <circle cx="17" cy="8" r="2.5" fill="#f5a94a" />
    </svg>
  );
}
