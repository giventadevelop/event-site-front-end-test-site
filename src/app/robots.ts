import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.keralacenter.org').replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/dashboard',
          '/profile',
          '/settings',
          '/api/',
          '/sign-in',
          '/sign-up',
          '/sso-callback',
          '/member-portal',
          '/unsubscribe-email',
          '/resubscribe-email',
          '/tasks',
          '/test-mobile',
          '/examples',
          '/scrollbar-demo',
          '/home-backup',
          '/ipartner-test',
        ],
      },
      // AdSense crawler must be able to read every public page it serves ads on
      { userAgent: 'Mediapartners-Google', allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
