---
paths:
  - '**/*.stories.tsx'
  - '**/*.{test,spec}.{ts,tsx}'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# Testing

- Test what a user sees and does, not implementation details such as internal state or class names.
- Query the way a user finds things: by role, label or text. Use `data-testid` only as a last resort.
- Do not wait with fixed sleeps. Await the UI.
- A bug fix comes with a test that fails without it.
