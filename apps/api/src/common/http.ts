// Phần của request/response Express mà API dùng, để không phải thêm @types/express.
export interface HttpRequest {
  ip?: string;
  cookies: Record<string, string | undefined>;
}

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict';
  path: string;
  expires: Date;
}

export interface HttpResponse {
  status(code: number): this;
  json(body: unknown): this;
  setHeader(name: string, value: string): this;
  cookie(name: string, value: string, options: CookieOptions): this;
}
