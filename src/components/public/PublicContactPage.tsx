'use client';

import PageHeaderRibbonMedia from '@/components/PageHeaderRibbonMedia';
import HomepageContactSection from '@/components/modernist/HomepageContactSection';
import ContactMessageForm from '@/components/public/ContactMessageForm';

export default function PublicContactPage() {
  return (
    <main className="mh-events-page modernist-home mh-contact-page">
      <section className="mh-events-hero" aria-label="Contact">
        <PageHeaderRibbonMedia />
        <div className="mh-events-hero-scrim" aria-hidden="true" />
        <div className="mh-events-hero-content">
          <div className="mh-events-hero-kicker">
            <span className="mh-dot" aria-hidden="true" />
            <span>Event Site Test</span>
          </div>
          <h1>Contact Us</h1>
          <p className="mh-events-hero-lede">
            Reach the Event Site Test team.
          </p>
        </div>
      </section>
      <div className="mh-events-body">
        <HomepageContactSection />
        <ContactMessageForm />
      </div>
    </main>
  );
}
