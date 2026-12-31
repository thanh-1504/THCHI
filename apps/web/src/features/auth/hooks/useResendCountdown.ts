import { useEffect, useState } from 'react';
import { getResendAt } from '../lib/pendingRegistration';

export function useResendCountdown() {
  const secondsLeft = () => Math.max(0, Math.ceil((getResendAt() - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(secondsLeft);
  const running = seconds > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds(secondsLeft()), 500);
    return () => clearInterval(timer);
  }, [running]);

  return { seconds, sync: () => setSeconds(secondsLeft()) };
}
