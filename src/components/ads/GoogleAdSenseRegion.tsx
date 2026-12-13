'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import GoogleAdSenseSlot from '@/components/ads/GoogleAdSenseSlot';
import { useTenantSettings } from '@/components/TenantSettingsProvider';
import type { AdsenseRegionId } from '@/lib/adsense/parseAdsensePlacements';
import { isAdEligibleHost, isAdEligiblePath } from '@/lib/adsense/adEligibility';

interface GoogleAdSenseRegionProps {
  region: AdsenseRegionId;
  className?: string;
  format?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  minHeight?: number;
}

/** Minimum visible publisher text on the page before an ad may render (policy: no ads on thin/empty screens). */
const MIN_CONTENT_CHARS = 400;

function pageHasPublisherContent(): boolean {
  const main = document.querySelector('main') ?? document.body;
  const text = (main?.textContent || '').replace(/\s+/g, ' ').trim();
  if (text.length < MIN_CONTENT_CHARS) return false;
  // Still showing a loading placeholder as the main content
  if (/^loading\.{0,3}$/i.test(text)) return false;
  return true;
}

/**
 * Renders an AdSense unit only when:
 * - tenant settings enable ads and the region has a slot mapping,
 * - the current route is a public content page (not auth/admin/checkout/etc.),
 * - the host is the production custom domain,
 * - the page has finished rendering real publisher content.
 */
export default function GoogleAdSenseRegion({
  region,
  className,
  format,
  minHeight,
}: GoogleAdSenseRegionProps) {
  const { showGoogleAdsense, adsensePublisherId, adsensePlacements } = useTenantSettings();
  const pathname = usePathname();
  const [contentReady, setContentReady] = useState(false);

  const slotId = adsensePlacements[region];
  const configured = Boolean(showGoogleAdsense && adsensePublisherId && slotId);
  const pathOk = isAdEligiblePath(pathname);

  useEffect(() => {
    setContentReady(false);
    if (!configured || !pathOk || !isAdEligibleHost(window.location.hostname)) return;

    let cancelled = false;
    let attempts = 0;
    const check = () => {
      if (cancelled) return;
      if (pageHasPublisherContent()) {
        setContentReady(true);
        return;
      }
      attempts += 1;
      if (attempts < 20) window.setTimeout(check, 500); // wait up to ~10s for client data
    };
    const t = window.setTimeout(check, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [configured, pathOk, pathname]);

  if (!configured || !pathOk || !contentReady || !adsensePublisherId || !slotId) {
    return null;
  }

  return (
    <GoogleAdSenseSlot
      key={`${region}-${pathname}`}
      publisherId={adsensePublisherId}
      slotId={slotId}
      region={region}
      className={className}
      format={format}
      minHeight={minHeight}
    />
  );
}
