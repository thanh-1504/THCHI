import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { AuthSession, AuthUser } from '@thchi/shared';
import { refreshSession } from '../api/authApi';

const SESSION_KEY = ['session'];

// Access token chỉ nằm trong bộ nhớ của trang, không lưu vào trình duyệt.
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function useSession() {
  return useQuery<AuthUser | null>({
    queryKey: SESSION_KEY,
    queryFn: async ({ signal }) => {
      const session = await refreshSession(signal);
      accessToken = session?.accessToken ?? null;
      return session?.user ?? null;
    },
    staleTime: Infinity,
    retry: false,
  });
}

export function useStartSession() {
  const queryClient = useQueryClient();
  return async (session: AuthSession) => {
    // Hủy lần refresh đang chạy để nó không ghi đè phiên vừa tạo.
    await queryClient.cancelQueries({ queryKey: SESSION_KEY });
    accessToken = session.accessToken;
    queryClient.setQueryData(SESSION_KEY, session.user);
  };
}
