# 03. User Interface Specifications (`UI_Spec.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1  
**Reference:** [EMI_UI_UX_Design_Specification.md](../EMI_UI_UX_Design_Specification.md)

---

## 1. Design System Tokens

| Token | Value | Usage |
|---|---|---|
| Primary Navy | `#10243A` | Sidebar, primary headings, strong emphasis |
| Action Blue | `#2563EB` | Primary buttons, active links, focus rings |
| Accent Teal | `#0F9F91` | Secondary highlights, positive accents |
| Page Background | `#F3F6FA` | Main app canvas |
| Surface | `#FFFFFF` | Cards, tables, modals, top bar |
| Main Text | `#172B42` | Primary body copy and table values |
| Secondary Text | `#718096` | Labels, metadata, helper text |
| Border | `#E5EBF2` | Card dividers, table borders, inputs |
| Success | `#16845B` | `Verified` status badge & positive indicators |
| Warning | `#C88718` | `Pending` status badge & caution alerts |
| Danger | `#D94B55` | `Overdue` status badge & error states |
| Currency Symbol | `৳` (BDT) | All monetary values |

### Typography & Shape
- **Font Family:** Inter-style system sans-serif (`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Corner Radius:** `8px` (inputs, buttons, badges) to `12px` (cards, modals).
- **Elevation:** Restrained shadows and `1px solid #E5EBF2` borders. Avoid excessive gradients, decorative animations, or oversized charts.

---

## 2. Status Treatment

Never rely on colour alone; always pair colour with a clear text label:

| Status | Colour | Meaning |
|---|---|---|
| `Verified` | Green (`#16845B`) | Payment passed verification (or auto-verified by Admin) |
| `Pending` | Amber (`#C88718`) | Field officer submission awaiting Admin verification |
| `Overdue` | Red (`#D94B55`) | Due date passed with balance outstanding |
| `Due` | Blue (`#2563EB`) | Payment is due or needs attention |

---

## 3. Component States
- **Buttons:** Default, Hover, Active, Disabled (with loading spinner during async submit), Focus-visible (`2px` `#2563EB` outline).
- **Inputs & Selects:** Default, Focus, Error (red border + inline message), Disabled/Read-only.
- **Tables:** Sticky header, row hover highlight, horizontally scrollable on mobile (`overflow-x: auto`) so financial columns are never hidden.
- **Modals:** Confirmation dialog required before submitting any financial transaction.

---

## 4. Responsive Breakpoints & Accessibility
- **Desktop (`>= 1024px`):** Fixed left sidebar, sticky top bar, 4-column KPI grid, 2-column content area (Recent Collections + Operational Panels).
- **Tablet (`768px – 1023px`):** Collapsible sidebar, 2-column KPI grid, stacked content panels.
- **Mobile (`< 768px`):** Compact mobile navigation (drawer/bottom nav), 1-column stacked panels, horizontally scrollable tables, minimum `44x44px` touch targets.
- **Accessibility:** Visible keyboard focus, `aria-label` on icon-only controls, WCAG AA text/background contrast, clear loading/empty/error/success feedback.
