# snow-card

An animated snow report card for Japanese ski resorts. A scheduled GitHub Actions job scores a handful of resorts from [Open-Meteo](https://open-meteo.com/) data, ranks them, and publishes the top cards as self-contained SVGs.

> Status: early setup. The card design is in [`docs/card-spec.md`](docs/card-spec.md). Fetching, scoring, ranking and drawing the cards work; `pnpm gallery` renders them for review. Publishing them is not built yet.

## How it will work

1. Fetch current conditions for the candidate resorts from Open-Meteo (one batched call).
2. Score each resort for snowboarding (0-100) and rank them.
3. Render `snow-1.svg` to `snow-N.svg` and `snow-report.json`.
4. Force-push them to the orphan `snow-data` branch, so the image URLs stay stable and `main` stays clean.

```
https://raw.githubusercontent.com/tyalau/snow-card/snow-data/snow-1.svg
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

`pnpm snow` fetches live data and prints the ranking. To change how many cards are ranked, set `TOP_N` (a whole number from 1 to 16, default 5; anything else fails the run): copy `.env.example` to `.env` for a local run, or set a repository variable of the same name on GitHub.

See [`CLAUDE.md`](CLAUDE.md) for conventions.
