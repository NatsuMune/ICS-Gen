# Design System: ICS-Gen

## 1. Visual Theme & Atmosphere

ICS-Gen is a calm, tactile travel-utility studio built around the visual language of its existing app icons (`icon-light.png` and `icon-dark.png`): warm architectural paper stone in light mode, matte graphite slate in dark mode, and a single muted steel-blue accent drawn from the icon's curved flight arrow.

- **Mood:** Quiet precision — like a well-printed boarding pass resting on a matte stone desk. No neon glows, no loud gradients, no decorative floating blobs.
- **Density:** Daily App Balanced (`5/10`) — generous breathing room around the itinerary composer, crisp high-contrast tabular metadata in extracted event cards.
- **Variance:** Offset Asymmetric (`6/10`) — asymmetric two-column desktop split (`0.82fr` editorial brief / `1.18fr` active workspace) that collapses smoothly to a single centered column when the intro brief is dismissed or on narrow viewports.
- **Motion:** Fluid CSS (`5/10`) — weighted cubic-bezier transitions inspired by spring physics (`cubic-bezier(0.22, 1, 0.36, 1)`), subtle skeletal shimmer during parsing, staggered cascade entry for extracted event cards, GPU-composited `transform` and `opacity` only, and full `prefers-reduced-motion` support.

## 2. Color Palette & Roles

All neutrals share one subtle warm-stone undertone in light mode and one matte graphite undertone in dark mode. Exactly one accent color is used across the entire interface (saturation well under 80%).

### Light Mode (Warm Paper Stone)
- **Paper Canvas** (`#F5F3EE`) — Primary page background with subtle fixed grain texture.
- **Alabaster Surface** (`#FCFBF8`) — Elevated workspace panels, event cards, and modals.
- **Stone Well** (`#ECE9E1`) — Recessed surfaces such as segmented toggle tracks, drop zones, and empty-state wells.
- **Ink Slate** (`#1E2022`) — Primary headings, labels, and active body copy.
- **Pewter Muted** (`#5A6066`) — Secondary copy, hints, metadata labels, and placeholders.
- **Hairline Rule** (`rgba(30, 32, 34, 0.10)`) — 1px structural dividers, panel outlines, and input borders.
- **Tinted Shadow** (`0 18px 44px rgba(30, 32, 34, 0.08)`) — Soft ambient lift tinted with Ink Slate rather than pure black.
- **Steel Sky Accent** (`#3F6E8C`) — Primary CTAs, active segmented control accent, focus rings, link accents, and event timeline marker. (Hover: `#335C76`, Soft Wash: `rgba(63, 110, 140, 0.11)`.)
- **Inline Error** (`#A63A2E` / wash `rgba(166, 58, 46, 0.09)`) — Semantic validation and API error messaging only.

### Dark Mode (Matte Graphite)
- **Graphite Canvas** (`#161719`) — Primary background surface (never pure `#000000`).
- **Charcoal Surface** (`#1F2124`) — Workspace panels, event cards, and modals.
- **Slate Well** (`#121315`) — Inputs, segmented toggle tracks, and drop zones.
- **Bone Ink** (`#F2EFE9`) — Primary headings and body copy.
- **Ash Muted** (`#9EA3A8`) — Secondary copy, hints, and metadata labels.
- **Hairline Rule** (`rgba(242, 239, 233, 0.10)`) — Subtle edge definition.
- **Tinted Shadow** (`0 20px 48px rgba(10, 11, 13, 0.50)`) — Deep graphite elevation shadow.
- **Steel Sky Dark Accent** (`#74A7C7`) — High-contrast single accent for dark surfaces. (Hover: `#89B7D4`, Soft Wash: `rgba(116, 167, 199, 0.14)`.)
- **Inline Error Dark** (`#F0A39A` / wash `rgba(240, 163, 154, 0.12)`) — Semantic error messaging on dark surfaces.

## 3. Typography Rules

- **Display & UI Sans:** `Geist` (`400`, `500`, `600`, `700`) with `system-ui, -apple-system, sans-serif` fallback for instant offline legibility.
- **Metadata & Code Mono:** `Geist Mono` (`400`, `500`) with `ui-monospace, SFMono-Regular, monospace` fallback for timestamps, IANA timezones, event indices, and resolved API endpoint URLs.
- **Hierarchy:**
  - Hero title: `clamp(1.95rem, 3.2vw, 2.75rem)`, weight `600`, line-height `1.08`, tracking `-0.035em`, `text-wrap: balance`.
  - Section headings: `1.125rem` (`18px`), weight `600`, line-height `1.25`, tracking `-0.02em`.
  - Body copy: `0.9375rem`–`1rem`, weight `400`, line-height `1.58`, max measure `65ch`, `text-wrap: pretty`.
  - Micro-labels & hints: `0.75rem`–`0.8125rem`, sentence case or subtle tracked label, `font-variant-numeric: tabular-nums`.
