# Dev log

Short dated entries: what changed, which files, why. Newest first.

## 2026-12-08: expired reset links show an error again (#85)
- **What:** the reset only counts as done when Shopify returns the customer; Shopify errors are no longer ignored.
- **Files:** `src/lib/shopifyQueries.js`, `src/app/actions/customer.js` (+ tests), `docs/DEBUG.md`.
- **Why:** #84 told customers with an expired link that the reset worked.

## 2026-12-08: password reset through the server (#83)
- **What:** the "new password" page now calls a server action, `resetCustomerPassword`, like login does: the link and password rules are checked on the server, 5 tries per visitor per 10 minutes, and Shopify is asked without requesting a login key (none reaches the browser). After a reset the customer still goes to the login page (Ben's choice).
- **Files:** `src/app/actions/customer.js` (+ tests), `src/lib/shopifyQueries.js`, `ConfirmResetPage.jsx`, `e2e/reset-link.spec.js`.
- **Why:** code cleanup step 8 (#28) and a small security gain.

## 2026-12-08: Hebrew password boxes (#81)
- **What:** password boxes type left to right (like email) on login, sign-up, reset and account pages; the 👁 button room only on boxes that have it.
- **Files:** `LoginPage`, `RegisterPage`, `ConfirmResetPage` (jsx + scss), `AccountPage.jsx`, `e2e/hebrew-password-boxes.spec.js`, `docs/DEBUG.md`.
- **Why:** reported by Ben: gap in the Hebrew email box, password typed from the right.

## 2026-12-08: account page split up (#28)
- **What:** `AccountPage.jsx` 509 → 92 lines: `OrderHistory`, `UpdateEmailForm`, `UpdatePasswordForm`, `AccountActions` (log out, delete), each with its own state. Styles unchanged (`AccountPage.scss`). Small difference: text typed in the settings forms is now cleared when switching to the Orders tab and back.
- **Files:** `src/components/account/{AccountPage,OrderHistory,UpdateEmailForm,UpdatePasswordForm,AccountActions}/`.
- **Why:** code cleanup, step 7 (part 2). No automated test reaches the logged-in page (needs a real Shopify login): checked by hand on the preview.
## 2026-12-08: password reset links work again (#79)
- **What:** the reset-link check also allows `ahuqq5-af.myshopify.com`, the store's permanent address that Shopify's reset emails use.
- **Files:** `src/lib/resetUrl.js` (+ test), `docs/DEBUG.md`.
- **Why:** since #66 every real reset link showed "Invalid Link" on the live site.

## 2026-12-08: product page split up (#28)
- **What:** `ItemPage.jsx` 610 → ~255 lines. Variant logic (option groups, stock per option, color pictures) moved to `src/lib/variants.js` (+ tests); new `ItemGallery` (pictures + pop-up, restarts per color via `key`), `ItemDetails`, `ItemAccordion`, `ShareButtons`. The two copies of the next/previous picture code are now one. Styles unchanged (still `ItemPage.scss`).
- **Files:** `src/lib/variants.js`, `src/components/item/{ItemPage,ItemGallery,ItemDetails,ItemAccordion,ShareButtons}/`.
- **Why:** code cleanup, step 7 (part 1): a long file is hard to change safely.

## 2026-12-08: one list of product fields (#28)
- **What:** the store list, product page and cart requests each repeated the same product fields; now one `productFields(images)` block (the cart asks for 1 picture, the others 10).
- **Files:** `src/lib/shopifyQueries.js`.
- **Why:** code cleanup, step 6: add a product field in one place.

## 2026-12-08: shared store logic for Art and Fashion (#28)
- **What:** the two store pages repeated the address handling, category list, card data and paging. Now in `src/lib/storeFilters.js` (+ tests) and `src/hooks/useStoreParams.js`; each page keeps only its own filters (Art: number of items; Fashion: brand, colors). Fixed on the way: a brand named "1" was dropped from the address; a junk `?page=` now means page 1. New browser test for the category filter. Removed the empty `FashionStorePage.scss`.
- **Files:** `src/lib/storeFilters.js`, `src/hooks/useStoreParams.js`, `ArtStorePage.jsx`, `FashionStorePage.jsx`, `e2e/store-filters.spec.js`.
- **Why:** code cleanup, step 5.

## 2026-12-08: shared password rules (#28)
- **What:** the sign-up, password-reset and account pages each had their own copy of the password rules, the ✓/✗ list and its styles. Now: `src/lib/passwordRules.js` (+ test), one `PasswordRequirements` component, and the rule texts in the translations file. Browser test for the list in both languages.
- **Files:** `src/lib/passwordRules.js`, `src/components/account/PasswordRequirements/`, `RegisterPage`, `ConfirmResetPage`, `AccountPage` (jsx + scss), `src/translations/index.js`, `e2e/account-forms.spec.js`.
- **Why:** code cleanup, step 4: change a password rule in one place.

## 2026-12-08: cart items worked out in one place (#28)
- **What:** the cart drawer and checkout page both matched cart lines to products (name, price, picture, stock) with their own copies of the code; now one function, `cartItems` / `cartTotal`.
- **Files:** `src/lib/cartItems.js` (+ test), `CartDrawer.jsx`, `CheckoutPage.jsx`.
- **Why:** code cleanup, step 3: one place to fix cart display bugs.

## 2026-12-08: one loading screen for Art and Fashion (#28)
- **What:** the two identical store loading screens (code + 87-line styles) are now one component; each route's `loading.js` re-exports it.
- **Files:** `src/components/store/StoreLoading/` (new), `src/app/art/loading.js`, `src/app/fashion/loading.js`.
- **Why:** code cleanup, step 2.

## 2026-12-08: removed unused code (#28)
- **What:** removed `isTurnstileEnabled`, the unused `productType` and variant `altText` / `imageAlt` fields, and merged `englishSize` / `hebrewSize` (always the same value) into `size`.
- **Files:** `src/lib/turnstile.js`, `src/lib/shopifyQueries.js`, `src/components/item/ItemPage/ItemPage.jsx`.
- **Why:** code cleanup, step 1.

## 2026-12-08: jsdelivr only for the widget's font (#27)
- **What:** the security header no longer allows scripts or styles from `cdn.jsdelivr.net`; fonts only from `cdn.jsdelivr.net/npm/@fontsource/` (the Negishot widget's dyslexia font, the only jsdelivr address in its code).
- **Files:** `next.config.mjs`, `e2e/csp.spec.js`.
- **Why:** 2026-11-30 review: anyone can publish scripts on jsdelivr.

## 2026-12-08: product address check (#27)
- **What:** `/item/<...>` addresses that can't be a Shopify handle (letters in any language, digits, dashes) get "not found" without a Shopify request or a cache entry. Corrected a wrong comment: missing products return status 200 with `noindex`, because the product page's `loading.js` starts the response first (Next.js docs, loading.js → Status codes).
- **Files:** `src/lib/productHandle.js` (+ test), `src/lib/catalog.js`, `src/app/item/[handle]/page.js`, `e2e/item-handle.spec.js`.
- **Why:** 2026-11-30 review: junk addresses cost a Shopify request each.

## 2026-12-08: private links kept out of analytics (#27)
- **What:** Vercel Analytics gets `/checkout/success` and `/account/reset/confirm` without the part after `?` (Hyp payment details, Shopify reset link), via `beforeSend`. The success page's address is not cleared after reading: refreshing the page relies on it.
- **Files:** `src/lib/analytics.js` (+ test), `src/components/shared/SiteAnalytics/SiteAnalytics.jsx`, `src/app/layout.js`.
- **Why:** 2026-11-30 review: private codes reached analytics.

## 2026-12-08: limits on account actions (#27)
- **What:** 10 login tries and 5 sign-ups per visitor per 10 minutes ("too many tries", translated on the Hebrew pages); the "delete my account" request email is sent at most once per customer per day. In-memory, like the checkout limit (ADR 0002).
- **Files:** `src/app/actions/customer.js` (+ test), `LoginPage.jsx`, `RegisterPage.jsx`.
- **Why:** 2026-11-30 review: unlimited tries, and repeated clicks sent repeated emails.

## 2026-12-08: password-reset link check (#27)
- **What:** the "set a new password" page only accepts reset addresses on this shop (Shopify store domain or thecontaineronline.com, path `/account/reset/`); anything else shows "Invalid link".
- **Files:** `src/lib/resetUrl.js` (+ test), `src/components/account/ConfirmResetPage/ConfirmResetPage.jsx`, `e2e/reset-link.spec.js`.
- **Why:** 2026-11-30 review: the page accepted any address.

## 2026-12-08: account errors without technical text (#27)
- **What:** login, sign-up and account updates no longer send Shopify's raw error text to the page on unexpected failures; it's logged, and the page shows its own plain message.
- **Files:** `src/app/actions/customer.js` (+ test).
- **Why:** technical text can reveal how the site works, and means nothing to shoppers.

## 2026-12-08: CI runs once per change (#63)
- **What:** CI runs on pull requests and on pushes to `main` only, instead of on every push too.
- **Files:** `.github/workflows/ci.yml`.
- **Why:** every push to a branch with a pull request ran the same checks twice.

## 2026-12-08: Hebrew is the main language (#60)
- **What:** without a language cookie (new visitors, Google) the site is in Hebrew, right-to-left, with the picker on top. SEO meta tags follow the language (texts in translations → `seo`); product pages use the Hebrew name/description and ₪ in Google's product data. ADR 0003.
- **Files:** `src/lib/language.js`, `src/contexts/LanguageContext.js`, `src/components/selectLanguage/LanguageGate.jsx`, `src/lib/seo.js` (+ test), `src/translations/index.js`, `src/app/layout.js`, page files (art, fashion, info, article, item, terms, privacy, not-found), `e2e/hebrew-default.spec.js`.
- **Why:** almost all buyers are in Israel; Google only saw English.

## 2026-12-08: share picture for the site (#58)
- **What:** links to the site shared on WhatsApp / Facebook show the logo (wide 1200×630 copy of `icon.jpg`, background matched). Product pages keep their product photo. Product descriptions: the code already uses them; only 3 of 97 products have none in Shopify (Amir Cup Set, Mor Vase, Fear of God).
- **Files:** `src/app/opengraph-image.jpg`, `src/app/opengraph-image.alt.txt`, `e2e/share-image.spec.js`.
- **Why:** SEO check: the home page had no share picture.

## 2026-12-08: home page main heading (#56)
- **What:** the home page has one `h1`, hidden on screen, in the visitor's language (text in the translations file). Shared `.visually-hidden` style in `globals.scss`.
- **Files:** `src/components/home/Hero/Hero.jsx`, `src/translations/index.js`, `src/styles/globals.scss`, `e2e/home-heading.spec.js`.
- **Why:** SEO check: once a language was chosen, the home page had no main heading for Google or screen readers.

## 2026-12-08: product page's Google data is escaped
- **What:** the product page's JSON-LD (structured data for Google) escapes `<`, so a product description can't end the script tag. The Designers page was left as is: its HTML (`<br />`, `<strong>`) is written in `src/data/designersInfo.js`, not taken from Shopify or visitors.
- **Files:** `src/lib/jsonLd.js` (+ test), `src/app/item/[handle]/page.js`.
- **Why:** 2026-12-07 security review, "raw HTML on two pages".

## 2026-12-08: stock check before payment (#17)
- **What:** when "Pay" is clicked, the server checks live Shopify stock for every cart item; if one has sold, the shopper sees "an item in your cart has just sold out" (Hebrew + English) and no draft or payment is started.
- **Files:** `src/lib/shopifyQueries.js`, `src/app/actions/createHypPayment.js` (+ test), `src/components/checkout/CheckoutPage/CheckoutPage.jsx`.
- **Why:** a cart saved days ago could still pay for an item that had since sold.

## 2026-12-08: payment check fails when data is missing (#19)
- **What:** after payment, the order is only created if the draft has the `hyp-pending` tag, a known currency, and a stored amount equal to the paid amount. A missing amount used to pass the check.
- **Files:** `src/lib/paymentMatch.js` (+ test), `src/app/actions/handlePaymentSuccess.js`, `src/lib/shopifyAdmin.js` (draft lookup also reads tags).
- **Why:** a safety check must fail, not pass, when data is missing.

## 2026-12-08: Hyp shows the product name in the shopper's language (#50)
- **What:** checkout sends Hyp the `hebrewname` / `englishname` metafield (Title if empty) instead of the Shopify Title, which is always English.
- **Files:** `src/lib/shopifyQueries.js`, `src/app/actions/createHypPayment.js` (+ test).
- **Why:** Hebrew shoppers saw the English name on the payment page.

## 2026-12-07: checkout bot protection
- **What:** checkout now needs Cloudflare's "are you human" check (same as the contact form) and allows 5 checkouts per visitor per 10 minutes, checked before any Shopify draft order is created. The daily draft clean-up now reads all old drafts (250 per page) instead of the first 50; reading and deleting share a 50 s time limit, and it logs what's left. The logs name the missing key when only one of the two Cloudflare keys is set. CI builds with Cloudflare's "always fails" test keys, so the browser bot-check test runs there. Vercel Preview uses the "always passes" test keys (Cloudflare only allows the live domain); the live site refuses checkouts if it ever runs with a test key. Both forms explain when the check can't load. Issue #48, ADR 0002.
- **Files:** `src/lib/rateLimit.js` (+ test, now shared with the contact form), `src/app/actions/createHypPayment.js` (+ test), `src/app/actions/sendEmail.js`, `src/components/checkout/CheckoutPage/CheckoutPage.jsx`, `src/lib/turnstile.js` (+ test), `src/components/shared/Turnstile/Turnstile.jsx`, `src/components/home/ContactUs/ContactUs.jsx`, `src/translations/index.js`, `e2e/contact-form.spec.js`, `src/lib/draftCleanup.js` (+ tests), `src/lib/shopifyAdmin.js`, `src/app/api/cron/cleanup-drafts/route.js`, `e2e/checkout-bot-check.spec.js`, `.github/workflows/ci.yml`, README, `docs/DEBUG.md`, `docs/decisions/0002-checkout-bot-protection.md`.
- **Why:** security review: every click on "Pay" created a Shopify draft order, so a bot could flood Shopify with fake drafts.

## 2026-12-07: dependency updates (#10)
- **What:** Next.js 16.4.6 → 16.5.0 (+ eslint-config-next), resend → 6.42.0, @shopify/storefront-api-client 1 → 2 (types-only major change; this project is JavaScript), GitHub Actions checkout v7, setup-node v7, pnpm/action-setup v6 (supports pnpm 11). Replaces Dependabot PRs #1–#4 and #29, which didn't rebase.
- **Files:** `package.json`, `pnpm-lock.yaml`, `.github/workflows/ci.yml`.
- **Why:** stay current; `pnpm audit` clean, lint, 28 unit and 94 e2e tests pass.

## 2026-12-07: daily clean-up of abandoned checkouts (#11)
- **What:** once a day Vercel calls `/api/cron/cleanup-drafts`, which deletes Shopify draft orders that are open, tagged `hyp-pending` (made by the site's checkout), not `hyp-paid`, and more than 7 days old. Locked with `CRON_SECRET`; without it the route refuses (503). Tested against the real store with one throwaway draft (created, found, deleted).
- **Files:** `src/lib/draftCleanup.js` + test, `src/lib/shopifyAdmin.js` (`listOldPendingDrafts`, `deleteDraftOrder`), `src/app/api/cron/cleanup-drafts/route.js`, `vercel.json`, `e2e/cleanup-route.spec.js`, `README.md`, `.env.example`.
- **Why:** every unpaid checkout left a draft in Shopify Admin forever. 7 days leaves plenty of time for a shopper who is still paying.

## 2026-12-07: keyboard access part C: reduced motion, Hebrew arrows (#26)
- **What:** when the device asks for less motion, animations and transitions stop (loading shimmer, quote fades, cart bounce, slide-ins), scrolling jumps instead of gliding, and the hero video stays paused. In Hebrew, the gallery and lightbox arrows follow the reading direction ("previous" on the right, pointing right; → goes back).
- **Files:** `src/lib/motion.js` (new), `globals.scss`, `Hero.jsx`, `Nav.jsx`, `AnchorScroll.jsx`, `ItemPage.scss`, `ImagePopUp.jsx/.scss`, `e2e/motion-rtl.spec.js`.
- **Why:** motion can make some visitors dizzy; mirrored arrows confused Hebrew readers.

## 2026-12-07: the site builds without Shopify keys (#10)
- **What:** the Shopify client is created on first use (a request without keys fails with "Shopify is not set up: missing …"), and `sitemap.xml` is made on request instead of during the build (new products appear right away; the product list is still cached 60 s). CI skips the end-to-end tests when the Shopify secrets aren't available (Dependabot) and says so.
- **Files:** `src/lib/shopify.js` + test, `src/app/sitemap.js`, `.github/workflows/ci.yml`, `e2e/sitemap.spec.js`, `README.md`.
- **Why:** Dependabot's pull requests failed CI at the build (`Failed to collect page data for /sitemap.xml`), because they can't read repository secrets.
## 2026-12-07: keyboard access part B: menus, filters, gallery (#26)
- **What:** the phone menu button says whether the menu is open (`aria-expanded`), the closed menu can't be reached with Tab (`inert`), Escape closes it. Store filter headers are buttons with `aria-expanded`; the phone filter panel closes with Escape and its ✕ has a name. Gallery arrows appear on keyboard focus too; the main image opens with Enter (an invisible zoom button); the lightbox is a dialog that takes focus and gives it back. Header and gallery icon buttons have Hebrew names.
- **Files:** `Header.jsx`, `Nav.jsx`, `TopBar.jsx`, `StoreFilters.jsx/.scss`, `StoreLayout.jsx`, `ItemPage.jsx/.scss`, `ImagePopUp.jsx`, `e2e/menus-gallery.spec.js`, `e2e/cart-drawer.spec.js`.
- **Why:** these parts could only be used with a mouse.

## 2026-12-07: keyboard access part A: links, focus, skip link (#26)
- **What:** product and article cards are real links (keyboard, Cmd/middle-click opens a new tab, prefetch). A visible focus ring for keyboard users site-wide. "Skip to content" is the first Tab stop. The current page is marked (`aria-current`) in the menu, breadcrumb and pagination; pagination buttons have names. Checkout and Account no longer have a second `<main>` inside the layout's.
- **Files:** `Card.jsx/.scss`, `Article.jsx/.scss`, `src/app/layout.js`, `globals.scss`, `Nav.jsx`, `Breadcrumb.jsx`, `Pagination.jsx`, `CheckoutPage.jsx`, `AccountPage.jsx`, `e2e/keyboard.spec.js`.
- **Why:** keyboard and screen-reader users couldn't open products or see where they were; part of Israeli accessibility compliance.

## 2026-12-07: cart drawer: Escape, scrolling, touch targets (#25)
- **What:** the drawer is a dialog: opening moves focus to its close button, Escape closes it and focus returns to the cart icon; while closed it is `inert` (Tab can't reach its hidden buttons). Scrolling the item list no longer scrolls the page behind. +/− buttons are 32px with a 44px touch area; close and remove buttons have 44px touch areas. Full visible height on phones (`100dvh`). Hebrew labels for every icon button. The "No more in stock" style now applies (it was nested wrongly in the SCSS).
- **Files:** `CartDrawer.jsx`, `CartDrawer.scss`, `e2e/cart-drawer.spec.js`.
- **Why:** keyboard users couldn't close it; on phones the buttons were too small to tap reliably.

## 2026-12-07: contact form fixes (#24)
- **What:** email and phone are typed left-to-right in Hebrew too (`@` and `+972-` no longer jumble) while still lining up on the right; every field has a screen-reader name and autofill hint (`name`/`tel`/`email`); errors are linked to their field (`aria-invalid`, `aria-describedby`); the button says "Sending…"/"שולח…" instead of "..."; "sent" is announced; visible focus ring.
- **Files:** `ContactUs.jsx`, `ContactUs.scss`, `translations/index.js`, `e2e/contact-form.spec.js`.
- **Why:** Hebrew visitors couldn't read back what they typed; keyboard and screen-reader users couldn't tell where they were.

## 2026-12-07: account forms work like real forms (#23)
- **What:** Login, Register, Reset, New password and the Account settings blocks are real `<form>`s: Enter submits and password managers recognise them. Labels are linked to inputs (`htmlFor`/`id`, `name`); email fields type left-to-right with no spellcheck; inputs are 16px so iPhone no longer zooms in; errors are announced (`role="alert"`); "Show password" has a Hebrew label.
- **Files:** `src/components/account/*/*.jsx` + `.scss`, `e2e/account-forms.spec.js`.
- **Why:** shoppers pressing Enter got nothing; iPhone zoomed into every field.

## 2026-12-07: one price format everywhere (#22)
- **What:** every price uses one formatter (`formatPrice` in `src/lib/price.js`): currency sign + thousands separator ("₪1,200", "$350"). "You May Also Like" now shows ₪/$ and the "In Cart" label; the product page shows "₪1,200" (was "₪1200"); order history shows the amount and currency actually paid (from `hyp_amount`/`hyp_currency`) and a translated status (e.g. "שולם" instead of "PAID").
- **Files:** `src/lib/price.js` (+ tests), store pages, `FeaturedItemsClient.jsx`, `ItemPage.jsx`, `YouMayAlsoLike.jsx`, `CartDrawer.jsx`, `CheckoutPage.jsx`, `AccountPage.jsx`, `shopifyQueries.js` (orders query asks for custom attributes), `translations/index.js`, `e2e/prices.spec.js`.
- **Why:** prices were formatted 5 different ways; some had no currency sign or the wrong one. A fixed locale (en-US) keeps server and browser output identical.

## 2026-12-07: prices keep their decimals (#21)
- **What:** prices are no longer rounded to whole numbers. A ₪49.90 item is now charged ₪49.90 (before: ₪50, while the Shopify order said ₪49.90). Whole amounts are sent to Hyp exactly as before ("350"); decimals as "49.90".
- **Files:** `src/lib/price.js` (new: `toMoney`, `parseIsraelPrice`, `parseGlobalPrice`, `toHypAmount`) + `price.test.js`, `src/lib/shopifyQueries.js`, `src/app/actions/createHypPayment.js`.
- **Why:** what is shown must be what is charged. No effect today (all prices are whole numbers).

## 2026-12-07: e2e tests can run on Vercel preview links
- **What:** `E2E_BASE_URL=$(scripts/preview-url.sh) pnpm test:e2e` runs the tests on the current commit's private Vercel preview, using the Protection Bypass secret from `.env.local`. Added `.env.example` with every variable name.
- **Files:** `playwright.config.mjs`, `e2e/fixtures.js`, `scripts/preview-url.sh`, `.env.example`, `.gitignore`, `README.md`.
- **Why:** test on the real host before merging (env vars, limits), not only on localhost.
## 2026-12-07: Facebook links fixed (#20)
- **What:** the Facebook icons on the home page and in the footer now open the shop's Facebook page (they were empty links that reloaded the page).
- **Files:** `src/lib/socialLinks.js` (new, one place for social URLs), `Hero.jsx`, `Footer.jsx`, `e2e/social-links.spec.js`.
- **Why:** broken links look unfinished and lose visitors.

## 2026-12-07: test setup (Vitest + Playwright)
- **What:** added unit tests (Vitest) and end-to-end tests (Playwright, desktop + phone, English + Hebrew): the shopping flow up to the checkout form, and an accessibility check that every link and button has a name. CI now runs both.
- **Files:** `vitest.config.mjs`, `playwright.config.mjs`, `e2e/`, `src/lib/imageLoader.test.js`, `.github/workflows/ci.yml`, `package.json`, `README.md`, `todo.md` (Meta Pixel added for later).
- **Why:** the project had no automated tests; every fix that follows comes with a test.
