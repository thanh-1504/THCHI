import axios from 'axios';
import { healthSchema, type Health } from '@thchi/shared';

const http = axios.create({ baseURL: '/api', withCredentials: true, timeout: 10_000 });

export async function getHealth(): Promise<Health> {
  // 503 vẫn là câu trả lời hợp lệ: API chạy nhưng cơ sở dữ liệu không kết nối được.
  const { data } = await http.get('/health', { validateStatus: (s) => s === 200 || s === 503 });
  return healthSchema.parse(data);
}
