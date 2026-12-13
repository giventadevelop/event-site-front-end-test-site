/**
 * AdSense eligibility rules (Google publisher policy compliance).
 *
 * Google limits sites that show "Google-served ads on screens without publisher-content"
 * (login, sign-up, admin, dashboards, checkout, thank-you, error, empty or loading screens).
 * Only render ad units on public, content-bearing pages and only on the production custom domain.
 */

/** Public content routes where ads are allowed. Anything else renders no ad. */
const AD_ELIGIBLE_PATTERNS: RegExp[] = [
  /^\/$/,
  /^\/events\/?$/,
  /^\/events\/\d+\/?$/,
  /^\/calendar\/?$/,
  /^\/gallery(\/.*)?$/,
  /^\/sponsors\/?$/,
  /^\/news(\/.*)?$/,
  /^\/writings(\/.*)?$/,
  /^\/team\/?$/,
];

/** Never show ads here even if a pattern above would match. */
const AD_BLOCKED_PATTERNS: RegExp[] = [
  /\/(checkout|success|cancel|thank-you|register|tickets?|payment|qr|edit|new|admin|manage)(\/|$)/i,
];

export function isAdEligiblePath(pathname: string | null | undefined): boolean {
  const path = (pathname || '/').split('?')[0].split('#')[0];
  if (AD_BLOCKED_PATTERNS.some((re) => re.test(path))) return false;
  return AD_ELIGIBLE_PATTERNS.some((re) => re.test(path));
}

/**
 * Only serve ads on the real custom domain (not *.amplifyapp.com previews, localhost or
 * other hosts), so Google never sees ads on duplicate/staging copies of the site.
 */
export function isAdEligibleHost(hostname: string | null | undefined): boolean {
  if (!hostname) return false;
  const host = hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1') return false;
  if (host.endsWith('.amplifyapp.com') || host.endsWith('.vercel.app')) return false;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      const expected = new URL(appUrl).hostname.toLowerCase();
      const bare = (h: string) => h.replace(/^www\./, '');
      return bare(host) === bare(expected);
    } catch {
      /* fall through */
    }
  }
  return true;
}
