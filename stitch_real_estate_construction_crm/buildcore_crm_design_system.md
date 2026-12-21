---
name: "BuildCore CRM - Design System"
description: "Modern light-mode enterprise SaaS design system for BuildCore, an integrated real estate and construction CRM & ERP platform."
---

## Overview

BuildCore is an integrated CRM and ERP workspace built for real estate developers and construction agencies to manage leads, deals, quotations, active construction sites, procurement, and financial accounting in one unified system. The interface pairs a warm off-white (`#F2F0EF`) canvas and pure white (`#FFFFFF`) content cards with a slate charcoal (`#44475B`) navigation sidebar and primary typography, mint green (`#04B488`) primary CTAs, vibrant mint (`#00D09C`) active/success highlights, and royal blue (`#5367F5`) links and chart accents.

- **Style:** Corporate / Modern light enterprise SaaS with Slate Charcoal sidebar and subtle glassmorphism.
- **Audience:** Real estate sales executives, project managers, site engineers, procurement officers, and finance controllers working on 1440px desktop displays.

## Colors

The palette uses `#F2F0EF` for the primary application background, `#FFFFFF` for cards, modals, and forms, `#44475B` for sidebar backgrounds, headings, and primary text, `#04B488` for primary buttons and CTAs, `#00D09C` for active states and success indicators, `#5367F5` for links, secondary actions, and charts, `#CDF5E8` and `#E3E5FF` for subtle card/badge containers, and `#B9BAC0` for borders and dividers.

```yaml
colors:
  surface: "#F2F0EF"
  on-surface: "#44475B"
  surface-sidebar: "#44475B"
  on-surface-sidebar: "#FFFFFF"
  surface-card: "#FFFFFF"
  on-surface-card: "#44475B"
  surface-elevated: "#F8F7F6"
  on-surface-elevated: "#44475B"
  on-surface-muted: "#5E6278"
  outline: "#E2E1E4"
  outline-strong: "#B9BAC0"
  primary: "#04B488"
  on-primary: "#1F2421"
  primary-container: "#E3E5FF"
  on-primary-container: "#3242C4"
  success: "#00D09C"
  on-success: "#1F2421"
  success-container: "#CDF5E8"
  on-success-container: "#037A5C"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  warning-container: "#FEF3C7"
  on-warning-container: "#92400E"
  danger: "#DC2626"
  on-danger: "#FFFFFF"
  danger-container: "#FEE2E2"
  on-danger-container: "#991B1B"
```

## Typography

BuildCore uses **Hanken Grotesk** for crisp neo-grotesque headings and metric values, **Plus Jakarta Sans** for high-legibility operational body copy and dense table rows, and **JetBrains Mono** for lead IDs, invoice numbers, GST codes, and financial tabular figures.

```yaml
typography:
  display-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Hanken Grotesk"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Hanken Grotesk"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Hanken Grotesk"
    fontSize: 15px
    fontWeight: 600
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
    fontWeight: 600
    lineHeight: 18px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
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
