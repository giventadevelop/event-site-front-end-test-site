'use client';

import { useTenantSettings } from '@/components/TenantSettingsProvider';
import { CopyFieldButton } from '@/components/CopyFieldButton';
import { ShareButton } from '@/components/ShareButton';
import { InstagramIcon } from '@/components/icons/InstagramIcon';
import { formatTenantFooterAddress } from '@/lib/resolveTenantOrganizationIdentity';

function MapsIconLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mh-event-icon-btn mh-event-icon-btn--maps"
      title={label}
      aria-label={label}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
        />
      </svg>
    </a>
  );
}

const KCNJ_CONTACT_EMAIL = 'keralacenternj@gmail.com';
const KCNJ_CONTACT_PHONE = '(973) 482-6159';

export default function HomepageContactSection() {
  const { settings, organization, organizationIdentity } = useTenantSettings();
  const contactEmail =
    organization?.contactEmail?.trim() ||
    settings?.email?.trim() ||
    KCNJ_CONTACT_EMAIL;
  const contactPhone =
    organization?.contactPhone?.trim() ||
    settings?.phoneNumber?.trim() ||
    KCNJ_CONTACT_PHONE;
  const addressLines = formatTenantFooterAddress(
    organizationIdentity,
    organization?.organizationName
  );
  const displayAddressLines =
    addressLines.length > 0 ? addressLines : ['Event Site Test', 'Demo satellite'];
  const addressCopyText = displayAddressLines.join('\n');
  const mapsQuery = encodeURIComponent(addressCopyText.replace(/\n/g, ', '));
  const hasAnySocial =
    settings?.facebookUrl?.trim() ||
    settings?.instagramUrl?.trim() ||
    settings?.twitterUrl?.trim() ||
    settings?.linkedinUrl?.trim() ||
    settings?.youtubeUrl?.trim() ||
    settings?.tiktokUrl?.trim();

  return (
    <section id="contact" className="mh-section mh-contact" aria-label="Get in touch">
      <div className="mh-section-head" style={{ marginBottom: 12 }}>
        <span id="contact-label" className="mh-eyebrow">Contact</span>
      </div>
      <h2 className="mh-h2 mh-home-events-heading">Get in Touch</h2>
      <p className="mh-home-events-lede mh-contact-lede">
        Connect with us to learn more about our community initiatives and how you can get involved
        in preserving and promoting Malayali culture across the United States. Join us in fostering
        cultural exchange and building stronger connections within our diverse communities.
      </p>

      <div className="mh-contact-grid">
        <div className="mh-contact-card mh-contact-card--location">
          <div className="mh-contact-card-inner">
            <a
              className="mh-contact-icon mh-contact-icon--location"
              href={`https://maps.google.com/?q=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open location in Google Maps"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </a>
            <div className="mh-contact-card-copy">
              <h3>
                Location
                <a
                  className="mh-contact-card-go"
                  href={`https://maps.google.com/?q=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Map
                </a>
              </h3>
              <div className="mh-contact-detail-row">
                <p>
                  <span className="mh-contact-first-line">
                    <span>{displayAddressLines[0]}</span>
                    <span className="mh-event-card-loc-tools">
                      <CopyFieldButton value={addressCopyText} label="address" />
                      <MapsIconLink
                        href={`https://maps.google.com/?q=${mapsQuery}`}
                        label="Open location in Google Maps"
                      />
                      <ShareButton
                        url="/contact"
                        title="Event Site Test"
                        text="Reach the Event Site Test team."
                      />
                    </span>
                  </span>
                  {displayAddressLines.slice(1).map((line, index) => (
                    <span key={`${line}-${index}`}>
                      <br />
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {contactPhone ? (
          <div className="mh-contact-card mh-contact-card--phone">
            <div className="mh-contact-card-inner">
              <a
                className="mh-contact-icon mh-contact-icon--phone"
                href={`tel:${contactPhone.replace(/\s/g, '')}`}
                aria-label={`Call ${contactPhone}`}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </a>
              <div className="mh-contact-card-copy">
                <h3>
                  Phone
                  <a className="mh-contact-card-go" href={`tel:${contactPhone.replace(/\s/g, '')}`}>
                    Call
                  </a>
                </h3>
                <div className="mh-contact-detail-row">
                  <p className="mh-contact-first-line">
                    <a href={`tel:${contactPhone.replace(/\s/g, '')}`}>{contactPhone}</a>
                    <CopyFieldButton value={contactPhone} label="phone number" />
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {contactEmail ? (
          <div className="mh-contact-card mh-contact-card--email">
            <div className="mh-contact-card-inner">
              <a
                className="mh-contact-icon mh-contact-icon--email"
                href={`mailto:${contactEmail}`}
                aria-label={`Email ${contactEmail}`}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </a>
              <div className="mh-contact-card-copy">
                <h3>
                  Email
                  <a className="mh-contact-card-go" href={`mailto:${contactEmail}`}>
                    Write
                  </a>
                </h3>
                <div className="mh-contact-detail-row">
                  <p className="mh-contact-first-line">
                    <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                    <CopyFieldButton value={contactEmail} label="email address" />
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {hasAnySocial ? (
          <div className="mh-contact-card group">
            <div className="mh-contact-card-inner">
              <div className="mh-contact-icon mh-contact-icon--social">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2M9 4h6"
                  />
                </svg>
              </div>
              <div className="mh-contact-card-copy">
                <h3>Social Media</h3>
                <div className="mh-contact-social-row">
                  {settings?.facebookUrl?.trim() && (
                    <a
                      href={settings.facebookUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--facebook"
                      title="Follow us on Facebook"
                      aria-label="Follow us on Facebook"
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>
                  )}
                  {settings?.instagramUrl?.trim() && (
                    <a
                      href={settings.instagramUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--instagram"
                      title="Follow us on Instagram"
                      aria-label="Follow us on Instagram"
                    >
                      <InstagramIcon className="w-6 h-6" />
                    </a>
                  )}
                  {settings?.twitterUrl?.trim() && (
                    <a
                      href={settings.twitterUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--twitter"
                      title="Follow us on X (Twitter)"
                      aria-label="Follow us on X (Twitter)"
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                  )}
                  {settings?.linkedinUrl?.trim() && (
                    <a
                      href={settings.linkedinUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--linkedin"
                      title="Connect with us on LinkedIn"
                      aria-label="Connect with us on LinkedIn"
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.047-1.852-3.047-1.853 0-2.136 1.445-2.136 2.939v5.677H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  )}
                  {settings?.youtubeUrl?.trim() && (
                    <a
                      href={settings.youtubeUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--youtube"
                      title="Subscribe to our YouTube channel"
                      aria-label="Subscribe to our YouTube channel"
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </a>
                  )}
                  {settings?.tiktokUrl?.trim() && (
                    <a
                      href={settings.tiktokUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mh-contact-social-btn mh-contact-social-btn--tiktok"
                      title="Follow us on TikTok"
                      aria-label="Follow us on TikTok"
                    >
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mh-contact-cta">
        <div className="mh-contact-cta-pill">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span>Ready to connect? Reach out and join our vibrant community</span>
        </div>
      </div>
    </section>
  );
}
