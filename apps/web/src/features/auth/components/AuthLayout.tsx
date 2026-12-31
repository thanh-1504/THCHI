import type { ReactNode } from 'react';
import { pageTitle } from '../../../config/brand';
import { Header } from '../../../layouts/Header';

interface AuthLayoutProps {
  title: string;
  scenery: ReactNode;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

export function AuthLayout({ title, scenery, className = '', contentClassName = 'lg:pt-12 lg:pb-[58px]', children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <title>{pageTitle(title)}</title>
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <div className={`flex w-full max-w-[480px] overflow-hidden rounded-[20px] border border-line bg-white shadow-card lg:max-w-[1072px] ${className}`}>
          {scenery}
          <div className={`flex min-w-0 flex-1 items-center justify-center px-5 py-8 sm:px-8 ${contentClassName}`}>
            <div className="w-full max-w-[420px]">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
