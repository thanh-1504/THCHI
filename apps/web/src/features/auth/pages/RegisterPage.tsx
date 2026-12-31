import { type ReactNode, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import mascot from '../../../assets/mascot.webp';
import { AppleIcon, BookIcon, EyeIcon, PlaneIcon } from '../../../components/icons';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { BRAND_NAME } from '../../../config/brand';
import { AuthLayout } from '../components/AuthLayout';
import { Cloud, Flower, Scenery } from '../components/Scenery';
import { useRegister } from '../hooks/useRegister';
import { safeNextPath, withNext } from '../lib/nextPath';

export function RegisterPage() {
  const [params] = useSearchParams();
  const next = safeNextPath(params.get('next'));
  const loginPath = withNext('/login', next);
  const [showPassword, setShowPassword] = useState(false);
  const { register, submit, errors, isSubmitting } = useRegister(next);

  const emailError = errors.email?.type === 'EMAIL_IN_USE' ? (
    <>
      {errors.email.message}{' '}
      <Link to={loginPath} className="font-bold text-link underline">Đăng nhập</Link>
    </>
  ) : errors.email?.message;

  return (
    <AuthLayout title="Đăng ký" scenery={<RegisterScenery />}>
      <h1 className="text-3xl leading-11 font-bold sm:text-4xl sm:leading-11">Tạo tài khoản mới</h1>
      <form onSubmit={submit} noValidate className="mt-6">
        <div className="space-y-6">
          <TextField {...register('email')} label="Email" type="email" autoComplete="email" placeholder="ban@example.com" error={emailError} />
          <TextField
            {...register('password')}
            label="Mật khẩu"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Nhập mật khẩu"
            hint="Mật khẩu cần ít nhất 8 ký tự"
            error={errors.password?.message}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label="Hiện mật khẩu"
                aria-pressed={showPassword}
                className="absolute top-1/2 right-0.5 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted outline-link focus-visible:outline-2"
              >
                <EyeIcon off={showPassword} />
              </button>
            }
          />
          <TextField {...register('displayName')} label="Tên hiển thị" autoComplete="nickname" placeholder="Ví dụ: Minh Anh" error={errors.displayName?.message} />
        </div>
        {errors.root && <p role="alert" className="mt-6 text-sm font-semibold text-danger">{errors.root.message}</p>}
        <PrimaryButton disabled={isSubmitting} className="mt-8">{isSubmitting ? 'Đang đăng ký…' : 'Đăng ký'}</PrimaryButton>
      </form>
      <p className="mt-6 border-t border-line pt-4.5 text-center text-muted">
        Đã có tài khoản? <Link to={loginPath} className="ml-2 font-bold text-link hover:underline">Đăng nhập</Link>
      </p>
    </AuthLayout>
  );
}

function RegisterScenery() {
  return (
    <Scenery>
      <div className="relative p-9">
        <p className="text-[32px] leading-10 font-bold">Mỗi ngày vài từ,<br />nhớ thật lâu</p>
        <p className="mt-2 max-w-[300px] leading-6">Lưu từ vào Sổ tay, {BRAND_NAME} nhắc bạn ôn đúng lúc.</p>
      </div>
      <div aria-hidden="true">
        <Flower className="bottom-[53px] left-[47px] w-[34px]" petal="#ffd76b" />
        <Flower className="bottom-[28px] left-[117px] w-[25px]" petal="#fff3cf" />
        <Cloud className="top-[21px] right-6 w-[106px]" />
        <Cloud className="top-[256px] right-[59px] w-[158px]" />
        <div className="absolute bottom-[34px] left-[150px] h-10 w-[230px] rounded-full bg-[#4f9b68]/25 blur-lg" />
        <img src={mascot} alt="" className="absolute bottom-[39px] left-[134px] w-[269px]" />
        <WordCard className="top-[263px] left-[25px] -rotate-6" icon={<AppleIcon />} color="bg-[#ffe6dc] text-[#ff8a75]" word="apple" meaning="quả táo" />
        <WordCard className="top-[184px] left-[356px] rotate-6" icon={<PlaneIcon />} color="bg-[#e0f1ff] text-primary" word="travel" meaning="du lịch" />
        <WordCard className="top-[552px] left-[355px] -rotate-3" icon={<BookIcon />} color="bg-[#e0f5e8] text-[#1b7f4d]" word="book" meaning={<>quyển<br />sách</>} />
      </div>
    </Scenery>
  );
}

interface WordCardProps {
  className: string;
  icon: ReactNode;
  color: string;
  word: string;
  meaning: ReactNode;
}

function WordCard({ className, icon, color, word, meaning }: WordCardProps) {
  return (
    <div className={`absolute flex w-[154px] items-center gap-3 rounded-2xl bg-white px-4.5 py-3 shadow-card ${className}`}>
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${color}`}>{icon}</span>
      <span>
        <span className="block leading-5 font-bold">{word}</span>
        <span className="block text-sm leading-4.5 text-muted">{meaning}</span>
      </span>
    </div>
  );
}
