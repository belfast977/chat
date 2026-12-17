---
name: Yapping
description: Chat realtime ringan buat DM dan grup, dark-first dengan aksen ember.
colors:
  ember: "#ff6b3d"
  ember-deep: "#e14e1d"
  ember-ink: "#1c0b04"
  ember-wash: rgba(255, 107, 61, 0.14)
  midnight: "#0b0c11"
  midnight-raised: "#0f1118"
  graphite: "#141720"
  graphite-raised: "#1b1f2b"
  hairline: rgba(255, 255, 255, 0.08)
  paper-ink: "#f3f4f8"
  fog: "#9aa1b4"
  signal-mint: "#3ddc97"
  signal-coral: "#ff5d73"
  paper-cream: "#fbf6ef"
  ink-brown: "#1b140d"
  avatar-ember: "#a83a14"
  avatar-slate: "#2f4858"
  avatar-plum: "#5a3b6b"
  avatar-olive: "#4b5d3a"
  avatar-rust: "#8a4b2f"
  avatar-denim: "#3d5a80"
  avatar-cocoa: "#6b4b2f"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
  micro:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  section: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.ember-ink}"
    rounded: "{rounded.full}"
    height: "44px"
    padding: "0 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.full}"
    height: "36px"
    padding: "0 16px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.fog}"
    rounded: "{rounded.full}"
    size: "32px"
  bubble-mine:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.ember-ink}"
    rounded: "{rounded.2xl}"
    padding: "8px 14px"
  bubble-other:
    backgroundColor: "{colors.graphite-raised}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.2xl}"
    padding: "8px 14px"
  input-composer:
    backgroundColor: "{colors.midnight-raised}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.2xl}"
    padding: "8px 12px"
  chip-reaction:
    backgroundColor: "{colors.midnight-raised}"
    textColor: "{colors.fog}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  nav-room-item:
    backgroundColor: "transparent"
    textColor: "{colors.fog}"
    rounded: "{rounded.lg}"
    padding: "8px 10px"
---

# Design System: Yapping

## Overview

**Creative North Star: "The Sticker-Covered Laptop"**

Yapping feels like a laptop at night covered in stickers: the casing is dark and technical, but every small detail feels personal and deliberately placed. The main surface is near-black with thin hairlines, a warm ember accent, and small mono labels that read like marker writing on a sticker. Nothing decorative is idle: every line, badge, and pill has a job.

The confirmed character is sharp, technical, and fast (tegas, teknis, cepat). Hierarchy comes from tonal contrast (canvas → panel → raised panel) and 1px borders, not from shadow. Ember orange appears only where action or attention is needed: the send button, your own bubble, the unread badge, the active room.

Confirmed anti-references: cheap chat apps full of neon gradients, and cold generic corporate surfaces. Playfulness comes from language, small motion, and pill shapes, not from extra colors.

**Key Characteristics:**
- Dark-first, with a warm cream light mode as a real counterpart, not an afterthought.
- 1px hairlines everywhere; shadow only for things that truly float.
- Fully rounded pills for controls, 16px for bubbles and the composer.
- Mono for metadata, grotesque for display, humanist sans for body.
- Ember is the only action color; mint is reserved for presence.

## Colors

A two-pole palette: a calm near-black night canvas and warm ember as the only action color.

