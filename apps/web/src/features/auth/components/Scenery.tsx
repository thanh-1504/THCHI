import type { ReactNode } from 'react';

interface SceneryProps {
  hillClassName?: string;
  children: ReactNode;
}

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
