'use client';

import { useTranslations } from '@/hooks/useTranslations';
import { checkPassword } from '@/lib/passwordRules';
import './PasswordRequirements.scss';

// ─── PasswordRequirements ─────────────────────────────────────
// The ✓/✗ list under a new-password box (rules: src/lib/passwordRules.js).
export default function PasswordRequirements({ password }) {
  const t = useTranslations();
  return (
    <ul className="password-requirements">
      {Object.entries(checkPassword(password)).map(([name, met]) => (
        <li
          key={name}
          className={`password-requirements__item ${met ? 'password-requirements__item--met' : ''}`}
        >
          {met ? '✓' : '✗'} {t.passwordRules[name]}
        </li>
      ))}
    </ul>
  );
}
