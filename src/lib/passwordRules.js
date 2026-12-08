// ─── Password rules ───────────────────────────────────────────
// Shown while typing a new password (sign-up, reset, account page).
// Each rule's text is in translations → passwordRules.<name>.
export const PASSWORD_RULES = {
  length: (value) => value.length >= 5,
  uppercase: (value) => /[A-Z]/.test(value),
  lowercase: (value) => /[a-z]/.test(value),
  number: (value) => /[0-9]/.test(value),
};

// { length: true, uppercase: false, ... } for one password
export function checkPassword(value) {
  return Object.fromEntries(
    Object.entries(PASSWORD_RULES).map(([name, rule]) => [name, rule(value)]),
  );
}

export function isPasswordValid(value) {
  return Object.values(checkPassword(value)).every(Boolean);
}
