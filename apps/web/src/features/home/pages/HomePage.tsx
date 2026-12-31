import { Link } from 'react-router';
import { BRAND_NAME } from '../../../config/brand';
import { GuestLayout } from '../../../layouts/GuestLayout';
import { useSession } from '../../auth';

export function HomePage() {
  const session = useSession();

  return (
    <GuestLayout>
      {session.isPending ? (
        <p role="status" className="text-muted">Đang tải…</p>
      ) : session.isError ? (
        <>
          <p role="alert">Không kết nối được máy chủ. Thử lại sau nhé.</p>
          <button type="button" disabled={session.isFetching} onClick={() => void session.refetch()} className="mt-2 inline-flex min-h-11 cursor-pointer items-center font-bold text-link hover:underline disabled:text-muted">
            {session.isFetching ? 'Đang thử lại…' : 'Thử lại'}
          </button>
        </>
      ) : session.data ? (
        <h1 className="text-3xl font-bold break-words">Chào {session.data.displayName}!</h1>
      ) : (
        <>
          <h1 className="text-3xl font-bold">Học từ vựng cùng {BRAND_NAME}</h1>
          <Link to="/register" className="mt-4 inline-block font-bold text-link hover:underline">Tạo tài khoản mới</Link>
        </>
      )}
    </GuestLayout>
  );
}
