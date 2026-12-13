'use client';

import React from 'react';
import { CopyFieldButton } from '@/components/CopyFieldButton';

interface LocationDisplayProps {
  location: string;
  venueName?: string;
  className?: string;
}

export default function LocationDisplay({ location, venueName, className = '' }: LocationDisplayProps) {
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="font-semibold min-w-0 flex-1">{location}</span>
      <span className="mh-event-card-loc-tools">
        <CopyFieldButton value={location} label="address" />
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mh-event-icon-btn mh-event-icon-btn--maps"
          title="Open in Google Maps"
          aria-label="Open location in Google Maps"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
        </a>
      </span>
      {venueName ? <span className="sr-only">{venueName}</span> : null}
    </div>
  );
}
