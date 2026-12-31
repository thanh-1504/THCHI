import { useQuery } from '@tanstack/react-query';
import type { AuthUser } from '@thchi/shared';
import { refreshSession } from '../api/authApi';
import { setAccessToken } from '../lib/accessToken';

export const SESSION_KEY = ['session'];

export function useSession() {
  return useQuery<AuthUser | null>({
    queryKey: SESSION_KEY,
    queryFn: async ({ signal }) => {
      const session = await refreshSession(signal);
      setAccessToken(session?.accessToken ?? null);
      return session?.user ?? null;
    },
    staleTime: Infinity,
    retry: false,
  });
}
