---
paths:
  - '**/*.{ts,tsx}'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# TypeScript

- Avoid `as` casts and `!` assertions. Fix the type or narrow it. Cast only at a boundary (DOM, parsed JSON) and say why.
- Validate external input (API responses, `JSON.parse`, form data) at the boundary. A type annotation does not check anything at runtime.
- Use `type` for props and unions, not `interface`.
- Model states that go together as a discriminated union, not several optional props that must be set as a group.
- Derive types from values (`as const`, `typeof`, `keyof typeof`) so a union has one definition. Import an existing type instead of re-declaring it.
