"use server";

import { cookies, headers } from "next/headers";
import {
  customerCreate,
  customerAccessTokenCreate,
  customerAccessTokenDelete,
  getCustomer,
  customerUpdate,
  customerResetByUrl,
} from "@/lib/shopifyQueries";
import { isShopResetUrl } from "@/lib/resetUrl";
import { isPasswordValid } from "@/lib/passwordRules";
import { deleteCustomer } from "@/lib/shopifyAdmin";
import { sendShopEmail } from "@/lib/email";
import { CUSTOMER_COOKIE as COOKIE } from "@/lib/session";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";

// ─── Limits (per visitor IP; deletion emails per customer) ───
// Shopify also limits logins; these stop scripted floods early.
const TEN_MINUTES = 10 * 60 * 1000;
const loginLimited = createRateLimiter({ windowMs: TEN_MINUTES, max: 10 });
const registerLimited = createRateLimiter({ windowMs: TEN_MINUTES, max: 5 });
const resetLimited = createRateLimiter({ windowMs: TEN_MINUTES, max: 5 });
const deletionEmailLimited = createRateLimiter({ windowMs: 24 * 60 * 60 * 1000, max: 1 });
// Shown as is in English; the pages translate it to Hebrew
const TOO_MANY_TRIES = "Too many tries. Please wait a few minutes and try again.";

async function visitorIp() {
  return clientIp(await headers());
}

// ─── Customer session (server only) ───────────────────────────
// The Shopify customer access token lives in an httpOnly cookie, so
// page scripts (including third-party widgets) can never read it.

async function setTokenCookie({ accessToken, expiresAt }) {
  (await cookies()).set(COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt ? new Date(expiresAt) : undefined,
  });
}

async function readToken() {
  return (await cookies()).get(COOKIE)?.value || null;
}

async function clearTokenCookie() {
  (await cookies()).delete(COOKIE);
}

function firstError(errors) {
  return errors?.length ? errors[0].message : null;
}

function isString(value, max = 500) {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}

// ─── Current customer (null when logged out) ─────────────────
export async function getCurrentCustomer() {
  const token = await readToken();
  if (!token) return null;
  try {
    const customer = await getCustomer(token);
    if (!customer) await clearTokenCookie(); // expired or revoked
    return customer || null;
  } catch {
    return null;
  }
}

// ─── Move an old localStorage token into the cookie (one time) ──
export async function adoptLegacyToken(token) {
  if (!isString(token, 200)) return null;
  try {
    const customer = await getCustomer(token);
    if (!customer) return null;
    await setTokenCookie({ accessToken: token });
    return customer;
  } catch {
    return null;
  }
}

// ─── Login ────────────────────────────────────────────────────
export async function loginCustomer({ email, password } = {}) {
  if (loginLimited(await visitorIp())) return { success: false, error: TOO_MANY_TRIES };
  if (!isString(email, 200) || !isString(password, 200)) {
    return { success: false, error: "Login failed" };
  }
  try {
    const result = await customerAccessTokenCreate({ email, password });
    const error = firstError(result.customerUserErrors);
    if (error || !result.customerAccessToken) {
      return { success: false, error: error || "Login failed" };
    }
    await setTokenCookie(result.customerAccessToken);
    const customer = await getCustomer(result.customerAccessToken.accessToken);
    return { success: true, customer };
  } catch (err) {
    // Unexpected failure: log it, never show technical text to visitors
    console.error("Login error:", err.message);
    return { success: false };
  }
}

// ─── Register (then log in) ──────────────────────────────────
export async function registerCustomer({ firstName, lastName, email, password } = {}) {
  if (registerLimited(await visitorIp())) return { success: false, error: TOO_MANY_TRIES };
  if (
    !isString(firstName, 100) ||
    !isString(lastName, 100) ||
    !isString(email, 200) ||
    !isString(password, 200)
  ) {
    return { success: false, error: "Registration failed" };
  }
  try {
    const created = await customerCreate({ firstName, lastName, email, password });
    const error = firstError(created.customerUserErrors);
    if (error) return { success: false, error };
    const login = await loginCustomer({ email, password });
    return login.success ? login : { success: false, error: "Registration failed" };
  } catch (err) {
    console.error("Register error:", err.message);
    return { success: false };
  }
}

