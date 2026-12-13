'use client';

import { useLayoutEffect } from 'react';

type SubpageHomeDesignBackgroundProps = {
  /** Optional body class for page-specific overrides (e.g. `membership-page-background`) */
  bodyClass?: string;
};

/**
 * Optional page-specific body class only.
 * `modernist-home` + `organic-home` are owned by root layout SSR + PublicOrganicDesignBody.
 */
export default function SubpageHomeDesignBackground({ bodyClass }: SubpageHomeDesignBackgroundProps) {
  useLayoutEffect(() => {
    if (!bodyClass) return;
    document.body.classList.add(bodyClass);
    return () => {
      document.body.classList.remove(bodyClass);
    };
  }, [bodyClass]);

  return null;
}
