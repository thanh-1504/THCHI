import { Link } from 'react-router';
import { PasswordField } from '../../../components/PasswordField';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { useRegister } from '../hooks/useRegister';
import { withNext } from '../lib/nextPath';

export function RegisterForm({ next }: { next: string }) {
  const { register, submit, errors, isSubmitting } = useRegister(next);

  const emailError = errors.email?.type === 'EMAIL_IN_USE' ? (
    <>
      {errors.email.message}{' '}
      <Link to={withNext('/login', next)} className="font-bold text-link underline">Đăng nhập</Link>
    </>
  ) : errors.email?.message;

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <div className="space-y-6">
        <TextField {...register('email')} label="Email" type="email" autoComplete="email" placeholder="ban@example.com" error={emailError} />
        <PasswordField
          {...register('password')}
          label="Mật khẩu"
          autoComplete="new-password"
          placeholder="Nhập mật khẩu"
          hint="Mật khẩu cần ít nhất 8 ký tự"
          error={errors.password?.message}
        />
        <TextField {...register('displayName')} label="Tên hiển thị" autoComplete="nickname" placeholder="Ví dụ: Minh Anh" error={errors.displayName?.message} />
      </div>
      {errors.root && <p role="alert" className="mt-6 text-sm font-semibold text-danger">{errors.root.message}</p>}
      <PrimaryButton disabled={isSubmitting} className="mt-8">{isSubmitting ? 'Đang đăng ký…' : 'Đăng ký'}</PrimaryButton>
    </form>
  );
}
