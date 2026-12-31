import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { OtpScenery } from '../components/OtpScenery';
import { VerifyOtpForm } from '../components/VerifyOtpForm';
import { safeNextPath, withNext } from '../lib/nextPath';
import { clearPending, loadPending } from '../lib/pendingRegistration';

export function VerifyOtpPage() {
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));
  const [pending] = useState(loadPending);

  if (!pending) return <Navigate to={withNext('/register', next)} replace />;

  return (
    <AuthLayout title="Nhập mã xác nhận" scenery={<OtpScenery />} className="lg:min-h-[622px]" contentClassName="lg:py-12">
      <h1 className="text-3xl leading-11 font-bold sm:text-4xl sm:leading-11">Nhập mã xác nhận</h1>
      <p className="mt-2 leading-6 text-muted">
        Mình đã gửi mã 6 chữ số đến <strong className="font-bold break-words text-ink">{pending.email}</strong>
      </p>
      <Link to={withNext('/register', next)} onClick={clearPending} className="mt-1 -mb-3 inline-flex min-h-11 items-center text-sm leading-5 font-bold text-link hover:underline">
        Đổi email khác
      </Link>
      <VerifyOtpForm registrationId={pending.registrationId} next={next} />
    </AuthLayout>
  );
}
