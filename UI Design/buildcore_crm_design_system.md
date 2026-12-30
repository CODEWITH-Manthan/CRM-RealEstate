---
name: "BuildCore CRM - Design System"
description: "Dark slate-charcoal CRM & ERP design system inspired by the Homies Lab reference and powered by the Integrated CRM & ERP colour palette."
---

## Overview

BuildCore is an integrated CRM and ERP workspace built for real estate developers and construction agencies to manage leads, deals, quotations, active construction sites, procurement, and financial accounting in one unified system. The interface pairs a deep slate-charcoal canvas (`#10141C`), a `#151B26` navigation sidebar featuring a 2x3 bento tile grid with a solid Vibrant Mint (`#00D09C`) active tile, `#1A222E` and `#232B3A` layered cards with subtle `#2D3546` / `#44475B` borders, Pure White (`#FFFFFF`) and Off-white (`#F2F0EF`) typography, Muted Grey (`#B9BAC0`) secondary labels, Mint Green (`#04B488`) primary CTAs, and Royal Blue (`#5367F5`) secondary accents.

- **Style:** Dark Slate-Charcoal Bento SaaS (with `#F2F0EF` Light Mode toggle support).
- **Audience:** Real estate sales executives, project managers, site engineers, procurement officers, and finance controllers working on 1440px desktop displays.

## Colors

The palette strictly follows the Integrated CRM & ERP Colour Palette: Mint Green (`#04B488`) for primary CTAs, Vibrant Mint (`#00D09C`) for active navigation tiles and primary data visualizations, Royal Blue (`#5367F5`) for secondary actions and chart series, Slate Charcoal (`#44475B`) for structural borders and deep slate surfaces (`#10141C` canvas, `#151B26` sidebar, `#1A222E` card, `#232B3A` elevated tile), Pure White (`#FFFFFF`) and Off-white (`#F2F0EF`) for primary text, Muted Grey (`#B9BAC0`) for secondary text, and Soft Mint (`#CDF5E8`) / Soft Lavender (`#E3E5FF`) for subtle highlights.

```yaml
colors:
  surface: "#10141C"
  on-surface: "#FFFFFF"
  surface-sidebar: "#151B26"
  on-surface-sidebar: "#F2F0EF"
  surface-card: "#1A222E"
  on-surface-card: "#FFFFFF"
  surface-elevated: "#232B3A"
  on-surface-elevated: "#F2F0EF"
  on-surface-muted: "#B9BAC0"
  outline: "#2D3546"
  outline-strong: "#44475B"
  primary: "#04B488"
  on-primary: "#06241B"
  primary-container: "#0E3B33"
  on-primary-container: "#CDF5E8"
  secondary: "#5367F5"
  on-secondary: "#FFFFFF"
  secondary-container: "#242B52"
  on-secondary-container: "#E3E5FF"
  success: "#00D09C"
  on-success: "#06241B"
  success-container: "#0D352C"
  on-success-container: "#CDF5E8"
  warning: "#F4B84A"
  on-warning: "#241803"
  warning-container: "#2B2214"
  on-warning-container: "#F4B84A"
  danger: "#F16C78"
  on-danger: "#28090B"
  danger-container: "#2F151D"
  on-danger-container: "#F16C78"
```

## Typography

BuildCore uses **Plus Jakarta Sans** across headings, metric values, navigation, and dense table rows for a clean, unified visual hierarchy where bold (`600`) is reserved for page titles, section headers, and primary KPI figures, while **JetBrains Mono** handles lead IDs, invoice numbers, GST codes, and financial tabular figures.

```yaml
typography:
  display-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 20px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
```

## Layout & Spacing

BuildCore is designed desktop-first at `1440px` width with a persistent `248px` collapsible left sidebar (`#15161A`), a `64px` top navigation bar, and a fluid main content canvas (`#101114`) with `24px` outer padding and `20px` grid gaps. All spacing follows a strict `4px` / `8px` grid.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
```

## Elevation & Depth

Hierarchy is established through **refined dark glassmorphism** layered over a subtle, optimistic ambient glow (`#6C8CFF` indigo and `#27C997` emerald radial washes on `#101114`). Cards and panels use elevated translucent surfaces (`surface-card/85`) with `backdrop-blur-xl`, crisp `1px` `outline-strong/80` borders, a subtle top-edge specular highlight (`inset 0 1px 0 rgba(255,255,255,0.09)`), and deep ambient drop shadows so every card pops cleanly off the dark canvas while keeping enterprise data effortless to scan.

## Shapes

Cards, panels, and modals use a consistent `12px` (`md`) corner radius. Interactive controls such as buttons, inputs, and table row hover highlights use `8px` (`DEFAULT`), while status pills and avatars use `full` (`9999px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated—interactive hover and focus states settle within `120ms`, while drawers and modals decelerate smoothly over `220ms`. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, operational, and concise. Use clear real estate and construction terminology (e.g., *Site Visit*, *BOQ*, *Quotation*, *Milestone*, *GST*, *Purchase Order*).
- **Capitalisation:** Title Case for navigation items, KPI titles, and primary button labels; Sentence case for activity descriptions, helper text, and empty states.
- **Numbers & Currency:** Use Indian Rupee formatting (`₹42.8L`, `₹1,84,500`, `₹2.4Cr`) with `tabular-nums` on all metrics, table amounts, and dates (`10 Dec 2026`).
- **Do's and Don'ts:**
  - **Do** pair semantic status colors with clear text labels in badges.
  - **Don't** use neon glow effects, multi-stop gradients, or decorative `border-l-4` stripes on cards.
  - **Don't** use `Lorem ipsum` or generic e-commerce copy anywhere in tables or cards.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
