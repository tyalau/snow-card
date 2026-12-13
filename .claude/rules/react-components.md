---
paths:
  - '**/*.tsx'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# React Components

- No need to import React (React 17+ JSX transform).
- Type props with `React.ComponentProps<'div'>`, not `React.HTMLAttributes<HTMLDivElement>`. It covers `ref`, which is a normal prop on React 19. Forward the rest of the props to the element you render.
- Props go down, events go up. Name callback props `onX` and handlers `handleX`.
- Compute derived values during render. Do not mirror props into `useState` and sync them with `useEffect`, and do not use `useEffect` for what an event handler can do.
- Prefer composition (`children`, slots) over boolean-prop sprawl. When booleans change the look, use a variant prop.
