import { OTP_LENGTH } from '@thchi/shared';
import { type Ref, useState } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  describedBy: string;
  ref: Ref<HTMLInputElement>;
}

// Một ô nhập thật phủ lên 6 khung, nên dán mã, bàn phím và trình đọc màn hình đều dùng được.
export function OtpInput({ value, onChange, invalid, describedBy, ref }: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <div className="relative w-full max-w-[352px]">
      <div aria-hidden="true" className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {Array.from({ length: OTP_LENGTH }, (_, index) => {
          const state = focused && index === active ? 'field-box-active' : invalid ? 'field-box-invalid' : '';
          return (
            <div key={index} className={`field-box flex h-15 items-center justify-center rounded-xl text-2xl font-bold ${state}`}>
              {value[index]}
            </div>
          );
        })}
      </div>
      <input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))}
        // Con trỏ bị ẩn nên luôn đặt ở cuối, để khung đang chọn khớp với chỗ sẽ gõ.
        onSelect={({ currentTarget: input }) => {
          const end = input.value.length;
          if (input.selectionStart === input.selectionEnd && input.selectionStart !== end) input.setSelectionRange(end, end);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Mã xác nhận gồm 6 chữ số"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
      />
    </div>
  );
}
