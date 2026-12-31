import { type ComponentProps, useState } from 'react';
import { EyeIcon } from './icons';
import { TextField } from './TextField';

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, 'type' | 'trailing'>;

export function PasswordField(props: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <TextField
      {...props}
      type={showPassword ? 'text' : 'password'}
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
  );
}
