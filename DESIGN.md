# Apex Hardware Design System

## 1. Atmosphere & Identity

A calm, precise architectural catalog that feels engineered rather than promotional. The signature is a bright white product surface with restrained blue actions, large editorial headings, and product imagery given more visual weight than decoration.

## 2. Color

| Role | Token | Value | Usage |
|---|---|---:|---|
| Text primary | `--text-primary` | `#1d1d1f` | Headings and body copy |
| Text secondary | `--text-secondary` | `#6e6e73` | Supporting copy and metadata |
| Action primary | `--brand-blue` | `#0066cc` | Links, buttons, focus context |
| Action hover | `--brand-blue-hover` | `#005bb8` | Hovered primary actions |
| Surface soft | `--surface` | `#f5f5f7` | Alternating sections and controls |
| Surface raised | `--surface-raised` | `#ffffff` | Cards and page background |
| Divider | `--line` | `rgba(29, 29, 31, 0.12)` | Borders and separators |

Rules: blue is reserved for actions and small section labels; product photography supplies visual color. New UI reuses these tokens instead of adding one-off colors.

## 3. Typography

| Level | Size | Weight | Line height | Usage |
|---|---|---:|---:|---|
| Display | `clamp(48px, 7vw, 96px)` | 650 | 0.98 | Home hero |
| Page title | `clamp(52px, 7vw, 88px)` | 650 | 1.02 | Catalog page heroes |
| Section title | `clamp(44px, 5.2vw, 72px)` | 650 | 1.03 | Major sections |
| Card title | 28px | 650 | 1.12 | Product and quality cards |
| Lead | `clamp(18px, 2vw, 23px)` | 400 | 1.55 | Section introductions |
| Body | 17px | 400 | 1.55 | Default copy |
| Label | 12px | 700 | 1.35 | Eyebrows and metadata |

- Display stack: `-apple-system`, BlinkMacSystemFont, `SF Pro Display`, `PingFang SC`, `Noto Sans SC`, `Segoe UI`, Arial, sans-serif.
- Body stack: `-apple-system`, BlinkMacSystemFont, `SF Pro Text`, `PingFang SC`, `Noto Sans SC`, `Microsoft YaHei`, `Segoe UI`, Arial, sans-serif.
- Headings use tight tracking; body copy remains at least 15px on compact mobile layouts.

## 4. Spacing & Layout

- Base unit: 4px.
- Content width: `--container` at 1200px with 24px desktop and 16px mobile side gutters.
- Primary spacing steps: 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 132px.
- Breakpoints follow the existing stylesheet: 1024px, 899px, 640px, and 374px.
- Product grids collapse to one readable column on small screens; browser mechanics such as `clamp()`, percentages, and intrinsic sizing stay un-tokenized.

## 5. Components

### Site navigation

- Structure: fixed translucent header, logo, desktop links, language selector, quote action, mobile disclosure menu.
- States: link hover, visible keyboard focus, menu expanded/collapsed.
- Accessibility: labeled navigation, native select, button-backed mobile menu, 44px minimum interactive target.

### Button and text link

- Variants: primary pill, secondary neutral pill, inline text link.
- States: default, hover, active scale, focus-visible; disabled/loading are not used by the static catalog.
- Motion: 180ms color/transform feedback; reduced-motion removes transitions globally.

### Product card

- Structure: product image, model label, capacity title, short application copy, specifications, detail and compare actions.
- Variants: standard, recommended-model badge, static server-rendered fallback.
- Layout: responsive grid; image dimensions are always explicit.
- Accessibility: semantic article, useful image alt text, real links/buttons, visible focus.

### Inquiry form

- Variants: full project form and compact product-detail form.
- States: native required validation, focus-visible, submitted status message.
- Accessibility: every field has a visible label; hidden product context is included in the WhatsApp message.

### Specification list

- Structure: semantic `dl` rows with label/value pairs and a confidence note.
- States: confirmed value or explicit “Contact us to confirm”; never fabricated data.

## 6. Motion & Interaction

- Micro feedback: 180ms ease for actionable hover/press states.
- Reveals: transform and opacity only, activated with `IntersectionObserver`.
- Scroll progress: transform-only.
- All non-essential movement respects `prefers-reduced-motion: reduce`.
- Motion communicates navigation, state, or progress; no decorative-only animation is added.

## 7. Depth & Surface

Mixed strategy: soft tonal section shifts, light dividers, and restrained shadows only for raised cards. Large radii use `--radius-large` (32px), medium surfaces use `--radius-medium` (22px), and pill controls use a full radius. New pages assemble existing surface primitives rather than introducing a new visual treatment.

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA: 4.5:1 body contrast, 3:1 large text and controls.
- Full keyboard reachability, visible focus, semantic headings/landmarks, explicit image dimensions, useful alternative text, and reduced-motion support.
- English and Arabic pages must preserve their declared direction; compact layouts must not create horizontal primary-content scrolling at 375px.

### Existing debt

| Item | Location | Status / exit |
|---|---|---|
| Some legacy values predate this token contract and remain raw in the stylesheet. | `assets/styles.css` | Pre-existing; consolidate only in a dedicated visual-regression change. New work reuses existing classes and tokens. |
| The legacy four-model `assets/products.js` dataset remains for compatibility, while the public Floor Springs grid is generated from reviewed catalog data. | `assets/products.js` | Remove only after confirming no external consumers rely on it. |
