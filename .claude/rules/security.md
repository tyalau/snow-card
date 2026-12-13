---
paths:
  - '**/*.{ts,tsx}'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# Security

- Never pass unsanitized input to `dangerouslySetInnerHTML`, `innerHTML` or `eval`.
- Keep secrets out of client code and logs. Anything the bundler exposes ships to the browser (`NEXT_PUBLIC_` in Next.js, `VITE_` in Vite), so never put a private key in such a variable.
- Do not store auth tokens in `localStorage`. Prefer `httpOnly` cookies.
- Allow-list URLs that come from user input (block `javascript:`) before using them in `href` or redirects.
