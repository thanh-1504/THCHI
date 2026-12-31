import { useQueryClient } from '@tanstack/react-query';
import type { AuthSession } from '@thchi/shared';
import { setAccessToken } from '../lib/accessToken';
import { SESSION_KEY } from './useSession';

export function useStartSession() {
  const queryClient = useQueryClient();
  return async (session: AuthSession) => {
    await queryClient.cancelQueries({ queryKey: SESSION_KEY });
    setAccessToken(session.accessToken);
    queryClient.setQueryData(SESSION_KEY, session.user);
  };
}
