# The Shady Company redesign — design

Mockups: https://claude.ai/artifact/5KRwKgLivtPD3q3ui1bM2Z (approved 2026-12-20)

## Intent
The current site is a placeholder for a lighting brand. The Shady Company makes handcrafted wooden products from
recycled materials. Every 3 months they partner with an NGO on a cause; every month they release one product for
that cause. The site should read like a quiet craft gallery (reference: nakashimawoodworkers.com).

## Goals
- Header: logo left; Causes and Products right; a ⋯ button opening About us, Cart, Instagram.
- Home: full-screen slideshow of the latest N products (click → product page). Two fixed text+image blocks.
  A cause block in the same format that **changes to match the slide showing**.
- Causes page and Products page: one block per entry, newest first, with a vertical timeline on the right
  highlighting the month/quarter being viewed while scrolling.
- Product page with more detail, its cause, Add to cart, and the existing Enquire form.
- Cart page (local to the browser; checkout comes with Cashfree later).
- Footer (restyled; content changes later).

## Non-goals / anti-goals
- No payments yet. No footer redesign of content.
- Never lose an edit ability or a feature: every existing block type, admin editor, enquiry/lead/Telegram flow,
  projects and collections keep working. Data is added to, not deleted (old home blocks are backed up).

## Constraints
- Reuse before building: Collections become Causes (products already link to them by slug); the Carousel block
  gets a full-screen layout; the Split block gains eyebrow/video/link fields.
- Content stays editable from /admin. Placeholder logo and images come from the existing site data.
- The workspace cannot reach Firestore; data changes go through an admin-only "starter content" tool.

## Data (all fields optional and additive)
- products: `releaseMonth` "YYYY-MM".
- collections (= causes): `ngoName`, `ngoUrl`, `startMonth` "YYYY-MM", `endMonth` "YYYY-MM", `video`.
  A collection is listed on /causes only when it has `startMonth`.
- settings/navigation.items[]: `placement` "main" | "menu" | "hidden" (missing = "main").
- blocks: carousel `layout: "fullscreen"`; split `eyebrow`, `video`, `linkText`, `linkHref`;
  new `causeFeature` block (`eyebrow`, `linkText`).

## Approaches considered
1. **Reuse existing data and blocks, add fields (chosen):** least new code; admin keeps working; meets "reuse first".
2. New `causes` collection: cleaner naming, but duplicates collections and breaks product→collection links.
3. Hard-coded new pages: fastest, but loses editability — rejected (anti-goal).

## Left to the builder
Exact spacing/typography follow the mockups. Admin keeps its current dark look.
