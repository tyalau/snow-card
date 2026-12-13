---
paths:
  - '**/*.tsx'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# Accessibility

- Use native elements first. Use ARIA only when native semantics are not enough.
- Every control has an accessible name: a visible label, or `aria-label` for icon-only controls.
- Everything works by keyboard. Keep a visible focus indicator (`focus-visible`) and never remove an outline without a replacement.
- Do not rely on color alone to convey state.
- Announce updates that appear without a page change with `role="status"` or `aria-live`.
- Do not disable `jsx-a11y` rules to make code pass.
