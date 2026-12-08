"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/contexts/CustomerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import "./AccountPage.scss";
import OrderHistory from "@/components/account/OrderHistory/OrderHistory";
import UpdateEmailForm from "@/components/account/UpdateEmailForm/UpdateEmailForm";
import UpdatePasswordForm from "@/components/account/UpdatePasswordForm/UpdatePasswordForm";
import AccountActions from "@/components/account/AccountActions/AccountActions";

// ─── AccountPage ──────────────────────────────────────────────
// Protected page — redirects to /account/login if not logged in
// Two columns: sidebar (tabs) + content (orders or settings)
export default function AccountPage() {
  const { customer, isLoggedIn, isLoading } = useCustomer();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const router = useRouter();

  // ─── Active Tab State ─────────────────────────────────
  const [activeTab, setActiveTab] = useState("orders");

  // ─── Redirect if not logged in ────────────────────────
  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push("/account/login");
    }
  }, [isLoggedIn, isLoading, router]);

  // ─── Loading State ────────────────────────────────────
  if (isLoading || !customer) {
    return (
      <div className="account-page__loading">
        <p>{isHebrew ? "טוען..." : "Loading..."}</p>
      </div>
    );
  }

  return (
    <div className={`account-page ${isHebrew ? "account-page--rtl" : ""}`}>
      {/* ─── Sidebar ──────────────────────────────────────── */}
      <aside className="account-page__sidebar">
        {/* Navigation */}
        <nav className="account-page__nav">
          <button
            className={`account-page__nav-item ${activeTab === "orders" ? "account-page__nav-item--active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            {isHebrew ? "הזמנות" : "Orders"}
          </button>
          <button
            className={`account-page__nav-item ${activeTab === "settings" ? "account-page__nav-item--active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            {isHebrew ? "הגדרות" : "Settings"}
          </button>
        </nav>
      </aside>

      {/* ─── Main Content ─────────────────────────────────── */}
      <div className="account-page__content">
        {/* ─── Greeting ───────────────────────────────────────── */}
        <p className="account-page__greeting">
          {isHebrew
            ? `שלום, ${customer.firstName}!`
            : `Welcome, ${customer.firstName}!`}
        </p>

        {activeTab === "orders" && <OrderHistory orders={customer.orders?.edges || []} />}

        {/* ─── Settings Tab ─────────────────────────────────── */}
        {activeTab === "settings" && (
          <div className="account-page__section">
            <h2 className="account-page__section-heading">
              {isHebrew ? "הגדרות חשבון" : "Account Settings"}
            </h2>

            <div className="account-page__settings">
              <UpdateEmailForm />
              <div className="account-page__divider" />
              <UpdatePasswordForm />
              <div className="account-page__divider" />
              <AccountActions />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
