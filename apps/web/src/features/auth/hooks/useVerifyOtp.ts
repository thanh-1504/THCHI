import { useMutation } from '@tanstack/react-query';
import { OTP_LENGTH } from '@thchi/shared';
import { type FormEvent, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { toApiError } from '../../../lib/apiError';
import { resendOtp, verifyOtp } from '../api/authApi';
import { clearPending, savePending, setResendAfter } from '../lib/pendingRegistration';
import { useStartSession } from '../lib/session';
import { useResendCountdown } from './useResendCountdown';

interface Notice {
  kind: 'error' | 'info';
  text: string;
  // Mã vừa nhập bị từ chối.
  invalidCode?: boolean;
  // Email đã có tài khoản: gợi ý đăng nhập (US-101, E7).
  suggestLogin?: boolean;
}

export function useVerifyOtp(registrationId: string, next: string) {
  const navigate = useNavigate();
  const startSession = useStartSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const countdown = useResendCountdown();

  const verify = useMutation({
    mutationFn: () => verifyOtp({ registrationId, code }),
    onSuccess: async (session) => {
      await startSession(session);
      clearPending();
      await navigate(next, { replace: true });
    },
    onError: (error) => {
      const detail = toApiError(error);
      const suggestLogin = detail.code === 'EMAIL_IN_USE';
      // Mất mạng thì giữ mã để bấm lại; các lỗi khác cần nhập mã khác.
      const offline = detail.code === 'INTERNAL_ERROR';
      setNotice({ kind: 'error', text: detail.message, invalidCode: !offline && !suggestLogin, suggestLogin });
      if (!offline) setCode('');
      inputRef.current?.focus();
    },
  });

  const sendAgain = useMutation({
    mutationFn: () => resendOtp({ registrationId }),
    onSuccess: (registration) => {
      savePending(registration);
      countdown.sync();
      setCode('');
      setNotice({ kind: 'info', text: 'Mình đã gửi mã mới. Mã cũ không còn dùng được.' });
      inputRef.current?.focus();
    },
    onError: (error) => {
      const detail = toApiError(error);
      if (detail.code === 'RESEND_TOO_SOON' && detail.retryAfterSeconds) {
        setResendAfter(detail.retryAfterSeconds);
        countdown.sync();
        setNotice({ kind: 'info', text: 'Chưa gửi lại được. Hãy chờ hết thời gian đếm ngược nhé.' });
        // Nút gửi lại vừa biến mất, nên đưa focus về ô mã.
        inputRef.current?.focus();
      } else {
        setNotice({ kind: 'error', text: detail.message, suggestLogin: detail.code === 'EMAIL_IN_USE' });
      }
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.length === OTP_LENGTH && !verify.isPending) verify.mutate();
  };

  const changeCode = (value: string) => {
    setCode(value);
    if (value) setNotice(null);
  };

  return {
    inputRef,
    code,
    changeCode,
    notice,
    submit,
    isVerifying: verify.isPending,
    resendSeconds: countdown.seconds,
    isResending: sendAgain.isPending,
    resend: () => sendAgain.mutate(),
  };
}
