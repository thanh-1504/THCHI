import { OTP_LENGTH } from '@thchi/shared';
import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import mascotLetter from '../../../assets/mascot-letter.webp';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { AuthLayout } from '../components/AuthLayout';
import { OtpInput } from '../components/OtpInput';
import { Cloud, Flower, Scenery } from '../components/Scenery';
import { useVerifyOtp } from '../hooks/useVerifyOtp';
import { safeNextPath, withNext } from '../lib/nextPath';
import { clearPending, loadPending, type PendingRegistration } from '../lib/pendingRegistration';

export function VerifyOtpPage() {
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));
  const [pending] = useState(loadPending);

  if (!pending) return <Navigate to={withNext('/register', next)} replace />;
  return <VerifyOtpForm pending={pending} next={next} />;
}

function VerifyOtpForm({ pending, next }: { pending: PendingRegistration; next: string }) {
  const { registrationId, email } = pending;
  const { inputRef, code, changeCode, notice, submit, isVerifying, resendSeconds, isResending, resend } = useVerifyOtp(registrationId, next);

  return (
    <AuthLayout title="Nhập mã xác nhận" scenery={<OtpScenery />} className="lg:min-h-[622px]" contentClassName="lg:py-12">
      <h1 className="text-3xl leading-11 font-bold sm:text-4xl sm:leading-11">Nhập mã xác nhận</h1>
      <p className="mt-2 leading-6 text-muted">
        Mình đã gửi mã 6 chữ số đến <strong className="font-bold break-words text-ink">{email}</strong>
      </p>
      <Link to={withNext('/register', next)} onClick={clearPending} className="mt-1 -mb-3 inline-flex min-h-11 items-center text-sm leading-5 font-bold text-link hover:underline">
        Đổi email khác
      </Link>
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
    </AuthLayout>
  );
}

function OtpScenery() {
  return (
    <Scenery hillClassName="h-[174px]">
      <Flower className="bottom-[50px] left-[60px] w-[31px]" petal="#ffd76b" />
      <Flower className="bottom-[27px] left-[125px] w-[24px]" petal="#fff3cf" />
      <Flower className="right-[71px] bottom-[57px] w-[22px]" petal="#ffd76b" />
      <Cloud className="top-[128px] right-[36px] w-[141px]" />
      <Cloud className="top-[256px] left-[5px] w-[136px]" />
      <div className="absolute bottom-[32px] left-[165px] h-8 w-[215px] rounded-full bg-[#4f9b68]/20 blur-lg" />
      <img src={mascotLetter} alt="" className="absolute bottom-[32px] left-[120px] w-[290px]" />
    </Scenery>
  );
}
