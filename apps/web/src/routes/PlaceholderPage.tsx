import { Link } from 'react-router';
import { GuestLayout } from '../layouts/GuestLayout';

// Trang tạm cho những màn hình chưa làm.
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <GuestLayout title={title}>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">Trang này đang được xây dựng.</p>
      <Link to="/" className="mt-4 inline-block font-bold text-link hover:underline">Về trang chủ</Link>
    </GuestLayout>
  );
}
