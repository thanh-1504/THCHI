import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: ReactNode;
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function TextField({ label, hint, error, trailing, ref, ...input }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="block text-sm leading-5 font-bold">{label}</label>
      <div className="relative mt-2">
        <input
          {...input}
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={`h-14 w-full field-box rounded-xl bg-white px-4 text-base outline-none placeholder:text-muted focus:field-box-active ${error ? 'field-box-invalid' : ''} ${trailing ? 'pr-14' : ''}`}
        />
        {trailing}
      </div>
      {note && (
        <p id={noteId} role={error ? 'alert' : undefined} className={`mt-2 text-sm leading-5 ${error ? 'font-semibold text-danger' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
