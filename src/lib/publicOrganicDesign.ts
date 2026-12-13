/**
 * Public organic homepage theme (`modernist-home` + `organic-home`).
 * Shared by root layout (SSR body className) and PublicOrganicDesignBody (SPA toggle).
 *
 * Empty / missing pathname is treated as public so first paint does not flash
 * the default mint/glass header when `x-pathname` is absent.
 */
export const ORGANIC_BODY_CLASSES = ['modernist-home', 'organic-home'] as const;

export function shouldApplyOrganicDesign(pathname: string | null | undefined): boolean {
  if (!pathname) return true;
  if (pathname.startsWith('/admin')) return false;
  return true;
}

export function organicBodyClassName(pathname: string | null | undefined): string {
  return shouldApplyOrganicDesign(pathname) ? ` ${ORGANIC_BODY_CLASSES.join(' ')}` : '';
}