// ─── Reset password (link from Shopify's email) ──────────────
// Checks the link and the password rules here, on the server, then
// asks Shopify. No login afterwards: the page sends the customer to
// the login page (decided 2026-12-08, #83).
export async function resetCustomerPassword({ resetUrl, password } = {}) {
  if (resetLimited(await visitorIp())) return { success: false, error: TOO_MANY_TRIES };
  if (!isShopResetUrl(resetUrl)) return { success: false, error: "Invalid reset link" };
  if (!isString(password, 200) || !isPasswordValid(password)) {
    return { success: false, error: "Password does not meet requirements" };
  }
  try {
    const result = await customerResetByUrl(resetUrl, password);
    const error = firstError(result?.customerUserErrors);
    if (error) return { success: false, error };
    // Success only when Shopify names the customer (#85: an empty answer isn't success)
    if (!result?.customer?.id) {
      console.error("Password reset error: Shopify returned no customer");
      return { success: false };
    }
    return { success: true };
  } catch (err) {
    console.error("Password reset error:", err.message);
    return { success: false };
  }
}

// ─── Logout ───────────────────────────────────────────────────
export async function logoutCustomer() {
  const token = await readToken();
  if (token) {
    try {
      await customerAccessTokenDelete(token);
    } catch {}
  }
  await clearTokenCookie();
  return { success: true };
}

// ─── Delete account ──────────────────────────────────────────
// No orders → deleted in Shopify (Admin API) and logged out.
// Has orders → Shopify won't delete it (and order records must be
// kept), so the shop is emailed a deletion request instead.
// Returns { success } or { success: false, requested: true }.
async function requestDeletion(customer) {
  await sendShopEmail({
    subject: `Account deletion request: ${customer.email}`,
    replyTo: customer.email,
    text: [
      "A customer asked to delete their account on the website.",
      "",
      `Name: ${customer.firstName || ""} ${customer.lastName || ""}`.trim(),
      `Email: ${customer.email}`,
      `Shopify customer ID: ${customer.id}`,
      "",
      "They have orders, so Shopify can't delete the account automatically.",
      "To handle it: Shopify Admin → Customers → open this customer →",
      "⋯ (More actions) → Erase personal data.",
      "Orders are kept for your records; personal details are removed.",
    ].join("\n"),
  });
}

export async function deleteCustomerAccount() {
  const token = await readToken();
  if (!token) return { success: false };
  try {
    const customer = await getCustomer(token);
    if (!customer) return { success: false };

    const hasOrders = (customer.orders?.edges?.length || 0) > 0;
    if (!hasOrders) {
      const result = await deleteCustomer(customer.id);
      if (result.deleted) {
        await clearTokenCookie();
        return { success: true };
      }
      console.error("Customer delete refused:", result.error);
    }

    // has orders, or Shopify refused → ask the shop to handle it
    // (one email per customer per day, however often they click)
    if (!deletionEmailLimited(customer.id)) await requestDeletion(customer);
    return { success: false, requested: true };
  } catch (err) {
    console.error("Delete account error:", err.message);
    return { success: false };
  }
}

// ─── Update email and/or password ────────────────────────────
// Changing the password requires the current password.
export async function updateCurrentCustomer({ email, currentPassword, newPassword } = {}) {
  const token = await readToken();
  if (!token) return { success: false };
  try {
    const customer = await getCustomer(token);
    if (!customer) return { success: false };

    const input = {};
    if (isString(email, 200) && email !== customer.email) input.email = email;
    if (newPassword) {
      if (!isString(newPassword, 200)) return { success: false };
      input.password = newPassword;
    }
    if (!input.email && !input.password) return { success: false };

    // ─── Changing email or password needs the current password ──
    if (!isString(currentPassword, 200)) {
      return { success: false, error: "current_password_wrong" };
    }
    const verify = await customerAccessTokenCreate({
      email: customer.email,
      password: currentPassword,
    });
    if (firstError(verify.customerUserErrors) || !verify.customerAccessToken) {
      return { success: false, error: "current_password_wrong" };
    }
    // Don't revoke the verification token: Shopify returns the SAME token
    // the customer is already logged in with, so revoking it logs them out.

    const result = await customerUpdate(token, input);
    const error = firstError(result.customerUserErrors);
    if (error) return { success: false, error };

    // ─── Keep the customer logged in ─────────────────────────
    // Shopify revokes the old token when the email changes and doesn't
    // always return a new one, so log in again with the new details.
    if (result.customerAccessToken?.accessToken) {
      await setTokenCookie(result.customerAccessToken);
    } else {
      const relogin = await customerAccessTokenCreate({
        email: input.email || customer.email,
        password: input.password || currentPassword,
      });
      if (relogin.customerAccessToken) {
        await setTokenCookie(relogin.customerAccessToken);
      } else {
        await clearTokenCookie(); // updated, but must log in again
      }
    }
    return { success: true, customer: { ...customer, ...result.customer } };
  } catch (err) {
    console.error("Update customer error:", err.message);
    return { success: false };
  }
}
