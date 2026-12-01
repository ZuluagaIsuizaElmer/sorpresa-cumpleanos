---
name: Warmth & Celebration
colors:
  surface: '#fff7ff'
  surface-dim: '#e3d5ee'
  surface-bright: '#fff7ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf0ff'
  surface-container: '#f6e9ff'
  surface-container-high: '#f1e3fc'
  surface-container-highest: '#ecddf6'
  on-surface: '#20182a'
  on-surface-variant: '#524345'
  inverse-surface: '#362d3f'
  inverse-on-surface: '#f9edff'
  outline: '#847375'
  outline-variant: '#d7c1c4'
  surface-tint: '#8b4b58'
  primary: '#8b4b58'
  on-primary: '#ffffff'
  primary-container: '#d88c9a'
  on-primary-container: '#5d2633'
  inverse-primary: '#ffb2bf'
  secondary: '#755a23'
  on-secondary: '#ffffff'
  secondary-container: '#fdd894'
  on-secondary-container: '#785d25'
  tertiary: '#5e5d6c'
  on-tertiary: '#ffffff'
  tertiary-container: '#a29fb0'
  on-tertiary-container: '#373644'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9de'
  primary-fixed-dim: '#ffb2bf'
  on-primary-fixed: '#390917'
  on-primary-fixed-variant: '#6f3441'
  secondary-fixed: '#ffdea5'
  secondary-fixed-dim: '#e6c280'
  on-secondary-fixed: '#261900'
  on-secondary-fixed-variant: '#5b430c'
  tertiary-fixed: '#e4e0f2'
  tertiary-fixed-dim: '#c8c4d6'
  on-tertiary-fixed: '#1b1a27'
  on-tertiary-fixed-variant: '#474553'
  background: '#fff7ff'
  on-background: '#20182a'
  surface-variant: '#ecddf6'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 30px
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes a cozy, intimate, and celebratory atmosphere tailored for a 10-day birthday countdown mobile web experience in Spanish. The emotional tone is warm, affectionate, and unhurried—evoking the feeling of opening a handwritten note or unwrapping a small daily keepsake.

The visual language blends **Soft Minimalism** with **Ambient Tactility**:
- **Generous Whitespace:** Content is given ample room to breathe, keeping each daily reveal focused and calm.
- **Delicate Atmospheric Gradients:** Subtle washes of pastel pink, soft lavender, and light peach sit behind crisp, warm cream surfaces.
- **Editorial Warmth:** Classic, expressive serif headings paired with rounded, friendly sans-serif body text create an approachable yet special-occasion feel.
- **Gentle Depth:** Soft, diffused shadows and 24px rounded card corners eliminate harsh edges, making every interaction feel smooth and comforting.

## Colors

The palette is built around a warm, low-strain light mode that avoids sterile pure white and harsh pure black.

- **Canvas & Surfaces:** The primary background is warm cream white (`#FFFDF9`). Subtle ambient background gradients blend pastel pink (`#FDE8EE`), soft lavender (`#ECE8FA`), and light peach (`#FFF0E5`) at low opacity to create a gentle, celebratory glow.
- **Text & Ink:** All primary typography uses dark plum (`#3B3245`) rather than black, reducing eye strain while maintaining high legibility. Secondary and muted text uses dark plum at 65%–70% opacity.
- **Accents:** Delicate rose (`#D88C9A`) serves as the primary interactive accent for buttons, active states, and daily highlights. Pastel gold (`#E6C280`) is reserved for special milestones, countdown badges, and celebratory details.

## Typography

The typographic pairing balances editorial elegance with effortless mobile readability:

- **Headings (`Playfair Display`):** Used for countdown numbers, daily titles, and celebratory messages. Its soft serif curves add warmth and occasion without feeling overly formal.
- **Body & UI (`Plus Jakarta Sans`):** Used for all body copy, Spanish microcopy, buttons, and navigation labels. Its rounded geometric forms ensure high legibility at small sizes on mobile screens.
- **Spanish Localization:** Generous line heights (`1.5x` to `1.65x` for body text) accommodate Spanish diacritics (`á`, `é`, `í`, `ó`, `ú`, `ñ`, `¡`, `¿`) cleanly without vertical crowding.
- **Responsive Scaling:** `display-lg` scales down to `display-lg-mobile` (`32px`) on viewports below `640px` to prevent awkward line breaks on narrow phone screens.

