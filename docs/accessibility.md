# Loupe Accessibility Standards & Dogfooding Certification

Loupe is built with strict adherence to **WCAG 2.2 Level AA** accessibility standards. To ensure ongoing compliance, Loupe continuously dogfoods itself by running `axe-core` directly against its own live interface DOM.

## Dogfooding: Self-Auditing Architecture

Loupe features a live self-audit engine (`runDogfoodAxeScan` in `src/core/a11y/dogfood.ts`). Clicking the **Dogfood Loupe** button in the studio header executes `axe-core` across Loupe's own active DOM tree, checking rules for:
- Color contrast ratios (`>= 4.5:1` for normal text, `>= 3:1` for large text and UI components).
- Required form labels and ARIA attributes (`aria-label`, `aria-describedby`, `role="dialog"`).
- Keyboard accessibility and focus visible rings.
- Landmark hierarchy (`header`, `main`, `footer`).

### Certification Status

When dogfooding evaluates cleanly, Loupe renders an accessible certification banner:
> **Loupe Self-Audit Passed: Certified WCAG 2.2 Level AA**  
> *Loupe dogfooded its own interface DOM with axe-core. Zero automated accessibility violations found.*

---

## Keyboard-First Navigation & Shortcuts

Loupe is fully operable without a mouse:

| Shortcut | Description |
| :--- | :--- |
| `Cmd/Ctrl + K` | Open Command Palette for quick access to any action |
| `?` | Toggle keyboard shortcuts overlay |
| `Esc` | Dismiss modals, overlays, and drawers |
| `Tab` / `Shift + Tab` | Navigate interactive controls with high-contrast focus rings |
| `Enter` / `Space` | Activate focused button or toggle |
| `Left / Right Arrows` | Move the interactive Split Wipe visual diff divider |

---

## Design System Tokens & Motion

- **High-Contrast Focus**: Universal visible focus indicator `*:focus-visible` with 2px offset and solid brand ring.
- **Color Independence**: Every severity badge, status card, and quality gate indicator pairs colored backgrounds with text labels and distinct icons (e.g. CheckCircle vs XCircle).
- **Reduced Motion**: Honored via `@media (prefers-reduced-motion: reduce)`. All animations and transitions fall back to instantaneous state updates.
