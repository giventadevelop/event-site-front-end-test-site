# KANJ.org vs kcnj-prod — Feature Verification

**Source checklist:** `C:\project_workspace\mosc-temp\documentation\kanj_feature_comparison\KANJ_vs_OurSite_Comparison.html`  
**Verified against:** `C:\project_workspace\kcnj-prod`  
**Verification date:** September 11, 2026  
**Scope:** The seven UX comparison items (plus “our strengths”) in that HTML doc. Broader KANJ items in `KANJ_vs_OurSite_Analysis.md` were not part of this check.  
**Code changes:** None (verification only).

---

## Implemented

| Feature (from the doc) | Evidence in this repo |
|---|---|
| Rich homepage / high visual density | `ModernistHomePage`, poster hero, featured/upcoming events, team, contact block, glass/organic styling |
| Homepage sponsors strip | `OurSponsorsSection` on the homepage |
| Dedicated sponsors page + nav | `/sponsors` page; Header “Sponsors”; homepage “See All Sponsors” → `/sponsors` |
| Contact section (info channels) | Homepage `ContactSection` (location / phone / email / social) |
| Event platform depth | Event detail routes, ticket types admin, Stripe checkout/manual checkout, discount codes, media galleries |
| QR / check-in admin | Admin QR scan + check-in analytics routes |
| Multi-tenant admin + Clerk | Admin area, tenant settings, Clerk auth |
| Polls | Public `/polls` + admin poll management |
| Sponsor visibility as a strength | Homepage strip + full sponsors directory (stronger than the doc’s May 2026 “homepage only” note) |

---

## Not implemented (or still missing vs KANJ checklist)

| Feature (from the doc) | Status |
|---|---|
| Event social sharing (Facebook / X / WhatsApp / copy link / Web Share on event pages or cards) | Not found on `/events/[id]` or homepage event cards |
| Event Open Graph / Twitter Card meta on event detail pages | No `generateMetadata` / `openGraph` / `twitter` on event detail routes |
| One-click upcoming-card flip/rotate to show details without leaving the list | Cards navigate to `/events/[id]` (hover tilt ≠ flip-to-detail) |
| Live chat widget (Intercom / Crisp / Tawk / etc.) | No chat widget integration |
| “Send us a message” with topic routing / inquiry inbox for the main community site | Homepage contact is display-only (`mailto`/`tel`); `/contact` is profile-oriented; MOSC contact API is a log-only stub without topic routing or email delivery |
| Optional “simple mode” / KANJ-level minimal graphics | No simplified homepage variant |

---

## Partial (doc called these opportunities, not full gaps)

| Feature | Why partial |
|---|---|
| Ticket / checkout UX “as modern as KANJ” | Stripe + ticket selection + checkout/manual flows exist; the doc’s ask was a polished multi-step/modern checkout UI refresh — that polish bar is not clearly met as a deliberate redesign |
| Contact / messaging overall | Contact *info* exists; structured “Send us a message” service as described in the doc does not |

---

## Bottom line vs the doc’s P1–P4 priorities

| Priority in the HTML | In this project? |
|---|---|
| P1 Event social sharing + OG meta | **No** |
| P1 “Send us a message” + topic routing | **No** (info contact only) |
| P2 Ticket/checkout UI refresh | **Partial** (working backend/UI; not a KANJ-style redesign) |
| P2 Dedicated sponsors page + nav | **Yes** |
| P3 Card flip / inline expand | **No** |
| P3 Chat widget | **No** |
| P4 Simplified visual mode | **No** |

---

## Related source files (for follow-up work)

- Comparison HTML: `mosc-temp/documentation/kanj_feature_comparison/KANJ_vs_OurSite_Comparison.html`
- Extended analysis (out of scope here): `mosc-temp/documentation/kanj_feature_comparison/KANJ_vs_OurSite_Analysis.md`
- Homepage: `src/components/modernist/ModernistHomePage.tsx`
- Sponsors: `src/components/OurSponsorsSection.tsx`, `src/app/sponsors/page.tsx`
- Upcoming events: `src/components/UpcomingEventsSection.tsx`
- Event detail: `src/app/events/[id]/page.tsx`
- Contact homepage block: `ContactSection` in `ModernistHomePage.tsx`
- Contact route: `src/app/contact/page.tsx`
- MOSC contact API stub: `src/app/api/mosc/contact/route.ts`
