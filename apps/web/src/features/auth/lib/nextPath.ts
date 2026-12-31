export function safeNextPath(next: string | null): string {
  if (!next?.startsWith('/')) return '/';
  try {
    const url = new URL(next, window.location.origin);
    const sameSite = url.origin === window.location.origin && !url.pathname.startsWith('//');
    return sameSite ? url.pathname + url.search + url.hash : '/';
  } catch {
    return '/';
  }
}

export function withNext(path: string, next: string): string {
  return next === '/' ? path : `${path}?next=${encodeURIComponent(next)}`;
}
