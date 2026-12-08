"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/contexts/CustomerContext";
import { useLanguage } from "@/contexts/LanguageContext";

// ─── AccountActions ───────────────────────────────────────────
// Log out, and delete the account (asks "are you sure?" first).
// Styles: AccountPage.scss.
export default function AccountActions() {
  const { isLoading, logout, deleteAccount } = useCustomer();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // ─── Logout Handler ───────────────────────────────────
  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  // ─── Delete Account Handler ───────────────────────────
  const handleDeleteAccount = async () => {
    const result = await deleteAccount();
    if (result.success) {
      router.push("/");
    } else if (result.requested) {
      // Account has orders — the shop was emailed to erase it manually
      setDeleteError(
        isHebrew
          ? "קיבלנו את בקשתך. מכיוון שיש בחשבון הזמנות, נמחק את הפרטים האישיים שלך ידנית ונעדכן אותך במייל."
          : "We've received your request. Because your account has orders, we'll erase your personal details manually and let you know by email.",
      );
    } else {
      setDeleteError(
        isHebrew ? "שגיאה במחיקת החשבון" : "Failed to delete account",
      );
    }
  };

  return (
    <>
      <div className="account-page__setting-row">
        <div className="account-page__setting-info">
          <p className="account-page__setting-title">
            {isHebrew ? "התנתקות" : "Logout"}
          </p>
          <p className="account-page__setting-description">
            {isHebrew
              ? "התנתק מהחשבון שלך"
              : "Sign out of your account"}
          </p>
        </div>
        <button
          className="account-page__btn account-page__btn--primary"
          onClick={handleLogout}
          disabled={isLoading}
        >
          {isHebrew ? "התנתקות" : "Logout"}
        </button>
      </div>

      <div className="account-page__divider" />

      {/* ─── Delete Account ───────────────────────────── */}
      <div className="account-page__setting-row">
        <div className="account-page__setting-info">
          <p className="account-page__setting-title account-page__setting-title--danger">
            {isHebrew ? "מחיקת חשבון" : "Delete Account"}
          </p>
          <p className="account-page__setting-description">
            {isHebrew
              ? "מחק את החשבון שלך לצמיתות. פעולה זו אינה ניתנת לביטול."
              : "Permanently delete your account. This action cannot be undone."}
          </p>
        </div>

        {!showDeleteConfirm ? (
          <button
            className="account-page__btn account-page__btn--danger"
            onClick={() => setShowDeleteConfirm(true)}
          >
            {isHebrew ? "מחק חשבון" : "Delete"}
          </button>
        ) : (
          <div className="account-page__confirm">
            <p className="account-page__confirm-text">
              {isHebrew
                ? "האם אתה בטוח? פעולה זו אינה ניתנת לביטול."
                : "Are you sure? This cannot be undone."}
            </p>
            {deleteError && (
              <p className="account-page__error" role="alert">{deleteError}</p>
            )}
            <div className="account-page__confirm-buttons">
              <button
                className="account-page__btn account-page__btn--danger"
                onClick={handleDeleteAccount}
                disabled={isLoading}
              >
                {isHebrew ? "כן, מחק" : "Yes, delete"}
              </button>
              <button
                className="account-page__btn account-page__btn--secondary"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {isHebrew ? "ביטול" : "Cancel"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
