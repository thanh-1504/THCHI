import type { ReactNode } from 'react';
import { pageTitle } from '../config/brand';
import { Header } from './Header';

export function GuestLayout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <>
      <title>{pageTitle(title)}</title>
      <Header />
      <main className="mx-auto max-w-[1072px] px-4 py-10">{children}</main>
    </>
  );
}
