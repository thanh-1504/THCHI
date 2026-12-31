interface CloudProps {
  className: string;
}

export function Cloud({ className }: CloudProps) {
  return (
    <svg viewBox="0 0 106 62" className={`absolute fill-white/70 ${className}`}>
      <path d="M20 62a20 20 0 0 1 0-40C26 9 38 1 52 1s29 9 34 23a19.5 19 0 0 1 0 38Z" />
    </svg>
  );
}
