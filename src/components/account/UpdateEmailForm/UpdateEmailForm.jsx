"use client";

import { useState } from "react";
import { useCustomer } from "@/contexts/CustomerContext";
import { useLanguage } from "@/contexts/LanguageContext";

// ─── UpdateEmailForm ──────────────────────────────────────────
// Change the account's email (needs the current email and password).
// Styles: AccountPage.scss.
export default function UpdateEmailForm() {
  const { customer, isLoading, updateCustomer } = useCustomer();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const [newEmail, setNewEmail] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [emailError, setEmailError] = useState("");
  const [currentEmail, setCurrentEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess("");

    if (!currentEmail || !newEmail || !emailPassword) return;

    // ─── Verify current email matches ─────────────────
    if (currentEmail !== customer.email) {
      setEmailError(
        isHebrew ? "האימייל הנוכחי שגוי" : "Current email is incorrect",
      );
      return;
    }

    const result = await updateCustomer({
      email: newEmail,
      currentPassword: emailPassword,
    });
    setEmailPassword("");
    if (result.success) {
      setEmailSuccess(
        isHebrew ? "האימייל עודכן בהצלחה" : "Email updated successfully",
      );
      setCurrentEmail("");
      setNewEmail("");
    } else if (result.error === "current_password_wrong") {
      setEmailError(
        isHebrew ? "הסיסמה הנוכחית שגויה" : "Current password is incorrect",
      );
    } else {
      setEmailError(
        isHebrew
          ? "שגיאה בעדכון האימייל"
          : result.error || "Failed to update email",
      );
    }
  };

  return (
    <form className="account-page__setting-block" onSubmit={handleUpdateEmail}>
      <h3 className="account-page__setting-block-heading">
        {isHebrew ? "עדכון אימייל" : "Update Email"}
      </h3>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-current-email">
          {isHebrew ? "אימייל נוכחי" : "Current Email"}
        </label>
        <input
          id="account-page-current-email"
          name="currentEmail"
          className="account-page__input"
          type="email"
          dir="ltr"
          spellCheck={false}
          autoCapitalize="off"
          value={currentEmail}
          onChange={(e) => setCurrentEmail(e.target.value)}
          autoComplete="email"
        />
      </div>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-new-email">
          {isHebrew ? "אימייל חדש" : "New Email"}
        </label>
        <input
          id="account-page-new-email"
          name="newEmail"
          className="account-page__input"
          type="email"
          dir="ltr"
          spellCheck={false}
          autoCapitalize="off"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          autoComplete="email"
        />
      </div>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-email-password">
          {isHebrew ? "סיסמה נוכחית" : "Current Password"}
        </label>
        <input
          id="account-page-email-password"
          name="emailPassword"
          className="account-page__input"
          type="password"
          dir="ltr"
          value={emailPassword}
          onChange={(e) => setEmailPassword(e.target.value)}
          autoComplete="current-password"
        />
      </div>

      {emailError && (
        <p className="account-page__error" role="alert">{emailError}</p>
      )}
      {emailSuccess && (
        <p className="account-page__success" role="status">{emailSuccess}</p>
      )}

      <button
        className="account-page__btn account-page__btn--primary"
        type="submit"
        disabled={isLoading || !currentEmail || !newEmail || !emailPassword}
      >
        {isHebrew ? "עדכן אימייל" : "Update Email"}
      </button>
    </form>
  );
}
