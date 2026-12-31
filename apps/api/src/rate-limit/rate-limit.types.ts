export interface RateLimitRule {
  name: string;
  limit: number;
  windowSeconds: number;
}
