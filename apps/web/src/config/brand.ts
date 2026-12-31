export const BRAND_NAME = 'THCHI';

export function pageTitle(title?: string): string {
  return title ? `${title} | ${BRAND_NAME}` : BRAND_NAME;
}
