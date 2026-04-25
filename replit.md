# Haven & Co. — Furniture eCommerce

A Next.js 16 (App Router) furniture and home décor storefront.

## Stack
- **Framework**: Next.js 16.2.4 with Turbopack, React 19, TypeScript
- **Styling**: Tailwind CSS + shadcn/ui (Radix primitives)
- **State**: Zustand (`lib/cart-store.ts`) with `localStorage` persistence
- **Notifications**: Sonner toasts (mounted in `app/layout.tsx`)
- **Icons**: lucide-react

## Run
- Dev server: `npm run dev -- -H 0.0.0.0 -p 5000`
- Bound to `0.0.0.0:5000` so the Replit preview iframe can reach it.

## Replit Setup
- `next.config.mjs` declares `allowedDevOrigins` for `REPLIT_DEV_DOMAIN`,
  `*.replit.dev`, `*.repl.co`, and `localhost` so Next 16 accepts the
  cross-origin dev preview without warnings.

## Project Structure
- `app/` — App Router pages
  - `app/layout.tsx` — root layout, mounts `<CartDrawer />` and `<Toaster />`
  - `app/shop/[category]/page.tsx` — category listing
  - `app/shop/[category]/[product]/page.tsx` — product detail. Validates that
    `product.categorySlug === params.category`; returns 404 on mismatch.
  - `app/checkout/page.tsx` — server page that renders `<CheckoutView />`
  - `app/order-confirmation/page.tsx` — server page that renders
    `<OrderConfirmationView />` inside `<Suspense>` (because it reads search
    params)
  - `app/api/orders/route.ts` — POST endpoint that validates with Zod, runs
    the payment provider, persists the order, and returns it
- `components/`
  - `header.tsx` — shows live cart count from store; cart icon opens drawer
  - `cart-drawer.tsx` — Sheet-based cart panel (qty +/-, remove, total).
    Checkout button links to `/checkout`.
  - `contact-form.tsx` — client form with field-level validation + toasts
  - `shop/product-card.tsx` — single source of truth for product cards
    (`<Link>` wraps the card; quick-add and wishlist are buttons inside, no
    nested interactives)
  - `shop/product-purchase-panel.tsx` — qty stepper, Add to Cart, wishlist on
    the product detail page
  - `home/newsletter-section.tsx`, `footer.tsx` — functional newsletter forms
  - `checkout/checkout-view.tsx` — empty-cart guard + responsive 2-col layout
  - `checkout/checkout-form.tsx` — React Hook Form + Zod resolver. Posts to
    `/api/orders`, persists the response under `localStorage["haven-last-order"]`,
    clears the cart, then redirects to `/order-confirmation?orderId=...`.
    Submit button is disabled while submitting (no duplicate orders).
  - `checkout/order-summary.tsx` — sticky summary on desktop with subtotal,
    shipping, tax, trust badges (secure / free shipping / 30-day returns).
  - `checkout/order-confirmation-view.tsx` — reads the order from
    localStorage, renders confirmation, and links back to `/shop`.
  - `account/orders-list-view.tsx` — order history list with empty state.
  - `account/order-detail-view.tsx` — single order detail with shipping,
    payment, delivery, and items.
  - `account/order-status-badge.tsx` — shared status pill.
- `app/account/orders/page.tsx` — order history list.
- `app/account/orders/[orderId]/page.tsx` — order detail (gracefully handles
  unknown IDs with a "not found" panel).
- `lib/`
  - `cart-store.ts` — Zustand store with `persist`; key `"haven-cart"`
  - `products.ts` — single source for products and categories. Category counts
    are computed from the products array.
  - `checkout-schema.ts` — Zod schemas (`shippingSchema`, `paymentSchema`,
    `checkoutSchema`, `orderRequestSchema`) shared by client form + API route.
  - `payment.ts` — `PaymentProvider` interface + `getPaymentProvider()`
    factory. Today returns a mock provider that always succeeds; swap for a
    Stripe implementation behind the same interface.
  - `order-store.ts` — server-side in-memory order log + helpers
    (`generateOrderId`, `computeOrderTotals`, `estimatedDeliveryRange`).
  - `order-client.ts` — client-side data layer for order history. Exposes
    `getOrders()`, `addOrder()`, `getOrderById()`, plus `computeStatus()`
    (Processing → Shipped at +2 days → Delivered at +7 days). Persists to
    `localStorage["haven-orders"]` and mirrors the latest as
    `localStorage["haven-last-order"]`. Tolerant of corrupted JSON or
    malformed entries. Replace this module to swap to a real backend.

## Checkout Flow
1. User clicks **Checkout** in the cart drawer → `/checkout`.
2. `CheckoutView` waits for store hydration, then redirects to `/shop` if
   the cart is empty.
3. `CheckoutForm` validates with Zod via React Hook Form (`mode: "onBlur"`),
   shows inline errors with `aria-invalid` / `aria-describedby`, and disables
   the submit button while a request is in flight.
4. POST `/api/orders` re-validates with the same Zod schema, computes totals
   (8% tax, free shipping), runs the payment provider, and saves the order.
5. The client stores the returned order in localStorage, calls `clearCart()`,
   and navigates to `/order-confirmation?orderId=...`.
6. The confirmation page reads the order from localStorage and renders it
   with shipping address, items, totals, and a Continue Shopping CTA.

## Conventions
- "Decor" everywhere (no "Wall Décor"); Dining was removed.
- About-page stats and the home about-preview share the same numbers
  (50K+ / 200+ / 15 design awards).
- Duplicate hooks were removed: only `hooks/use-toast.ts` and
  `hooks/use-mobile.tsx` are used.
- Forms validate with inline error messages (`aria-invalid` /
  `aria-describedby`) and surface a toast on submit.
