import type { ReactNode } from 'react';

interface WordCardProps {
  className: string;
  icon: ReactNode;
  color: string;
  word: string;
  meaning: ReactNode;
}

export function WordCard({ className, icon, color, word, meaning }: WordCardProps) {
  return (
    <div className={`absolute flex w-[154px] items-center gap-3 rounded-2xl bg-white px-4.5 py-3 shadow-card ${className}`}>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${color}`}>{icon}</span>
      <span>
        <span className="block leading-5 font-bold">{word}</span>
        <span className="block text-sm leading-4.5 text-muted">{meaning}</span>
      </span>
    </div>
  );
}
