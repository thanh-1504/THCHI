import { OTP_LENGTH } from '@thchi/shared';
import { Link } from 'react-router';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { useVerifyOtp } from '../hooks/useVerifyOtp';
import { withNext } from '../lib/nextPath';
import { OtpInput } from './OtpInput';

interface VerifyOtpFormProps {
  registrationId: string;
  next: string;
}

export function VerifyOtpForm({ registrationId, next }: VerifyOtpFormProps) {
  const { inputRef, code, changeCode, notice, submit, isVerifying, resendSeconds, isResending, resend } = useVerifyOtp(registrationId, next);

  return (
    <>
      <form onSubmit={submit} noValidate className="mt-9">
        <OtpInput
          ref={inputRef}
          value={code}
          onChange={changeCode}
          invalid={notice?.invalidCode ?? false}
          describedBy="otp-note"
        />
        <p id="otp-note" role="status" className={`mt-4 text-sm leading-5 ${notice?.kind === 'error' ? 'font-semibold text-danger' : 'text-muted'}`}>
          {notice?.text ?? 'Mã có hiệu lực trong 5 phút.'}
          {notice?.suggestLogin && (
            <>
              {' '}
              <Link to={withNext('/login', next)} className="font-bold text-link underline">Đăng nhập</Link>
            </>
          )}
        </p>
        <PrimaryButton disabled={code.length < OTP_LENGTH || isVerifying} className="mt-5">
          {isVerifying ? 'Đang xác nhận…' : 'Xác nhận'}
        </PrimaryButton>
      </form>
      <p className="mt-6 text-center text-sm leading-5 text-muted">
        Chưa nhận được mã?{' '}
        {resendSeconds > 0 ? (
          <span className="font-bold text-ink">Gửi lại sau {resendSeconds} giây</span>
        ) : (
          <button type="button" disabled={isResending} onClick={resend} className="-my-3 inline-flex min-h-11 cursor-pointer items-center font-bold text-link hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
            {isResending ? 'Đang gửi…' : 'Gửi lại mã'}
          </button>
        )}
      </p>
    </>
  );
}
