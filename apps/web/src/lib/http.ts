import { apiErrorSchema } from '@thchi/shared';
import axios from 'axios';
import { ApiRequestError } from './apiError';

export const http = axios.create({ baseURL: '/api', timeout: 15_000 });

http.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const parsed = apiErrorSchema.safeParse(error.response?.data);
    if (parsed.success) throw new ApiRequestError(parsed.data);
  }
  throw error;
});
