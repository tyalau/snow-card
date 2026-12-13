---
name: changeset
description: Add a changeset for the current changes: check the root CLAUDE.md rule, pick package(s) and bump type, draft the entry, and write it to `.changeset/` after the user confirms. Use when the user asks to add a changeset, or before a PR that changes something users of a package or app can see.
---

<!-- Synced from tyalau/.github (claude/skills). Edit it there, not in the repo that uses it. -->

# Changeset

Decide if a changeset is needed, draft it, **show the draft and wait for confirmation**, then write the file.

## 1. Find what changed

Compare against the base: `git diff main...HEAD --name-only` (or `git diff main --name-only` for uncommitted work). Also read the diffs, since file paths alone don't show whether a dependency is runtime or dev, or whether a change is visible to users.

Map files to packages with the `name` and `private` fields of each `package.json` (a single-package repo has one). Existing files in `.changeset/` (except `README.md`) may already cover the change; don't duplicate them.

## 2. Is a changeset needed?

Use the rule in the root `CLAUDE.md` (Definition of Done). If none is needed, say so and stop. If it is borderline, ask the user.

If `.changeset/pre.json` exists the repo is in pre mode, so releases come out as prereleases (for example `-beta.N`).

## 3. Pick packages and bump type

Only list packages whose output changed. Dependents are bumped according to `updateInternalDependencies` in `.changeset/config.json`, so don't add them by hand. A private app has nothing to publish; its changeset produces a version bump and a `CHANGELOG.md` entry.

| Type    | Use for                                                                                                                                  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `major` | Breaking: removed or renamed props/exports/config, changed defaults that break consumers, raised `engines` minimum, narrowed peer range |
| `minor` | New feature or option, new component, new config rule/override, widened peer range                                                       |
| `patch` | Bug fix, small visual/token tweak                                                                                                        |

When unsure between two types, state both and recommend one.

## 4. Write the entry

Format of `.changeset/<kebab-case-name>.md`:

```md
---
'my-package': minor
---

Add `size` prop to `Badge`
```

Rules (CI `validate-changeset` fails otherwise):

- The **first non-empty line after the front matter must start with a letter (A-Z, a-z)**. No leading backtick, bullet, `#`, digit, or quote. Reword instead: write "Update `Foo` ..." not "`Foo` is updated ...".
- Use single-quoted package names in the front matter, matching existing files.
- Start with an action verb (Add, Fix, Update, Remove), present tense, no trailing period.
- Wrap code, props, files, and commands in backticks (after the first word).

**Small change**: one line.

```md
Fix `Button` focus ring color in dark mode
```

**Larger change**: a title line, blank line, then bullets.

```md
Add `Tooltip` component

- Support `side` and `align` props
- Add `delayDuration` with a default of 200ms
- Export `TooltipProvider` from the barrel
```

Several packages, same bump and message: list them all in one front matter. Different bump types or messages: use separate changeset files.

File name: three random-ish words, e.g. `quiet-owls-jump.md` (matches what `changeset add` generates). Ensure it doesn't already exist.

## 5. Confirm, then add

1. Show the user: packages, bump type, the reason for that type, and the full file contents.
2. **Do not write the file until the user confirms.** Apply edits they request and show it again if they change anything material.
3. After confirmation, create the file in `.changeset/`.
4. Check the first body line matches `^[A-Za-z]`, e.g. `awk '/^---$/{n++; next} n==2 && NF{print; exit}' .changeset/<file>.md`.
5. Don't commit unless asked. Suggested commit message: `chore(release): add changeset`.
