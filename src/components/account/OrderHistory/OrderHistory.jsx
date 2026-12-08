"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import { orderTotal } from "@/lib/price";

// ─── OrderHistory ─────────────────────────────────────────────
// The account page's "Orders" tab. Styles: AccountPage.scss.
export default function OrderHistory({ orders }) {
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const t = useTranslations();

  return (
    <div className="account-page__section">
      <h2 className="account-page__section-heading">
        {isHebrew ? "היסטוריית הזמנות" : "Order History"}
      </h2>

      {orders.length === 0 ? (
        // ─── Empty State ─────────────────────────────
        <p className="account-page__empty">
          {isHebrew
            ? "עדיין לא ביצעת הזמנות"
            : "You haven't placed any orders yet"}
        </p>
      ) : (
        // ─── Orders List ─────────────────────────────
        <div className="account-page__orders">
          {orders.map(({ node: order }) => (
            <div key={order.id} className="account-page__order">
              {/* Order Header */}
              <div className="account-page__order-header">
                <span className="account-page__order-number">
                  {isHebrew
                    ? `הזמנה #${order.orderNumber}`
                    : `Order #${order.orderNumber}`}
                </span>
                <span className="account-page__order-date">
                  {new Date(order.processedAt).toLocaleDateString(
                    isHebrew ? "he-IL" : "en-US",
                    { year: "numeric", month: "long", day: "numeric" },
                  )}
                </span>
              </div>

              {/* Order Details */}
              <div className="account-page__order-details">
                <span className="account-page__order-status">
                  {t.orderStatus[order.financialStatus] || order.financialStatus}
                </span>
                <span className="account-page__order-total">
                  {orderTotal(order)}
                </span>
              </div>

              {/* Order Items */}
              <div className="account-page__order-items">
                {order.lineItems.edges.map(({ node: item }, idx) => (
                  <p key={idx} className="account-page__order-item">
                    {item.title} × {item.quantity}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
