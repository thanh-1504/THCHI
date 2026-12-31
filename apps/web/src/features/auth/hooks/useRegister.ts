import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@thchi/shared';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toApiError } from '../../../lib/apiError';
import { register as registerAccount } from '../api/authApi';
import { withNext } from '../lib/nextPath';
import { savePending } from '../lib/pendingRegistration';

const FIELDS = ['email', 'password', 'displayName'] as const;

export function useRegister(next: string) {
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', displayName: '' },
  });

  const submit = handleSubmit(async (input) => {
    try {
      savePending(await registerAccount(input));
    } catch (error) {
      const detail = toApiError(error);
      if (detail.code === 'EMAIL_IN_USE') {
        setError('email', { type: detail.code, message: detail.message }, { shouldFocus: true });
        return;
      }
      const invalid = FIELDS.filter((field) => detail.fields?.[field]);
      invalid.forEach((field, index) => setError(field, { message: detail.fields?.[field] }, { shouldFocus: index === 0 }));
      if (invalid.length === 0) setError('root', { message: detail.message });
      return;
    }
    await navigate(withNext('/register/verify', next));
  });

  return { register, submit, errors: formState.errors, isSubmitting: formState.isSubmitting };
}
