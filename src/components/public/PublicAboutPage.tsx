'use client';

import PageHeaderRibbonMedia from '@/components/PageHeaderRibbonMedia';
import HomepageAboutSection from '@/components/modernist/HomepageAboutSection';

export default function PublicAboutPage() {
  return (
    <main className="mh-events-page modernist-home mh-about-page">
      <section className="mh-events-hero" aria-label="About Us">
        <PageHeaderRibbonMedia />
        <div className="mh-events-hero-scrim" aria-hidden="true" />
        <div className="mh-events-hero-content">
          <div className="mh-events-hero-kicker">
            <span className="mh-dot" aria-hidden="true" />
            <span>Event Site Test</span>
          </div>
          <h1>About Us</h1>
          <p className="mh-events-hero-lede">
            Preserve and promote the rich cultural heritage of Kerala.
          </p>
        </div>
      </section>
      <div className="mh-events-body">
        <HomepageAboutSection />
      </div>
    </main>
  );
}
