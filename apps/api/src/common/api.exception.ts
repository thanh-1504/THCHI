import type { ApiError } from '@thchi/shared';

export class ApiException extends Error {
  constructor(
    readonly status: number,
    readonly detail: ApiError,
  ) {
    super(detail.message);
    this.name = 'ApiException';
  }
}

export function validationFailed(fields: Record<string, string>): ApiException {
  return new ApiException(400, { code: 'VALIDATION_FAILED', message: 'Thông tin chưa hợp lệ.', fields });
}
