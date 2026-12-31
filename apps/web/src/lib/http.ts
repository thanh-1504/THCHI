import { apiErrorSchema } from '@thchi/shared';
import axios from 'axios';
import { ApiRequestError } from './apiError';

export const http = axios.create({ baseURL: '/api', timeout: 15_000 });

// Lỗi đúng định dạng chung thì chuyển thành ApiRequestError; còn lại (mất mạng, proxy lỗi) giữ nguyên.
http.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const parsed = apiErrorSchema.safeParse(error.response?.data);
    if (parsed.success) throw new ApiRequestError(parsed.data);
  }
  throw error;
});
