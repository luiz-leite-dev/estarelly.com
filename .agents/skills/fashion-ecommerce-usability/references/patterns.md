# Fashion e-commerce usability patterns

Patterns observed in large Brazilian fashion e-commerce (Renner) and public
UX research (Baymard Institute benchmarks), each with the adaptation for
Estarelly's small made-to-order catalog. Borrow the pattern, not the brand.

## Header and navigation

- Persistent header with logo, search entry, favorites and bag with item
  count badge; category navigation in customer words (Vestidos, Túnicas,
  Capas, Acessórios), not internal collection names.
- Adaptation: few categories — a simple horizontal nav / drawer beats a
  mega menu. Keep Instagram and WhatsApp contact one tap away; social
  proof matters for a small brand.

## Search

- Prominent search with suggestions as you type, tolerant to accents and
  synonyms; zero-result page suggests categories and popular pieces instead
  of a dead end.
- Adaptation: with dozens of products, search can match name, category,
  fabric and theme keywords (viking, medieval, elfa). Show product
  thumbnails in suggestions.

## Category listing and filters

- Product cards: photo, name, price (and Pix/installment when relevant),
  color/size availability hint, favorite toggle on the card.
- Filters for size, color, category and price range; applied filters shown
  as removable chips; result count updates; sorting by price, newest and
  relevance; filters preserved in the URL so back/share works.
- Adaptation: only show filters that exist in the data; hide/disable values
  with zero results; on mobile, filters in a drawer with "ver N resultados"
  button. Returning from a product restores scroll position and filters.

## Product page

- Gallery with multiple angles, worn photo for scale, zoom; thumbnails on
  desktop, swipe + dots on mobile.
- Buy box: name, price, installment/Pix, size buttons (nothing
  pre-selected), size guide link, color swatches, lead time, CEP shipping
  estimate, add-to-bag primary CTA, favorite secondary.
- Below: description, fabric/composition, measurements table, care,
  made-to-order explanation, exchange/returns summary, related pieces
  ("combine com" / "você também pode gostar").
- Adaptation: lead time ("produção em X dias úteis") is a first-class
  element in the buy box and sticky mobile bar; measurements in cm per
  size; note that each piece is handmade and may vary slightly.

## Favorites

- Heart toggle on cards and product page; favorites page listing saved
  pieces with price and quick add; persists for guests (localStorage) and
  merges into the account after login.
- Adaptation: favorites double as a wishlist to share (WhatsApp) — common
  for gift buying in this niche.

## Bag

- Line items with photo, name, size/color, quantity stepper, remove,
  subtotal; free-shipping progress only if a real threshold exists;
  CEP estimate inside the bag; clear primary CTA to checkout and a quiet
  "continuar comprando".
- Adaptation: show per-item lead time when pieces have different
  production times, and the combined estimate.

## Checkout

- Guest checkout first; fewest fields (name, email, CPF if required, CEP
  with address autofill, number/complement); Pix prominent in Brazil,
  card with installments shown per option; order summary always visible
  with total before paying; inline errors; data preserved on failure.
- Adaptation: restate production + shipping timeline in the summary so the
  delivery expectation is set before payment, and confirm via WhatsApp/
  email with the same timeline.

## Trust and help

- Exchange/returns, shipping and payment info reachable from product page,
  bag and footer in plain pt-BR; human contact (WhatsApp) visible.
- Adaptation: for a small brand, "feito à mão em Curitiba pela Clau" and
  real photos of the atelier/events build more trust than badges.
