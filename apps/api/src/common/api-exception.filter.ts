import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { ApiError } from '@thchi/shared';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';
import { ApiException, validationFailed } from './api.exception.js';
import type { HttpResponse } from './http.js';

// Mọi lỗi của API ra ngoài theo apiErrorSchema trong packages/shared.
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<HttpResponse>();
    const { status, detail } = this.toApiException(exception);
    if (detail.retryAfterSeconds !== undefined) response.setHeader('Retry-After', String(detail.retryAfterSeconds));
    response.status(status).json(detail satisfies ApiError);
  }

  private toApiException(exception: unknown): ApiException {
    if (exception instanceof ApiException) return exception;
    if (exception instanceof ZodValidationException) return fromZod(exception.getZodError());
    const status = statusOf(exception);
    if (status >= 400 && status < 500) {
      if (status === 404) return new ApiException(404, { code: 'NOT_FOUND', message: 'Không tìm thấy nội dung này.' });
      return new ApiException(status, { code: 'BAD_REQUEST', message: 'Yêu cầu không hợp lệ.' });
    }
    this.logger.error(exception instanceof Error ? exception.stack : 'Lỗi không xác định');
    return new ApiException(500, { code: 'INTERNAL_ERROR', message: 'Có lỗi xảy ra. Thử lại sau nhé.' });
  }
}

// Lỗi từ body-parser (body quá lớn, sai mã hóa) không phải HttpException nhưng có statusCode.
function statusOf(exception: unknown): number {
  if (exception instanceof HttpException) return exception.getStatus();
  const status = exception instanceof Error && 'statusCode' in exception ? exception.statusCode : undefined;
  return typeof status === 'number' ? status : 500;
}

// Mỗi trường giữ câu báo lỗi đầu tiên.
function fromZod(error: unknown): ApiException {
  const fields: Record<string, string> = {};
  for (const issue of error instanceof ZodError ? error.issues : []) {
    const name = issue.path[0];
    if (name !== undefined) fields[String(name)] ??= issue.message;
  }
  return validationFailed(fields);
}
