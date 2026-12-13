---
paths:
  - '**/*.{ts,tsx,js,jsx,mjs,css}'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# Comments

- Comment only what the code cannot say: non-obvious intent, a constraint, or a reason a reader would otherwise question. Most lines need no comment. Do not explain what the code obviously does, and do not address the reader or reviewer.
- Do not write defensive or denying comments: no "this is safe", "intentionally not X", "not a hack", "no side effects here". A comment that denies a problem makes readers suspect one. If something needs a reason, state the reason plainly.
- Do not narrate change history: no "changed from X", "fixed bug", "per review", "new implementation", "updated to use Y". That belongs in the commit message.
- Keep comments short: one line where possible, plain words, no multi-paragraph blocks. If it needs more, the code probably needs simplifying instead.
