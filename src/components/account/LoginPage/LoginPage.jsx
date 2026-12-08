"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCustomer } from "@/contexts/CustomerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import "./LoginPage.scss";

// ─── LoginPage ────────────────────────────────────────────────
// Handles customer login
// Redirects to /account on success
// Shows error message on failure

export default function LoginPage() {
  const { login, isLoading, isLoggedIn } = useCustomer();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const router = useRouter();
  const searchParams = useSearchParams();

  // ─── Form State ───────────────────────────────────────
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const resetSuccess = searchParams?.get("reset") === "success";

  // ─── Submit Handler ───────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login({ email, password });

    if (result.success) {
      router.push("/account");
    } else {
      setError(result.error || (isHebrew ? "שגיאה בהתחברות" : "Login failed"));
    }
  };

  // ─── Redirect if already logged in ───────────────────
  useEffect(() => {
    if (!isLoading && isLoggedIn) {
      router.push("/account");
    }
  }, [isLoggedIn, isLoading, router]);

  // ─── Error translations ───────────────────
  const ERROR_TRANSLATIONS = {
    "Unidentified customer": "האימייל או הסיסמה שגויים",
    "Too many tries. Please wait a few minutes and try again.": "יותר מדי ניסיונות. נא להמתין כמה דקות ולנסות שוב.",
    "Invalid credentials": "האימייל או הסיסמה שגויים",
    "Customer is disabled": "החשבון מושבת",
  };

  // ─── Display Error ────────────────────────────────────
  const displayError = isHebrew
    ? ERROR_TRANSLATIONS[error] || error
    : error === "Unidentified customer" || error === "Invalid credentials"
      ? "Incorrect email or password"
      : error;

  return (
    <div className={`login-page ${isHebrew ? "login-page--rtl" : ""}`}>
      <div className="login-page__box">
        {/* ─── Heading ──────────────────────────────────── */}
        <h1 className="login-page__heading">
          {isHebrew ? "התחברות" : "Login"}
        </h1>
        {/* ─── Error Message ────────────────────────────── */}
        {error && <p className="login-page__error" role="alert">{displayError}</p>}

        {/* ─── Success Message ────────────────────────────────────────── */}
        {resetSuccess && (
          <p className="login-page__success" role="status">
            {isHebrew
              ? "הסיסמה אופסה בהצלחה. התחבר עם הסיסמה החדשה שלך."
              : "Password reset successfully. Login with your new password."}
          </p>
        )}
        {/* ─── Form ─────────────────────────────────────── */}
        <form className="login-page__form" onSubmit={handleSubmit}>
          {/* Email */}
          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-page-email">
              {isHebrew ? "אימייל" : "Email"}
            </label>
            <input
              id="login-page-email"
              name="email"
              className="login-page__input"
              type="email"
              dir="ltr"
              spellCheck={false}
              autoCapitalize="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-page-password">
              {isHebrew ? "סיסמה" : "Password"}
            </label>
            <div className="login-page__input-wrapper" dir="ltr">
              <input
                id="login-page-password"
                name="password"
                className="login-page__input"
                type={showPassword ? "text" : "password"}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="login-page__password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? (isHebrew ? "הסתר סיסמה" : "Hide password") : (isHebrew ? "הצג סיסמה" : "Show password")}
              >
                {showPassword ? <FaEye size={16} /> : <FaEyeSlash size={16} />}
              </button>
            </div>
          </div>

          {/* ─── Forgot Password ──────────────────────────────── */}
          <Link href="/account/reset" className="login-page__forgot">
            {isHebrew ? "שכחת סיסמה?" : "Forgot password?"}
          </Link>

          {/* Submit */}
          <button
            className="login-page__submit"
            type="submit"
            disabled={isLoading}
          >
            {isLoading
              ? isHebrew
                ? "מתחבר..."
                : "Logging in..."
              : isHebrew
                ? "התחברות"
                : "Login"}
          </button>
        </form>
        {/* ─── Register Link ────────────────────────────── */}
        <p className="login-page__register">
          {isHebrew ? "אין לך חשבון?" : "Don't have an account?"}{" "}
          <Link href="/account/register">
            {isHebrew ? "הירשם" : "Register"}
          </Link>
        </p>
      </div>
    </div>
  );
}
