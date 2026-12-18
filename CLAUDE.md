# Claude Code Instructions for snow-card

A scheduled job that scores Japanese ski resorts from Open-Meteo data, ranks them and publishes animated SVG snow report cards (`snow-1.svg` to `snow-N.svg`) plus `snow-report.json` to the orphan `snow-data` branch. The profile README (`tyalau/tyalau`) shows `snow-1.svg`; the personal site (`tyalau.github.io`) shows a carousel of the top N. It is a **private tool, not a published package**, with one runtime dependency (`zod`, which validates the Open-Meteo response and the `TOP_N` variable) and no runtime AI. Required Node and pnpm versions live in `engines` and `packageManager` in `package.json`; do not copy version numbers elsewhere.

Context is layered. This file holds what applies everywhere. Path-scoped rules in `.claude/rules/` load when you read a matching file.

**Read `docs/card-spec.md` before changing layers, thresholds or text.** It is the source of truth, and a change that alters how the card looks or reads must update it in the same PR.

## Shared setup lives in other repos

- **Lint, format and TypeScript config** come from `@tyalau/eslint-config` (the `base` entry), `@tyalau/prettier-config` and `@tyalau/typescript-config`, published from [engineering-hub](https://github.com/tyalau/engineering-hub). Do not copy their rules into this repo. If a rule is wrong, change the preset there. The only local ESLint additions are the ignores for generated output and `no-console: off` for `src/main.ts` and `src/gallery.ts`.
- **CI building blocks** (`triage`, `claude`, `dependabot-triage`, `sync-claude`, the `setup` action) come from [tyalau/.github](https://github.com/tyalau/.github) at `@main`. Edit them there, not here.
- **Claude rules and skills** in `.claude/rules/` and `.claude/skills/` are synced from `tyalau/.github` with `pnpm sync:claude`. Do not edit them here. Put repo-specific guidance in this file.

## Project structure

- `src/` holds the job: `resorts.ts`, `openmeteo.ts`, `weather.ts`, `score.ts`, `rank.ts`, `evaluate.ts`, `table.ts`, `scene-state.ts`, `captions.ts`, `layers/` (one module per layer), `render-svg.ts`, `font.ts`, `gallery-states.ts`, `gallery.ts`, `main.ts`, with tests next to the code as `*.test.ts`. `report.ts` does not exist yet; see the delivery order in the plan and the spec.
- `assets/` holds Varela Round (`varela-round.woff2`, Latin subset, with its OFL licence), which `font.ts` embeds in each SVG.
- TypeScript runs directly on Node (type stripping): use erasable syntax only (no `enum`, no parameter properties, no namespaces).
- `out/` is local output from `pnpm gallery` (`out/gallery/index.html`, one SVG per state). It is gitignored.

## Card rules

- The `snow-data` branch is **generated output**. Never hand-edit it; the `snow.yml` workflow force-pushes a single commit to it.
- No claims about snow quality or lift status. The "fresh snow" caption pool is a measured fact (24h snowfall of 15 cm or more); never write "Powder day", "open" or "closed". The one exception is the playful off-season pool ("Lifts are napping"), which describes the season, not a resort. The chairs move between 07:00 and 17:00 as a visual cue only.
- Captions come from the fixed library in `src/captions.ts` and the spec: at most 60 characters, no number that is not in the data. There is no AI call at runtime.
- The card is self-contained: no scripts, no external images or fonts, CSS animation only, at most about 100 KB, with its own `prefers-reduced-motion` rule.
- Data is modelled grid data from Open-Meteo, not resort measurements. Keep the attribution and the "Modelled data" footnote.

## Environment and secrets

- The card job needs **no secrets**: Open-Meteo needs no key, and `GITHUB_TOKEN` with `contents: write` is enough to push `snow-data`.
- The one optional setting is the `TOP_N` environment variable (a repository variable on GitHub), a whole number from 1 to 16 that overrides how many cards are published. A value that is not valid fails the run with a zod error. The default lives in `src/config.ts` and `zod` checks the value. For a local run, copy `.env.example` to `.env` (gitignored); `pnpm snow` loads it.
- `CLAUDE_CODE_OAUTH_TOKEN` is used only by the Claude workflows (review, `@claude`, Dependabot triage), never by the card job. Never print tokens in logs.

## Workflow

### Commands

`pnpm snow`, `gallery`, `lint`, `check-types`, `test`, `format`, `format:check`, `sync:claude`.

### Definition of Done

A change is done only when all of these hold:

1. `pnpm lint` passes with zero warnings.
2. `pnpm check-types` passes.
3. `pnpm test` passes (includes the SVG size budget and the gallery fixtures). Add or update a test for behavior you change.
4. `pnpm gallery` renders without errors, for any change to the renderer.
5. `docs/card-spec.md` is updated for any visible or text change.
6. No token or secret appears in the SVG, the manifest or logs.

Pre-commit hooks (Husky) run Prettier on staged files and validate commit messages. Do not bypass them with `--no-verify`.

### Dependencies

Dependabot opens PRs quarterly, with minor and patch updates grouped. When a `@tyalau/*` preset is bumped, read its release notes: new lint rules can fail `pnpm lint`.

### Commits and pull requests

- Commits follow Conventional Commits. The message explains the **why**, not just the what.
- Keep the subject to 72 characters or fewer. Add a body only when the why isn't obvious from the subject.
- PRs use the template (`Summary` and optional `Notes`). CI must pass before requesting review.
- Branch names start with `feat/`, `fix/`, `docs/`, `refactor/`, `chore/` or `ci/`; the shared labeler reads them.
