'use client';

import { useState } from 'react';
import { BsFillTelephoneFill } from 'react-icons/bs';
import { IoLogoWhatsapp } from 'react-icons/io';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/hooks/useTranslations';
import { sendContactEmail } from '@/app/actions/sendEmail';
import Turnstile from '@/components/shared/Turnstile/Turnstile';
import './ContactUs.scss';

// ─── Constants ────────────────────────────────────────────────
const PHONE_NUMBER = '+972553000357';
// Cloudflare Turnstile site key (public). Not set → no human check.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// ─── ContactUs ────────────────────────────────────────────────
// Contact form with email sending via Resend
// Fields: full name, phone, email, message

export default function ContactUs() {
  const { language } = useLanguage();
  const t = useTranslations();
  const isHebrew = language === 'Hebrew';

  // ─── State ──────────────────────────────────────────────
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    message: '',
    website: '', // honeypot — hidden from real visitors
  });

  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState(null);
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ─── Human check ────────────────────────────────────────
  // Tokens are single-use: bumping `turnstileKey` re-mounts the
  // widget to get a fresh one after each send attempt.
  const [turnstileToken, setTurnstileToken] = useState(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  // True when Cloudflare's check couldn't run (blocked, down, ...)
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  const handleTurnstileToken = (token) => {
    setTurnstileToken(token);
    if (token) setTurnstileFailed(false);
  };

  // ─── Handlers ───────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleWhatsapp = () => {
    const message = isHebrew ? 'שלום! יש לי שאלה :)' : 'Hello! I have a question :)';
    window.open(`https://wa.me/${PHONE_NUMBER}/?text=${encodeURIComponent(message)}`);
  };

  // ─── Validation ─────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'fullName';
    if (!formData.phone.trim()) {
      newErrors.phone = 'phone';
    } else if (!/^[0-9+\-()\s]{6,30}$/.test(formData.phone.trim())) {
      newErrors.phone = 'phoneInvalid';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'email';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'emailInvalid';
    }
    if (!formData.message.trim()) newErrors.message = 'message';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ─── Submit ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSendError(null);
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setSendError(turnstileFailed ? 'captchaFailed' : 'captcha');
      return;
    }

    setIsLoading(true);
    let result;
    try {
      result = await sendContactEmail({ ...formData, turnstileToken });
    } catch {
      result = { success: false };
    }
    setIsLoading(false);
    setTurnstileToken(null);
    setTurnstileKey((k) => k + 1);

    if (result.success) {
      setIsSent(true);
      setFormData({ fullName: '', phone: '', email: '', message: '', website: '' });
    } else {
      setSendError(
        result.error === 'rate_limited'
          ? 'rateLimited'
          : result.error === 'captcha'
            ? 'captcha'
            : 'sendFailed',
      );
    }
  };

  return (
    <section
      id="contact"
      className={`contact ${isHebrew ? 'contact--rtl' : ''}`}
    >
      <div className="contact__inner">

        {/* ─── Heading ──────────────────────────────────── */}
        <div className="contact__text">
          <h2 className="contact__heading">{t.contact.heading}</h2>
          <p className="contact__description">{t.contact.text}</p>
        </div>

        {/* ─── Form ─────────────────────────────────────── */}
        <form className="contact__form" onSubmit={handleSubmit}>

          {/* full name */}
          <input
            type="text"
            name="fullName"
            aria-label={t.contact.fullName}
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? 'contact-fullName-error' : undefined}
            autoComplete="name"
            placeholder={t.contact.fullName}
            maxLength={100}
            value={formData.fullName}
            onChange={handleChange}
            dir={isHebrew ? 'rtl' : 'ltr'}
          />
          {errors.fullName && (
            <span id="contact-fullName-error" className="contact__error">{t.contact.errors[errors.fullName]}</span>
          )}

          {/* phone */}
          <input
            type="tel"
            name="phone"
            aria-label={t.contact.phone}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
            autoComplete="tel"
            placeholder={t.contact.phone}
            maxLength={30}
            value={formData.phone}
            onChange={handleChange}
            dir="ltr" /* typed left-to-right in both languages (@, +972-…) */
          />
          {errors.phone && (
            <span id="contact-phone-error" className="contact__error">{t.contact.errors[errors.phone]}</span>
          )}

          {/* email */}
          <input
            type="email"
            name="email"
            aria-label={t.contact.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            autoComplete="email"
            spellCheck={false}
            placeholder={t.contact.email}
            maxLength={200}
            value={formData.email}
            onChange={handleChange}
            dir="ltr" /* typed left-to-right in both languages (@, +972-…) */
          />
          {errors.email && (
            <span id="contact-email-error" className="contact__error">{t.contact.errors[errors.email]}</span>
          )}

          {/* message */}
          <textarea
            name="message"
            aria-label={t.contact.message}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            placeholder={t.contact.message}
            maxLength={5000}
            value={formData.message}
            onChange={handleChange}
            dir={isHebrew ? 'rtl' : 'ltr'}
          />
          {errors.message && (
            <span id="contact-message-error" className="contact__error">{t.contact.errors[errors.message]}</span>
          )}

          {/* honeypot — hidden from people and screen readers, bots fill it */}
          <input
            type="text"
            name="website"
            value={formData.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', opacity: 0, pointerEvents: 'none' }}
          />

          {/* human check — hidden once the message is sent */}
          {!isSent && (
            <Turnstile
              key={turnstileKey}
              siteKey={TURNSTILE_SITE_KEY}
              language={language}
              onToken={handleTurnstileToken}
              onError={() => setTurnstileFailed(true)}
            />
          )}

          {sendError && (
            <span className="contact__error" role="alert">{t.contact.errors[sendError]}</span>
          )}

          {/* submit */}
          <button
            type="submit"
            className={`contact__btn ${isSent ? 'contact__btn--sent' : ''}`}
            disabled={isLoading || isSent}
          >
            {isSent ? t.contact.sent : isLoading ? t.contact.sending : t.contact.send}
          </button>

          {/* announces "sent" to screen readers (the button text alone isn't read out) */}
          <p className="contact__status" role="status">{isSent ? t.contact.sent : ''}</p>

        </form>

        {/* ─── Icons ────────────────────────────────────── */}
        <div className="contact__icons">
          <a href={`tel:${PHONE_NUMBER}`} aria-label="Phone">
            <BsFillTelephoneFill size={30} />
          </a>
          <button onClick={handleWhatsapp} aria-label="WhatsApp">
            <IoLogoWhatsapp size={30} />
          </button>
        </div>

      </div>
    </section>
  );
}