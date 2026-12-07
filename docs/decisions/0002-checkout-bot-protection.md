# 2. Checkout bot protection: Cloudflare check + in-memory limit

Date: 2026-12-07 · Status: accepted (approved by Ben) · Issue #48

## Context
Every click on "Pay" creates a Shopify draft order before the shopper goes to Hyp. Without protection, a bot could create thousands of fake drafts.

## Decision
- **Cloudflare Turnstile** on checkout, the same "are you human" check as the contact form. The server checks the token before anything is created in Shopify. This is the main protection.
- **At most 5 checkouts per visitor (IP address) per 10 minutes**, counted in the server's memory (`src/lib/rateLimit.js`, shared with the contact form). This is a backup.
- The daily clean-up deletes all old unpaid drafts (see ADR 0001), within a 50 s time limit; anything left is done the next day.

## Alternatives not chosen
- **A shared counter (Vercel KV / Upstash Redis):** exact limits across all server copies, but a new paid-tier service and another key to manage. Not worth it while Turnstile stops bots.

## Consequences
- Real shoppers usually see nothing: the check ticks itself.
- Vercel may run several server copies, each with its own counter, so a determined bot could get a few extra tries. Turnstile still stops it.
- If only one of the two Turnstile keys is set, the logs name the missing one: without the secret the check is skipped; without the site key every checkout is refused.
- Without either key (e.g. local development), checkout works with only the per-visitor limit.
- Cloudflare only allows the widget on `thecontaineronline.com`. Vercel **Preview** uses Cloudflare's public "always passes" test keys (previews are private behind Vercel's login); **Production** keeps the real keys. If the live site ever runs with a test key, the server refuses every check and logs it, so the mistake shows at once.
- If the check can't load (ad blocker, Cloudflare down), visitors see "couldn't load, refresh or contact us" instead of being stuck.
