---
paths:
  - '**/package.json'
  - 'pnpm-workspace.yaml'
  - '.github/dependabot.yml'
---

<!-- Synced from tyalau/.github (claude/rules). Edit it there, not in the repo that uses it. -->

# Dependencies

- Add a dependency only when needed, and prefer what the platform or an existing dependency already provides.
- Put it in the right place: `dependencies` for runtime, `devDependencies` for tooling, and `peerDependencies` for what a library expects the consumer to provide.
- Install with `pnpm` and commit the lockfile with `package.json`. Never edit the lockfile by hand.
- Packages that must move together (a framework and its ESLint config) are bumped in the same PR.
- Read the changelog before a major bump.
- Fix a vulnerability by upgrading the vulnerable package. Use `overrides` in `pnpm-workspace.yaml` only as a last resort, with a comment on when to remove it.