### Primary
- **Ember Orange** (#ff6b3d): the brand action color in dark mode, used for the send button, own message bubbles, unread badges, active room tint, and focus rings.
- **Ember Deep** (#e14e1d): the light-mode value of the same accent, carrying the same roles on cream surfaces.
- **Ember Ink** (#1c0b04): text and icons sitting on ember fills (light mode swaps to cream #fff9f4).
- **Ember Wash** (rgba(255, 107, 61, 0.14)): the tinted background for active rooms, reply context, pinned bars, and soft badges.

### Neutral
- **Midnight Canvas** (#0b0c11): page background and the base layer of every screen.
- **Midnight Raised** (#0f1118): sidebars, composer surface, the first raised layer.
- **Graphite Panel** (#141720): modals, shells, and headers above the canvas.
- **Graphite Raised** (#1b1f2b): incoming message bubbles, hover states, inner cards.
- **Hairline** (rgba(255, 255, 255, 0.08)): every 1px border and divider.
- **Paper Ink** (#f3f4f8): primary text.
- **Fog Muted** (#9aa1b4): metadata, placeholders, captions, timestamps.
- **Signal Mint** (#3ddc97): online presence and the mint accent option; **Signal Coral** (#ff5d73): destructive actions and errors.
- **Identity Palette** (#a83a14, #2f4858, #5a3b6b, #4b5d3a, #8a4b2f, #3d5a80, #6b4b2f): the seven user avatar colors; always paired with a white initial, never used as UI chrome.
- Light mode counterpart: **Paper Cream** (#fbf6ef) canvas, white panels, and **Ink Brown** (#1b140d) text.

### Named Rules
**The One Ember Rule.** One accent hue per screen. Ember marks action or attention; if everything is ember, nothing is.

**The Mint Is Presence Rule.** Mint in the default scene means "someone is online". Don't spend it on decoration.

**The Hairline Before Shadow Rule.** When a surface needs separation, reach for a 1px line or a tonal step first; shadow is the last resort.

## Typography

**Display Fonts:** Bricolage Grotesque with a sans fallback: slightly quirky grotesque, tight tracking, used for headlines and feature titles. **Body Fonts:** Figtree with system sans fallback: humanist, friendly, and quiet at small sizes. **Label-Mono Fonts:** Geist Mono for metadata, times, counts, and uppercase micro-labels.

### Hierarchy
- **Display** (semibold, 2.25rem–3.75rem, line-height 1.02, tracking tight): the landing hero and auth headlines.
- **Title** (semibold, 1.125rem–1.25rem): room names, feature titles, modal headers.
- **Body** (regular, 0.875rem–1rem, line-height relaxed): message text and marketing copy.
- **Label** (medium, 0.75rem, mono, uppercase tracking-wider): section labels, timestamps, counts, footer meta.
- **Micro** (medium, 0.625rem–0.6875rem, mono): badge counts, kbd hints, and the smallest chrome labels; never body copy.

## Layout

Marketing and auth surfaces use a centered column capped at 3xl (768px) with 16px side padding. The app shell is full-bleed: a 240px sidebar (md+), a fluid chat column, and a 208px member rail (lg+), with a 56px top bar. Density is compact: 4–12px gaps inside components, 12–16px panel padding. Breakpoints: sm 640px for landing details, md 768px brings the sidebar, lg 1024px brings the member rail and the split auth layout (1.08fr / 1fr). The landing keeps its composer pinned to the bottom edge.

## Elevation & Depth

Flat with hairlines, as confirmed with the user. Surfaces stack through four tonal steps (canvas → canvas-elev → panel → panel-2) plus 1px borders; app chrome carries no box-shadow. Shadow is reserved for elements that genuinely float above content: the chat preview card on auth pages and modals, dialogs, drawers, and the command palette.

**Shadow Vocabulary**
- `0 30px 80px -45px rgba(0, 0, 0, 0.65)` (chat preview card): wide, low-opacity, reads as far away.
- `shadow-2xl` (modal, command palette, sheet): the only other shadow word in the system.

## Shapes

Full pills (999px) for every small control: buttons, avatars, badges, reaction chips, icon buttons, mobile room chips. 16px (rounded-2xl) for message bubbles and the composer; 12px (rounded-xl) for inner cards and reply context; 8px (rounded-lg) for sidebar nav items and attachment rows; 24px (rounded-3xl) for modal and drawer panels. Bubbles keep a 4px tail corner: `rounded-tr-sm` on your own messages, `rounded-tl-sm` on incoming ones. Borders are always 1px hairline; the only thicker ring is the 2px avatar-stack ring in canvas color.

## Components

### Buttons
Primary pill: ember fill, ember-ink text, 44px tall with 20px padding on the landing and 36–40px in tight contexts; hover brightens (`brightness-110`) instead of changing hue. Secondary: outline pill on hairline, hover swaps border to accent/50 and text to accent. Icon button: 24–32px circle, muted icon, hover fills panel-2 and turns the icon ink; active state is panel-2 + ink.

### Navigation (Room item)
8px radius, 10px/8px padding, 14px text. Active: ember wash background, ember text, semibold. Idle: muted text, hover panel-2 + ink. The unread badge is a 16px ember pill with ember-ink bold text; a draft shows as a 6px ember dot.

### Message Bubble
Incoming: panel-2 fill, ink text, 16px radius with a 4px top-left tail, 14px/8px padding, 14px relaxed body. Own: ember fill with ember-ink text and a 4px top-right tail. Attachments inside a bubble: 12px inner card on black/10 with a 32px ember icon tile. Voice notes: 32px ember play circle plus a thin bar waveform.

### Composer
16px radius, hairline border, canvas-elev fill, 12px/8px padding; focus-within swaps the border to accent/60. Left icon buttons are 28px, the textarea takes the remaining width at 14px, and the send button is a 32px ember circle that dims to 40% when disabled.

### Reaction Chip
Pill on hairline with canvas-elev fill, 8px horizontal padding, 12px text; the count is muted and hover lifts the border to accent/60.

### System Note
Centered pill, hairline + canvas-elev by default, or ember wash with accent text and a 30% ember border for notes that matter (privacy, E2EE).

### Chat Preview Card
16px radius, hairline, canvas fill, overflow hidden, floating on the preview shadow. Mini room header, 13px bubbles, and a 36px mini composer keep the same anatomy as the real app at reduced scale.

### Avatars
Perfect circles with a bold white initial over the user's identity color, at 24 / 28 / 32 / 40px. Status dots are 10px circles with a 2px canvas-elev ring: mint online, amber idle, muted/40 offline.

### Modal / Sheet
Scrim at black/60 with a 2px backdrop blur. Panel: bottom sheet with a 24px top radius on mobile, centered 24px-radius card from sm up; hairline border, panel fill, `shadow-2xl`, max height 92dvh.

## Do's and Don'ts

### Do:
- **Do** use ember only for action and attention: send, own bubble, active room, unread badge.
- **Do** use mono for every small piece of metadata: times, counts, status lines, captions.
- **Do** keep the hairline and the tonal step as the primary separation tools.
- **Do** use full pills for controls and 16px for bubbles and the composer.
- **Do** keep motion small and quick (0.2–0.55s, expressive ease-out) with a reduced-motion fallback.
- **Do** keep body text at 14px or larger; mono meta labels may go down to 10–11px.

### Don't:
- **Don't** add decorative gradient fills or multi-color neon to components; ambient radial glows only as background atmosphere.
- **Don't** put shadows on app chrome; they belong to floating elements only.
- **Don't** introduce a second accent hue in the same view next to ember (mint presence is the exception).
- **Don't** use thick borders or sharp square corners on interactive controls.
- **Don't** let text drop below 10px, and never set body copy in mono.
