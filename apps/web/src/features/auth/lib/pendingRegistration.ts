import { registrationSchema, type Registration } from '@thchi/shared';

const KEY = 'thchi.registration';
const storedSchema = registrationSchema.pick({ registrationId: true, email: true });

export type PendingRegistration = Pick<Registration, 'registrationId' | 'email'>;

// Thời điểm được gửi lại chỉ giữ trong bộ nhớ; sau khi tải lại trang, server báo số giây còn lại.
let resendAt = 0;

export function getResendAt(): number {
  return resendAt;
}

export function setResendAfter(seconds: number): number {
  resendAt = Date.now() + seconds * 1000;
  return resendAt;
}

// Chỉ lưu id và email để tải lại trang vẫn ở bước nhập mã, không bao giờ lưu mật khẩu (US-101, E16).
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
