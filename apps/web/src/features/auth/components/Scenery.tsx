import type { ReactNode } from 'react';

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

interface SceneryProps {
  hillClassName?: string;
  children: ReactNode;
}

// Khung cảnh trang trí ở nửa trái, chỉ hiện trên màn hình rộng.
export function Scenery({ hillClassName = 'h-[190px]', children }: SceneryProps) {
  return (
    <div className="relative hidden w-1/2 shrink-0 overflow-hidden bg-linear-to-b from-[#aaddff] to-[#dbf0ff] to-80% lg:block">
      <svg viewBox="0 0 535 190" preserveAspectRatio="none" aria-hidden="true" className={`absolute inset-x-0 bottom-0 w-full ${hillClassName}`}>
        <path fill="#c6ebcf" d="M0 33C80 12 160 6 235 12 330 22 400 56 460 53 500 51 520 48 535 45V190H0Z" />
        <path fill="#a5dcb3" d="M0 70C90 45 180 38 260 42 360 48 440 90 535 93V190H0Z" />
      </svg>
      {children}
    </div>
  );
}
