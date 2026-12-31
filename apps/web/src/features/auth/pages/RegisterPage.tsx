import { Link, useSearchParams } from 'react-router';
import { AuthLayout } from '../components/AuthLayout';
import { RegisterForm } from '../components/RegisterForm';
import { RegisterScenery } from '../components/RegisterScenery';
import { safeNextPath, withNext } from '../lib/nextPath';

export function RegisterPage() {
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));

  return (
    <AuthLayout title="Đăng ký" scenery={<RegisterScenery />}>
      <h1 className="text-3xl leading-11 font-bold sm:text-4xl sm:leading-11">Tạo tài khoản mới</h1>
      <RegisterForm next={next} />
      <p className="mt-6 border-t border-line pt-4.5 text-center text-muted">
        Đã có tài khoản? <Link to={withNext('/login', next)} className="ml-2 font-bold text-link hover:underline">Đăng nhập</Link>
      </p>
    </AuthLayout>
  );
}
