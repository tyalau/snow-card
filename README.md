# snow-card

An animated snow report card for Japanese ski resorts. A scheduled GitHub Actions job scores a handful of resorts from [Open-Meteo](https://open-meteo.com/) data, ranks them, and publishes the top cards as self-contained SVGs.

> Status: live. The card design is in [`docs/card-spec.md`](docs/card-spec.md). Fetching, scoring, ranking and drawing the cards work, and `pnpm snow` writes `snow-1.svg` to `snow-N.svg` and `snow-report.json` to `out/snow`. `pnpm gallery` renders every state for review. A scheduled workflow publishes them to GitHub Pages. GitHub delays or drops some scheduled runs, so the cards refresh every few hours, not on the dot every hour.

## How it works

1. Fetch current conditions for the candidate resorts from Open-Meteo (one batched call).
2. Score each resort for snowboarding (0-100) and rank them.
3. Render `snow-1.svg` to `snow-N.svg` and `snow-report.json`.
4. Deploy them to GitHub Pages, so the image URLs stay stable, nothing is committed to `main`, and no secret is needed.

```
https://tyalau.github.io/snow-card/snow-1.svg
```

## Data and limits

The numbers are modelled grid data, not resort measurements, and the card says so. It makes no claim about lift status or snow quality; check the resort's official page before you go. Weather data by [Open-Meteo](https://open-meteo.com/) (non-commercial use).

## Development

```sh
pnpm install
pnpm lint
pnpm check-types
pnpm test
pnpm snow
```

`pnpm snow` fetches live data and prints the ranking. Two optional settings: `TOP_N` is how many cards are ranked (a whole number from 1 to 16, default 5), and `SLIDE_SECONDS` is how long the rotating image shows each card (a whole number from 2 to 30, default 6). Anything else fails the run. Copy `.env.example` to `.env` for a local run, or set repository variables of the same names on GitHub.

See [`CLAUDE.md`](CLAUDE.md) for conventions.
