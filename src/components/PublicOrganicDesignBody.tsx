'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ORGANIC_BODY_CLASSES, shouldApplyOrganicDesign } from '@/lib/publicOrganicDesign';

/**
 * SPA toggle for `modernist-home` + `organic-home`.
 * SSR first paint is owned by root layout body className; this keeps public →
 * admin / MOSC navigations in sync without a full reload.
 */
export default function PublicOrganicDesignBody() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (shouldApplyOrganicDesign(pathname)) {
      document.body.classList.add(...ORGANIC_BODY_CLASSES);
    } else {
      document.body.classList.remove(...ORGANIC_BODY_CLASSES);
    }
    return () => {
      document.body.classList.remove(...ORGANIC_BODY_CLASSES);
    };
  }, [pathname]);

  return null;
}
