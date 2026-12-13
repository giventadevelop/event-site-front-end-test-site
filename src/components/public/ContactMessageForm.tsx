'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Mail, Phone, Send } from 'lucide-react';
import {
  CONTACT_FORM_TEXT,
  submitContactForm,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormField,
} from '@adwiise/site-features/contact-form';

type FieldName = ContactFormField;

export default function ContactMessageForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  function clearError(field: FieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      if (Object.keys(next).length === 0) {
        setStatus('idle');
        setStatusMessage('');
      }
      return next;
    });
  }

  function validate(): ContactFormErrors {
    return validateContactForm({ name, email, phone, message, consent });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setStatusMessage(CONTACT_FORM_TEXT.invalidSummary);
      return;
    }

    setSubmitting(true);
    setStatus('idle');
    setStatusMessage('');

    // Path A: default proxy → batch ContactFormEmailJobService (tenant header/logo + footer HTML).
    // Do not use send-html (promotion send-test) for public contact — different branding.
    const result = await submitContactForm(
      { name, email, phone, message, consent },
      { toEmail: 'sales@giventa.com' }
    );
    try {
      if (!result.ok) {
        console.error('[ContactMessageForm] send failed', result);
        setStatus('error');
        setStatusMessage(CONTACT_FORM_TEXT.sendFailed);
        return;
      }

      setStatus('success');
      setStatusMessage(CONTACT_FORM_TEXT.sent);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setConsent(false);
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mh-contact-form-section" aria-label="Send a message">
      <div className="mh-section-head">
        <span className="mh-eyebrow">Have a question?</span>
      </div>
      <h2 className="mh-h2 mh-home-events-heading">Drop a line</h2>
      <p className="mh-home-events-lede mh-contact-form-lede">
        Send a note to Event Site Test. We will reply to the email address you enter.
      </p>

      <form className="mh-contact-form" onSubmit={handleSubmit} noValidate>
        <div className="mh-contact-form-row">
          <div>
            <label htmlFor="contact-name">Name *</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError('name');
              }}
              aria-invalid={errors.name ? true : undefined}
              className={errors.name ? 'is-invalid' : undefined}
            />
            {errors.name && <p className="mh-contact-form-error">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="contact-email">Email *</label>
            <span className="mh-contact-input-icon">
              <Mail aria-hidden="true" />
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError('email');
                }}
                aria-invalid={errors.email ? true : undefined}
                className={errors.email ? 'is-invalid' : undefined}
              />
            </span>
            {errors.email && <p className="mh-contact-form-error">{errors.email}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="contact-phone">Phone (optional)</label>
          <span className="mh-contact-input-icon">
            <Phone aria-hidden="true" />
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </span>
        </div>

        <div>
          <label htmlFor="contact-message">Message *</label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              clearError('message');
            }}
            aria-invalid={errors.message ? true : undefined}
            className={errors.message ? 'is-invalid' : undefined}
          />
          {errors.message && <p className="mh-contact-form-error">{errors.message}</p>}
        </div>

        <label className="mh-contact-form-consent" htmlFor="contact-consent">
          <input
            id="contact-consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              clearError('consent');
            }}
          />
          <span>I agree that my submitted data is being collected and stored (required).</span>
        </label>
        {errors.consent && <p className="mh-contact-form-error">{errors.consent}</p>}

        {statusMessage && (
          <div
            className={`mh-contact-form-status${status === 'success' ? ' is-success' : ' is-error'}`}
            role={status === 'success' ? 'status' : 'alert'}
          >
            {status === 'success' ? (
              <CheckCircle2 className="mh-contact-form-status-icon" aria-hidden="true" />
            ) : (
              <AlertCircle className="mh-contact-form-status-icon" aria-hidden="true" />
            )}
            <div>
              <strong className="mh-contact-form-status-title">
                {status === 'success' ? 'Message sent' : 'Please check the form'}
              </strong>
              <p>{statusMessage}</p>
            </div>
          </div>
        )}

        <div className="mh-contact-form-actions">
          <button type="submit" className="mh-btn mh-btn-primary" disabled={submitting}>
            {submitting ? (
              <Loader2 className="mh-contact-form-spin" aria-hidden="true" />
            ) : (
              <Send aria-hidden="true" />
            )}
            {submitting ? 'Sending…' : 'Send Your Message'}
          </button>
        </div>
      </form>
    </section>
  );
}
