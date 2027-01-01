---
name: estarelly-storefront-design
description: Design, build, review or refactor Estarelly storefront screens (home, catalog, product page, cart, checkout, links) in Next.js with Tailwind and shadcn/ui, keeping the medieval brand identity, made-to-order clarity, accessibility and mobile-first UX.
---

# Estarelly Storefront Design

Use this skill for any customer-facing screen of the Estarelly e-commerce
(Next.js App Router, React, Tailwind CSS 4, shadcn/ui, lucide-react).

## Brand context (do not reinvent)

- Estarelly sells medieval garments made to order in Curitiba, Brazil,
  created by Clau. Audience: medieval/fantasy enthusiasts, reenactors,
  cosplayers and event-goers, mostly arriving from Instagram on mobile.
- Identity direction: medieval but legible. Pseudo-rune lettering is for the
  logo and short display headings only — never body text, prices, buttons or
  form labels. Legibility always wins over theme.
- The catalog is small (dozens of pieces, not thousands). Do not import
  marketplace-scale patterns (endless filter walls, mega menus) that assume a
  huge assortment.
- Most pieces are made to order: production lead time is part of the offer
  and must be visible before checkout, not a surprise after payment.

## Before writing code

1. State the screen's single job and primary action in one sentence.
2. Check existing components in `src/components` and design tokens before
   creating new ones. Reuse shadcn/ui primitives; customize via tokens and
   variants, not one-off classes.
3. Decide the mobile layout first (360–430px), then enhance for desktop.
   Instagram traffic means the phone is the primary device.

## Layout and visual rules

- One clear visual hierarchy per screen: one primary CTA, secondary actions
  visually quieter. Never two competing filled buttons side by side.
- Generous spacing rhythm (4px scale), consistent container widths, product
  imagery as the hero — photography carries the medieval mood, UI chrome
  stays neutral and quiet.
- Typography: display font only for headings/logo moments; UI font for
  everything functional. Minimum 16px body text on mobile (prevents iOS
  zoom on inputs).
- Color: derive from brand tokens; check contrast (WCAG AA: 4.5:1 text,
  3:1 large text/UI). Never use color alone to convey state (stock, errors,
  selected size).
- Motion: subtle, purposeful, respects `prefers-reduced-motion`. No
  animation that delays the primary action or shifts layout (CLS).

## Commerce rules

- Price always visible near the product name and near the buy button,
  formatted pt-BR (`R$ 1.234,56`), with installment/Pix conditions when they
  exist. No price only after selecting variants.
- Made-to-order pieces: show "feito sob encomenda" plus production lead time
  (business days) on the product page and again in cart/checkout summary.
- Size selection: visible buttons/swatches, nothing pre-selected, selected
  state obvious, size guide (tabela de medidas) one tap away, and a clear
  error if the user tries to buy without choosing.
- Availability honest: in stock, made to order, or unavailable — never a
  fake urgency/scarcity pattern.
- Product page answers, above the fold on mobile: what it is, price, sizes,
  lead time, shipping estimate entry (CEP), returns/exchange summary.
- Images: multiple angles, worn on a person for scale, zoom on tap,
  descriptive alt text in pt-BR, reserved aspect ratio to avoid CLS,
  `next/image` with correct `sizes`.

## Forms and checkout

- Fewest fields possible; guest checkout prominent; account creation offered
  after purchase, not as a gate.
- Labels always visible (no placeholder-only), correct `type`,
  `inputMode` and `autocomplete` (cep, tel, email, cc-*), inline errors next
  to the field explaining how to fix, preserve typed data on failure.
- Show total cost (items + shipping + discounts) before the payment step.
  Extra costs appearing late are the top abandonment cause.
- Touch targets at least 44x44px; sticky buy/checkout action on mobile
  product and cart screens.

## Accessibility checklist (every screen)

- Semantic landmarks, one `h1`, heading order, skip link.
- Full keyboard path with visible focus; dialogs/drawers trap and return
  focus (Radix primitives already do this — do not break it).
- Icon-only buttons have `aria-label` in pt-BR; status changes announced
  (`aria-live`) for cart updates and form errors.
- Test at 200% zoom and 320px width without horizontal scroll.

## Verification before handoff

1. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
2. Playwright screenshots at 390px and 1440px for every changed screen;
   compare against the design intent and fix overflow/overlap.
3. Click through the full path changed (e.g. catalog → product → size →
   cart) with keyboard only.
4. Report what was checked with evidence (screenshots, command output),
   and name anything not verified.
