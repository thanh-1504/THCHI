import type { ApiError } from '@thchi/shared';

export class ApiRequestError extends Error {
  constructor(readonly detail: ApiError) {
    super(detail.message);
    this.name = 'ApiRequestError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiRequestError) return error.detail;
  return { code: 'INTERNAL_ERROR', message: 'Không kết nối được máy chủ. Thử lại sau nhé.' };
}
