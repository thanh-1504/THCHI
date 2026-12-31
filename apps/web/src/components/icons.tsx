export function EyeIcon({ off = false }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-current">
      <path d="M12 6a9.8 9.8 0 0 1 8.8 5.5A9.8 9.8 0 0 1 12 17a9.8 9.8 0 0 1-8.8-5.5A9.8 9.8 0 0 1 12 6m0-2C7 4 2.7 7.1 1 11.5 2.7 15.9 7 19 12 19s9.3-3.1 11-7.5C21.3 7.1 17 4 12 4Zm0 5a2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 1 0-5m0-2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
      {off && <path d="m3 2.6 18.4 18.4-1.4 1.4L1.6 4z" />}
    </svg>
  );
}

export function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-current">
      <path d="M2.5 19h19v2h-19v-2zm19.57-9.36c-.21-.8-1.04-1.28-1.84-1.06L14.92 10l-6.9-6.43-1.93.51 4.14 7.17-4.97 1.33-1.97-1.54-1.45.39 2.59 4.49s7.12-1.9 16.57-4.43c.81-.23 1.28-1.05 1.07-1.85z" />
    </svg>
  );
}

export function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2">
      <circle cx="12" cy="15" r="6" />
      <path d="M12 9c0-3 1.5-5 4-5.5M11 8C8 8 6.5 6.5 6.5 3.5 9.5 3.5 11 5 11 8Z" />
    </svg>
  );
}

export function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2">
      <path d="M12 7C9.5 5.3 6 5 2 5.5V18c4-.5 7.5-.2 10 1.5 2.5-1.7 6-2 10-1.5V5.5C18 5 14.5 5.3 12 7Zm0 0v12M15 9.5c1.3-.4 2.6-.5 4-.5M15 12.5c1.3-.4 2.6-.5 4-.5M15 15.5c1.3-.4 2.6-.5 4-.5" />
    </svg>
  );
}
