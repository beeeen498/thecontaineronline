"use client";

import { useState } from "react";
import { useCustomer } from "@/contexts/CustomerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import PasswordRequirements from "@/components/account/PasswordRequirements/PasswordRequirements";
import { isPasswordValid } from "@/lib/passwordRules";

// ─── UpdatePasswordForm ───────────────────────────────────────
// Change the password (needs the current one). Styles: AccountPage.scss.
export default function UpdatePasswordForm() {
  const { isLoading, updateCustomer } = useCustomer();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmNewPassword) {
      setPasswordError(
        isHebrew ? "הסיסמאות אינן תואמות" : "Passwords do not match",
      );
      return;
    }

    if (
      !isPasswordValid(newPassword)
    ) {
      setPasswordError(
        isHebrew
          ? "הסיסמה אינה עומדת בדרישות"
          : "Password does not meet requirements",
      );
      return;
    }

    const result = await updateCustomer({ currentPassword, newPassword });
    if (result.success) {
      setPasswordSuccess(
        isHebrew ? "הסיסמה עודכנה בהצלחה" : "Password updated successfully",
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } else {
      const errorMsg =
        result.error === "current_password_wrong"
          ? isHebrew
            ? "הסיסמה הנוכחית שגויה"
            : "Current password is incorrect"
          : isHebrew
            ? "שגיאה בעדכון הסיסמה"
            : result.error || "Failed to update password";
      setPasswordError(errorMsg);
    }
  };

  return (
    <form className="account-page__setting-block" onSubmit={handleUpdatePassword}>
      <h3 className="account-page__setting-block-heading">
        {isHebrew ? "עדכון סיסמה" : "Update Password"}
      </h3>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-current-password">
          {isHebrew ? "סיסמה נוכחית" : "Current Password"}
        </label>
        <input
          id="account-page-current-password"
          name="currentPassword"
          className="account-page__input"
          type="password"
          dir="ltr"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
        />
      </div>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-new-password">
          {isHebrew ? "סיסמה חדשה" : "New Password"}
        </label>
        <input
          id="account-page-new-password"
          name="newPassword"
          className="account-page__input"
          type="password"
          dir="ltr"
          value={newPassword}
          onFocus={() => setPasswordFocused(true)}
          onBlur={() => setPasswordFocused(false)}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
        {passwordFocused && (
          <PasswordRequirements password={newPassword} />
        )}
      </div>

      <div className="account-page__field">
        <label className="account-page__label" htmlFor="account-page-confirm-new-password">
          {isHebrew ? "אימות סיסמה חדשה" : "Confirm New Password"}
        </label>
        <input
          id="account-page-confirm-new-password"
          name="confirmNewPassword"
          className="account-page__input"
          type="password"
          dir="ltr"
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          autoComplete="new-password"
        />
      </div>

      {passwordError && (
        <p className="account-page__error" role="alert">{passwordError}</p>
      )}
      {passwordSuccess && (
        <p className="account-page__success" role="status">{passwordSuccess}</p>
      )}

      <button
        className="account-page__btn account-page__btn--primary"
        type="submit"
        disabled={
          isLoading ||
          !currentPassword ||
          !newPassword ||
          !confirmNewPassword
        }
      >
        {isHebrew ? "עדכן סיסמה" : "Update Password"}
      </button>
    </form>
  );
}
