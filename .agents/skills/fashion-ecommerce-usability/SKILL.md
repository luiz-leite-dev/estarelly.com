---
name: fashion-ecommerce-usability
description: Apply proven fashion e-commerce usability patterns (inspired by large Brazilian fashion retailers such as Renner) to catalog listing, filters, search, product page, favorites, bag and checkout, adapted to a small made-to-order catalog.
---

# Fashion E-commerce Usability

Use this skill when building or reviewing shopping flows: home, category
listing, search, filters, product page, favorites, bag/cart and checkout.

Reference patterns were distilled from observing large Brazilian fashion
e-commerce (Renner) and public UX research (Baymard Institute). Borrow the
usability pattern, never the brand: no copied text, imagery, layout assets
or trade dress. Adapt every pattern to Estarelly's small, made-to-order
catalog — see `references/patterns.md` for the pattern catalog with the
adaptation note for each.

## Workflow

1. Identify the flow step being built and read the matching section of
   `references/patterns.md`.
2. Check the current implementation against the pattern's checklist; list
   gaps before coding.
3. Implement the smallest change that closes the gap, reusing existing
   components and tokens.
4. Verify on mobile viewport first, then desktop, with screenshots.

## Non-negotiable principles

- **Findability first**: category names in the customer's words; search
  tolerant to accents, plurals and synonyms (túnica/tunica, vestido medieval,
  roupa viking); filters only for attributes that exist in the catalog
  (size, color, category, price) with applied filters visible and removable
  one by one; never a filter option that leads to zero results.
- **Decision info at the point of decision**: price, size availability,
  lead time, shipping estimate and returns summary next to the buy button,
  not buried in a footer or FAQ.
- **No surprises**: total cost visible before payment; made-to-order lead
  time stated before checkout; honest availability.
- **Forgiving flows**: guest checkout, preserved form data on error,
  undo/remove in bag without losing the session, favorites as a save-for-
  later list that survives navigation.
- **Mobile is the store**: thumb-reachable primary actions, sticky buy bar
  on product page, filter drawer with result count and "ver resultados"
  action, tap targets >= 44px.

## Anti-patterns (do not copy from big retailers)

- Promotional clutter: stacked banners, countdowns, popups before the user
  sees a product.
- Filter walls and mega menus sized for 100k SKUs.
- Forced account creation, forced app install, newsletter modal on entry.
- Pre-selected size/variant, hidden shipping cost, price only in the bag.
- Infinite scroll without position recovery when returning from a product.