- **Banned:** `Inter`, generic serif fonts (`Times New Roman`, `Georgia`, `Garamond`), serif headings inside this utility workspace, and all-caps shouting subheaders.

## 4. Component Stylings

- **Radius Scale:** Outer panels and modals `20px`; event cards and empty state `14px`; inputs, drop zone, and buttons `10px`; segmented toggle track `10px` with `7px` inner button; status chips `8px`.
- **Buttons:**
  - Flat, crisp, zero outer glow. Minimum `44px` height for touch comfort.
  - Primary button: Steel Sky fill with high-contrast label ink (`#FCFBF8` in light mode, `#121619` in dark mode). Subtle vertical darken on hover, tactile `translateY(1px) scale(0.985)` on active press.
  - Secondary button: Transparent or hairline-bordered Alabaster/Charcoal fill with Ink Slate/Bone Ink text.
  - Download button: Uses the same single Steel Sky accent (no separate green gradient) for palette cohesion.
- **Panels & Cards:**
  - Only top-level workspace sections and extracted event cards use bordered surface elevation; never nest shadowed cards inside cards.
  - Intro workflow steps use clean single `border-top` hairline dividers instead of a 3-column equal card grid.
- **Inputs & Forms:**
  - Label strictly above input, optional helper text / live endpoint preview below, inline error message directly beneath invalid fields. No floating labels.
  - Focus ring uses crisp `3px` Steel Sky soft wash paired with Steel Sky border.
- **Segmented Input Toggle:**
  - Recessed Stone Well track containing `Text` and `Image` buttons with smooth elevated active state and full `role="tablist"` / `aria-selected` accessibility.
- **Loaders:**
  - Skeletal shimmer bars matching the exact proportions of two extracted itinerary event cards. Zero circular spinners.
- **Empty State:**
  - Composed, restrained boarding-stub wireframe showing sample itinerary slots (summary, local start/end time, IANA timezone, location) until the user parses input.
- **Error States:**
  - Inline banner inside the workspace composer and inline field feedback inside configuration modals. Never `window.alert()`.

## 5. Layout Principles

- **Outer Shell:** `max-width: 1180px`, centered horizontally, `min-height: 100dvh` (never `100vh`) with full safe-area inset padding.
- **Asymmetric Workspace Grid:** Desktop uses `grid-template-columns: minmax(300px, 0.82fr) minmax(0, 1.18fr)` with `clamp(24px, 3vw, 40px)` gap. When the intro brief is dismissed, collapses to `minmax(0, 780px)` centered.
- **Integrated Action Bar:** The Parse and Reset controls sit inside the bottom divider row of the input composer panel (no jarring dark slab interrupting light surfaces).
- **Single-Column Collapse:** Below `980px`, the grid collapses to a single column with `min-width: 0` across all containers to prevent horizontal overflow.
- **Utility Controls:** Fixed Help and Settings icon buttons (`44px` desktop, `48px` tablet/mobile) respect safe-area top/right clearance and never overlap hero copy.
- **Z-Index Scale:** `--z-bg: 0`, `--z-content: 1`, `--z-utility: 20`, `--z-modal: 40`, `--z-skip: 60`.

## 6. Motion & Interaction

- **Curve:** `--ease-spring: cubic-bezier(0.22, 1, 0.36, 1)` for entrances, hovers, and active transitions (`180ms`–`320ms`).
- **Perpetual Micro-Interactions:** Subtle horizontal shimmer sweep on skeleton loading cards and gentle status pulse on the local-only indicator dot while parsing.
- **Staggered Cascade:** Extracted event cards enter sequentially via `translateY(10px) → 0` and `opacity: 0 → 1` using `--stagger-index`.
- **Performance:** Exclusively `transform`, `opacity`, and `background-position` (for shimmer). Fixed pointer-events-none SVG noise overlay provides subtle paper grain without hurting scroll performance.

## 7. Anti-Patterns (Banned)

- No emojis anywhere in UI copy or headings.
- No `Inter` font and no generic serif fonts.
- No pure black (`#000000`) surfaces or harsh pure-black box shadows.
- No multi-color gradients, orange/teal/yellow clashes, or purple/blue AI neon glows.
- No 3-column equal feature card rows.
- No random dark sections injected inside a light canvas.
- No circular loading spinners.
- No generic placeholder names (`John Doe`, `Acme`, `Nexus`) or AI copywriting clichés (`Elevate`, `Seamless`, `Unleash`, `Next-Gen`).
- No dead links, exclamation-heavy success text, or `window.alert()` dialogs.
- No overlapping elements or horizontal scroll on mobile viewports.
