import { useQuery } from '@tanstack/react-query';
import { getHealth } from './api';

export function HomePage() {
  const health = useQuery({ queryKey: ['health'], queryFn: getHealth, retry: false });

  let message = 'Đang kiểm tra kết nối…';
  if (health.isError) message = 'Không kết nối được API';
  else if (health.data) {
    message = health.data.database === 'up' ? 'API và cơ sở dữ liệu đang chạy' : 'API chạy, nhưng chưa kết nối được cơ sở dữ liệu';
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">THCHI</h1>
      <p className="mt-2 text-gray-600" role="status">{message}</p>
    </main>
  );
}
