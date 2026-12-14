# AAHVAAN Template Production Workflow (Standard for Uploaded & Future Templates)

Derived from the **Next.js · React · Lenis · GSAP** layered luxury website workflow, every uploaded template (`mor-pankh`, `shahi-rajwada`) and every future wedding invitation template on AAHVAAN follows this standardized 3-round architecture.

---

## Architecture Contract (`lib/templates.ts` + `TemplateRenderer.jsx`)

Every template registered in `TEMPLATES` (`lib/templates.ts`) defines:

- **`colors`**: `{ primary, accent, parchment, textDark }`
- **`fonts`**: `{ display, body, hindi }`
- **`motion`**: `{ smoothScroll, depthTilt, ambientParticles, particleTint }`
- **`chapters`**: Ordered array of `{ id, label }` section anchors for quick navigation.
- **`assets`**: Compressed WebP artwork paths under `/public/templates/<slug>/`.

When rendered through `src/components/invitation/TemplateRenderer.jsx`, EVERY existing and future template is automatically wrapped in `InvitationMotionShell` (`src/components/invitation/shared/InvitationMotionShell.tsx`), providing:

1. **Lenis Weighted Smooth Scroll** synced to `gsap.ticker` + `ScrollTrigger` (enabled on standalone `/i/[slug]` and `/n/[slug]` pages; automatically bypassed inside dashboard split previews and when `prefers-reduced-motion: reduce` is set).
2. **Reading Progress Ribbon** tinted with the template's `colors.accent`.
3. **Ambient Metallic Shimmer Particles** (DPR-aware Canvas layer paused cleanly on hidden tabs and disabled on reduced motion).
4. **Floating Quick-Jump Chapter Pill** positioned bottom-right so WhatsApp mobile guests can jump straight to Events, Venue/Directions, or RSVP while keeping bottom-left audio controls unobstructed.

---

## 3-Round Build Standard for Any New Template

### Round 1 — Visual Direction, Asset Extraction & Structure
- Render uploaded PDF/design spreads into compressed WebP assets (`<= 250KB` per full page, `<= 85KB` per thumbnail) in `/public/templates/<slug>/`.
- Mask/blend sample fixture names so live user values (couple names, dates, events, venues, photos, compliments, personal note) render dynamically in HTML/React typography without baked text overlaps.
- Provide a clean `cover.webp` (5:7 portrait) and `cover-landscape.webp` (16:10 showcase) plus `thumb-01..N.webp` section thumbnails.
- Create expandable `-top` / `-mid` / `-bottom` artwork slices for variable-height interactive blocks (Venue & Journey, live RSVP form) so mobile screens (`375px`) never clip or collide with footer artwork.

### Round 2 — Motion Choreography (`GSAP` + `Lenis`)
- Wrap page spreads and feature cards in `DepthParallaxFrame` (`src/components/invitation/shared/DepthParallaxFrame.tsx`) for `GSAP ScrollTrigger` weighted entrance reveals (`power3.out`, cleared cleanly via `gsap.context()`).
- Stagger cover hero elements cleanly on first paint while respecting `prefers-reduced-motion`.

### Round 3 — 3D Depth, Polish & Real Backend Wiring
- Enable pointer-driven 3D perspective tilt + metallic edge sheen via `DepthParallaxFrame` on mouse devices.
- Wire every template to real AAHVAAN capabilities:
  - `/i/[slug]` & `/n/[slug]` guest personalization
  - User-initiated audio (`preload="none"`, play/pause + mute/unmute)
  - Working Google Maps directions (`maps_url` with address fallback)
  - Calendar export (`/api/ics/[slug]` with `Asia/Kolkata` + Google Calendar link)
  - Real `GuestRsvpForm` (`POST /api/rsvp`)

---

## Verification Checklist Before Shipping a Template

- [ ] Registered in `lib/templates.ts` (`TEMPLATES`) with `colors`, `motion`, `chapters`, and `assets`
- [ ] Resolved inside `src/components/invitation/TemplateRenderer.jsx`
- [ ] All WebP assets return `HTTP 200` and stay lightweight
- [ ] `npm run build` completes with zero errors
- [ ] Local route smoke tests pass for `/templates/<slug>`, `/i/sample`, and `/n/sharma-family-sample`
