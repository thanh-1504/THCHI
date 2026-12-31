export interface PendingRegistration {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  otpHash: string | null;
  attempts: number;
  lastSentAt: Date;
}

export interface NewPendingRegistration {
  email: string;
  passwordHash: string;
  displayName: string;
  otpJobId: string;
  lastSentAt: Date;
}