## Layout & Spacing

The layout uses a **mobile-first fluid grid** designed for comfortable one-handed reading and generous breathing room:

- **Mobile (`< 640px`):** A 4-column fluid grid with `1.5rem` (`24px`) outer margins and `1rem` (`16px`) gutters. Cards span all 4 columns, with internal padding of `1.5rem` (`space-lg`).
- **Tablet (`640px – 1024px`):** Expands to an 8-column grid with `2rem` outer margins, centering primary countdown cards within a comfortable `560px` max-width column.
- **Desktop (`> 1024px`):** Uses a 12-column grid, keeping the main storytelling column centered at `600px` max-width so the intimate, letter-like proportions are preserved.
- **Vertical Rhythm:** Sections are separated by `2.5rem` (`space-xl`) to maintain an unhurried, airy pace between the countdown header, daily message card, and milestone timeline.

## Elevation & Depth

Depth is conveyed through **ambient, diffused shadows** and **soft tonal layering** rather than hard borders:

- **Ambient Shadows:** Cards and floating elements cast wide, low-opacity shadows tinted with dark plum (`rgba(59, 50, 69, 0.06)` to `rgba(59, 50, 69, 0.08)`) with a `24px–32px` blur radius and `8px–12px` vertical offset. This creates a weightless, pillowy lift off the warm cream canvas.
- **Tonal Layering:** Subtle translucent overlays and pastel gradient washes (`#FDE8EE`, `#ECE8FA`, `#FFF0E5`) differentiate unlocked days from upcoming locked days without relying on heavy outlines.
- **Micro-borders:** When definition is needed on light-on-light surfaces, use a `1px` ghost border in dark plum at `6%` opacity.

## Shapes

The shape language is **soft and welcoming**, built on a `rounded` (`2`) scale:

- **Cards & Containers:** Primary countdown cards and daily reveal containers use `rounded-xl` (`1.5rem` / `24px`) corners, reinforcing the cozy, tactile feel.
- **Buttons & Chips:** Interactive pills, day selector chips, and milestone badges use full pill rounding or `rounded-lg` (`1rem` / `16px`).
- **Inputs & Small Elements:** Form fields and smaller nested elements use `0.75rem` to `1rem` (`12px–16px`) corners so no sharp angles interrupt the visual flow.

## Components

- **Cards (Daily Reveal & Milestone Cards):** Warm cream (`#FFFDF9`) or subtle pastel gradient backgrounds with `24px` (`rounded-xl`) corners, `24px` internal padding, and ambient plum-tinted shadows. Unlocked milestone cards feature a delicate pastel gold (`#E6C280`) accent border or ribbon.
- **Buttons:** Primary buttons use delicate rose (`#D88C9A`) fills with warm cream text, pill-shaped corners, and a soft diffused shadow. Secondary buttons use a translucent pastel pink (`#FDE8EE`) fill with dark plum (`#3B3245`) text.
- **Chips (Day Indicators):** Compact pill-shaped badges (`label-md`) showing each day of the 10-day countdown (*Día 1* to *Día 10*). Active days use rose (`#D88C9A`), special milestones use pastel gold (`#E6C280`), and locked future days use soft lavender (`#ECE8FA`) at reduced opacity.
- **Lists:** Clean vertical stacks with `16px` (`space-md`) gaps, generous touch targets (`48px` minimum height), and subtle `1px` dividers in dark plum at `6%` opacity.
- **Input Fields:** Softly rounded (`12px–16px`) containers with warm cream backgrounds, `1px` ghost borders (`#3B3245` at 10% opacity), and rose (`#D88C9A`) focus rings.
- **Checkboxes & Radio Buttons:** Rounded `20px` touch targets with smooth fill transitions in rose (`#D88C9A`) and crisp cream checkmarks.
- **Countdown Progress Bar:** A thin, pill-shaped track in soft lavender (`#ECE8FA`) filled with a smooth rose-to-gold gradient (`#D88C9A` to `#E6C280`) to mark progress toward the birthday.