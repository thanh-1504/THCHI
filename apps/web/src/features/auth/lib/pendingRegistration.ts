import { registrationSchema, type Registration } from '@thchi/shared';

const KEY = 'thchi.registration';
const storedSchema = registrationSchema.pick({ registrationId: true, email: true });

export type PendingRegistration = Pick<Registration, 'registrationId' | 'email'>;

let resendAt = 0;

export function getResendAt(): number {
  return resendAt;
}

export function setResendAfter(seconds: number): number {
  resendAt = Date.now() + seconds * 1000;
  return resendAt;
}

export function savePending({ registrationId, email, resendAfterSeconds }: Registration): void {
  sessionStorage.setItem(KEY, JSON.stringify({ registrationId, email }));
  setResendAfter(resendAfterSeconds);
}

export function loadPending(): PendingRegistration | null {
  try {
    return storedSchema.parse(JSON.parse(sessionStorage.getItem(KEY) ?? 'null'));
  } catch {
    return null;
  }
}

export function clearPending(): void {
  sessionStorage.removeItem(KEY);
  resendAt = 0;
}
