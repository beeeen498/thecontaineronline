'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { resetCustomerPassword } from '@/app/actions/customer';
import { isShopResetUrl } from '@/lib/resetUrl';
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import './ConfirmResetPage.scss';
import PasswordRequirements from '@/components/account/PasswordRequirements/PasswordRequirements';
import { isPasswordValid } from '@/lib/passwordRules';

// ─── ConfirmResetPage ─────────────────────────────────────────
// Handles the actual password reset after clicking email link
// Reads reset_url from URL params
// Calls customerResetByUrl mutation with new password

export default function ConfirmResetPage() {
  const { language } = useLanguage();
  const isHebrew = language === 'Hebrew';
  const router = useRouter();
  const searchParams = useSearchParams();
  // Only this shop's reset addresses (src/lib/resetUrl.js)
  const rawResetUrl = searchParams.get('reset_url');
  const resetUrl = isShopResetUrl(rawResetUrl) ? rawResetUrl : null;

  // ─── Form State ───────────────────────────────────────
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordFocused, setPasswordFocused] = useState(false);

  // ─── Error Translations ───────────────────────────────
  const ERROR_TRANSLATIONS = {
    'Token expired': 'הקישור פג תוקף, בקש קישור חדש',
    'Customer reset token is invalid': 'הקישור אינו תקין, בקש קישור חדש',
    'Invalid reset link': 'הקישור אינו תקין, בקש קישור חדש',
    'Password does not meet requirements': 'הסיסמה אינה עומדת בדרישות',
    'Too many tries. Please wait a few minutes and try again.': 'יותר מדי ניסיונות. נא להמתין כמה דקות ולנסות שוב.',
  };

  // ─── Invalid URL State ────────────────────────────────
  if (!resetUrl) {
    return (
      <div className={`confirm-reset-page ${isHebrew ? 'confirm-reset-page--rtl' : ''}`}>
        <div className="confirm-reset-page__box">
          <h1 className="confirm-reset-page__heading">
            {isHebrew ? 'קישור לא תקין' : 'Invalid Link'}
          </h1>
          <p className="confirm-reset-page__description">
            {isHebrew
              ? 'הקישור לאיפוס הסיסמה אינו תקין או פג תוקף.'
              : 'The password reset link is invalid or has expired.'
            }
          </p>
        </div>
      </div>
    );
  }

  // ─── Submit Handler ───────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // ─── Validate passwords match ──────────────────────
    if (password !== confirmPassword) {
      setError(isHebrew ? 'הסיסמאות אינן תואמות' : 'Passwords do not match');
      return;
    }

    // ─── Validate password requirements ───────────────
    if (!isPasswordValid(password)) {
      setError(isHebrew ? 'הסיסמה אינה עומדת בדרישות' : 'Password does not meet requirements');
      return;
    }

    setIsLoading(true);
    try {
      // Checked again and sent to Shopify by the server (src/app/actions/customer.js)
      const result = await resetCustomerPassword({ resetUrl, password });

      if (!result.success) {
        const msg = result.error;
        if (!msg) setError(isHebrew ? 'שגיאה באיפוס הסיסמה' : 'Failed to reset password');
        else setError(isHebrew ? (ERROR_TRANSLATIONS[msg] || msg) : msg);
        return;
      }

      // ─── Success — redirect to login ─────────────────
      router.push('/account/login?reset=success');
    } catch (err) {
      setError(isHebrew ? 'שגיאה באיפוס הסיסמה' : 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`confirm-reset-page ${isHebrew ? 'confirm-reset-page--rtl' : ''}`}>
      <div className="confirm-reset-page__box">

        {/* ─── Heading ──────────────────────────────────── */}
        <h1 className="confirm-reset-page__heading">
          {isHebrew ? 'סיסמה חדשה' : 'New Password'}
        </h1>

        {/* ─── Error Message ────────────────────────────── */}
        {error && (
          <p className="confirm-reset-page__error" role="alert">{error}</p>
        )}

        {/* ─── Form ─────────────────────────────────────── */}
        <form className="confirm-reset-page__form" onSubmit={handleSubmit}>

          {/* New Password */}
          <div className="confirm-reset-page__field">
            <label className="confirm-reset-page__label" htmlFor="confirm-reset-page-password">
              {isHebrew ? 'סיסמה חדשה' : 'New Password'}
            </label>
            <div className="confirm-reset-page__input-wrapper" dir="ltr">
              <input
                id="confirm-reset-page-password"
                name="password"
                className="confirm-reset-page__input"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                value={password}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="confirm-reset-page__password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? (isHebrew ? 'הסתר סיסמה' : 'Hide password') : (isHebrew ? 'הצג סיסמה' : 'Show password')}
              >
                {showPassword ? <FaEye size={16} /> : <FaEyeSlash size={16} />}
              </button>
            </div>

            {/* ─── Password Requirements ─────────────────── */}
            {passwordFocused && (
              <PasswordRequirements password={password} />
            )}
          </div>

          {/* Confirm Password */}
          <div className="confirm-reset-page__field">
            <label className="confirm-reset-page__label" htmlFor="confirm-reset-page-confirm-password">
              {isHebrew ? 'אימות סיסמה' : 'Confirm Password'}
            </label>
            <input
              id="confirm-reset-page-confirm-password"
              name="confirmPassword"
              className="confirm-reset-page__input"
              type={showPassword ? 'text' : 'password'}
              dir="ltr"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {/* Submit */}
          <button
            className="confirm-reset-page__submit"
            type="submit"
            disabled={isLoading}
          >
            {isLoading
              ? (isHebrew ? 'מאפס...' : 'Resetting...')
              : (isHebrew ? 'שמור סיסמה חדשה' : 'Save New Password')
            }
          </button>

        </form>

      </div>
    </div>
  );
}