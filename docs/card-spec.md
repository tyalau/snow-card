# Snow card spec (draft)

Source of truth for what the card shows, which states exist, the thresholds and the text. A change that alters how the card looks or reads must update this file in the same PR. All thresholds and wording are **first drafts, to be settled in the spec review** (delivery step 0b). Gallery fixtures and tests are generated from the lists below, so a state that is not here is not drawn.

Status: draft. Open items are marked **TODO(review)**.

## 1. Constraints

- One SVG, viewBox 640×280, self-contained: no scripts, no external images or fonts, CSS animation only, system font stack (with Japanese fallback), at most about 100 KB.
- Own `prefers-reduced-motion` rule that shows a static frame. Same look in light and dark mode (the card has its own sky).
- Accessibility: `role="img"`, a `<title>`, and an `aria-label` that reads the numbers and the score label aloud.
- Content rule: modelled data only. No claim about lift status or open/closed. No claim about snow quality beyond a hedged tag.

## 2. Input fields (per resort, per run)

| Field                      | Source                               | Shown as                    | Rounding                |
| -------------------------- | ------------------------------------ | --------------------------- | ----------------------- |
| `depthCm`                  | `snow_depth` (m, × 100)              | "N cm base"                 | whole cm                |
| `snow24Cm`                 | sum of the last 24 hourly `snowfall` | "+N cm new (24h)"           | whole cm, "0" under 0.5 |
| `tempC`                    | `temperature_2m`                     | "N °C"                      | whole degrees           |
| `windMs`                   | `wind_speed_10m` (km/h ÷ 3.6)        | "wind N m/s"                | whole m/s               |
| `weatherCode`, `cloudPct`  | `weather_code`, `cloud_cover`        | weather label               | none                    |
| `now`, `sunrise`, `sunset` | current time and `daily`             | footnote "HH:mm JST"        | minutes                 |
| `forecast24Cm`             | sum of the next 24 hourly `snowfall` | HUD arrow (later, optional) | whole cm                |

Resort config: `id`, `nameEn`, `nameJp`, `lat`, `lon`, `elevationM` (the point the model uses), `url`. The elevation choice changes the numbers a lot: a Hakuba test at 1,400 m returned 23 cm, while skimagazine listed Happo-one at 49 cm.

## 3. Derived states (all thresholds are first drafts)

| State        | Values and thresholds                                                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `timeOfDay`  | `dawn` sunrise −45 min to +60 min; `day` until sunset −90 min; `golden` sunset −90 min to +30 min; otherwise `night`                                                                                                                                                                        |
| `weather`    | Precipitation codes first: snow 71, 77, 85 → `light`; 73 → `snow`; 75, 86 → `heavy`; drizzle, rain, showers 51–67, 80–82 → `rain`; thunderstorm 95–99 → `heavy` if temp ≤ 1 °C else `rain`. Fog 45, 48 → `fog`. Otherwise by `cloudPct`: under 25 `clear`, under 65 `partly`, else `cloudy` |
| `depthTier`  | `none` under 5 cm; `thin` 5-29; `base` 30-79; `deep` 80-150; `buried` over 150                                                                                                                                                                                                              |
| `freshTier`  | `none` under 5 cm; `some` 5-14; `fresh` 15 and above                                                                                                                                                                                                                                        |
| `tempBand`   | `frost` at or below -10 °C; `cold` -9 to 1; `mild` above 1 (slush tint); `rain` overrides the tint                                                                                                                                                                                          |
| `windTier`   | `calm` under 5 m/s; `breezy` 5-9; `strong` 10-14; `high` 15 and above                                                                                                                                                                                                                       |
| `liftMoving` | true when resort local time is 07:00 or later and before 17:00, and the card is not off-season. Otherwise the chairs are stopped. A generic schedule (constants `LIFT_OPEN`, `LIFT_CLOSE`), not resort status, and not affected by wind                                                     |

## 4. Layers

Draw order and the state each layer reads: see section 9. **TODO(review):** add the exact visual for each state (colours, counts, animation durations), with one gallery fixture per row.

## 5. Score and text

- **Score 0-100:** depth (up to 40), new snow (up to 25), temperature (up to 15), visibility (up to 10), wind penalty (up to -15), rain penalty -10, scaled to 100. `off` when `depthTier` is `none`.
- **Badge label** from the score: `Great` 65 and above, `Good` 45-64, `Marginal` 28-44, `Skip it` below 28.
- **Chips (shown next to the badge):** `Fresh snow` when `snow24Cm` ≥ 15. `Dry snow likely` only when also `tempC` ≤ -5 and wind under 10 m/s. Never "Powder day".
- **Caption:** one line, at most 60 characters, picked from the fixed pool of 3 or 4 lines for the score label (`pool[dayNumber % pool.length]`, Japan time, see section 10), with overrides: rain → slush line; `high` wind → "High wind, lifts may hold."; off-season → the off-season pool. Captions never contain a number that isn't in the data, and never claim snow quality or lift status.
- **Footnote:** "Modelled data · Open-Meteo · HH:mm JST" (the data's time, in Japan time).
- **Names:** English name, Japanese name below it.
- **Rank pill:** a small "#N of M" tag near the resort name (for example "#2 of 5"), where M is the number of ranked resorts that run. It tells carousel viewers the order. The README shows `snow-1.svg`, so its card reads "#1 of M". Hidden when M is 1.

## 6. Special states

| State              | Trigger                                 | Card                                                                                                                                                                                                                                                                 |
| ------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Off-season         | every candidate resort under 5 cm       | Simple card: time-aware sky, bare ridge, resort name, caption from the off-season pool. No snow layers, score, gauge, rank pill or footnote numbers. Only `snow-1.svg` is published, and the manifest has one entry, so the carousel shows one card without controls |
| Fewer than N       | fewer than N resorts have at least 5 cm | Publish only the resorts that qualify. The carousel shows that many, and the rank pill says "#N of M" with the smaller M                                                                                                                                             |
| Stale              | Open-Meteo fails but the job runs       | Re-render the last good data, dimmed, with "Last updated Xh ago"                                                                                                                                                                                                     |
| First run, no data | no good report ever                     | Plain placeholder card: "Snow report loading"                                                                                                                                                                                                                        |

Note: a static SVG can't tell that the job stopped running altogether. The footnote time is how a viewer sees the age.

## 7. Where the preview card differs from this spec (to fix in the build)

- The preview shows "Fresh snow" as the badge label. The spec makes it a chip, with the badge showing Great/Good/Marginal/Skip it.
- The preview's sky is stepped between four colours. The spec allows interpolation between them over the day.
- The preview has no `forecast24Cm` arrow, no "Dry snow likely" chip, no rank pill, no stale or placeholder states, and one fixed off-season caption instead of a pool.

## 8. Published files and `snow-report.json`

All files sit at the root of the `snow-data` branch and are replaced on every run, so a file from an earlier run with more qualifying resorts never lingers.

| File                         | Content                                                                                                                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `snow-1.svg` to `snow-N.svg` | One card per ranked resort, in rank order. N is the number of qualifying resorts, at most `TOP_N`. `snow-1.svg` always exists (in the off-season it is the simple card). The README points at it, so its URL never changes                                                       |
| `snow-report.json`           | `generatedAt` (ISO time) and `cards`: an array in rank order, each with `rank`, `file`, `resortId`, `nameEn`, `depthCm`, `score`, `label`. The website builds the slides and alt text from it, and it holds the choice log. No secrets, and no data the SVG doesn't already show |

## 9. Layers (draw order, back to front)

| Layer (back to front)   | Driven by                                                       | States and what you see                                                                                                                                                                                                                                                             |
| ----------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sky**                 | Local time vs. sunrise/sunset (Open-Meteo `daily`, or `is_day`) | `night` (dark blue, stars, moon), `dawn` (pink/orange gradient), `day` (blue), `golden` (dusk, warm). Colour is interpolated, not stepped, so it drifts through the day.                                                                                                            |
| **Sun / moon / stars**  | Time + cloud cover                                              | Sun arc position by hour; moon and stars at night. Hidden or dimmed when cloud cover is above about 70%.                                                                                                                                                                            |
| **Clouds / fog**        | WMO `weather_code`, `cloud_cover`                               | `clear`, `partly`, `overcast` (grey layer), `fog` (white haze that hides the back ridges).                                                                                                                                                                                          |
| **Mountain ridge**      | Resort id (seeded)                                              | A different silhouette per resort, so each carousel slide (and a change of #1) is visibly a different place.                                                                                                                                                                        |
| **Snowpack**            | `snow_depth`                                                    | `none` under 5 cm (bare ground, off-season card), `thin` 5-30 (patchy, rocks showing), `base` 30-80, `deep` 80-150, `buried` over 150 (smooth drifts, trees half-covered). The snow line on the mountain rises with depth.                                                          |
| **Trees / lift line**   | Depth tier                                                      | Tree height visible above the snow shrinks as depth rises. The lift line is always drawn. Chairs move only from 07:00 to before 17:00 resort time, and are stopped outside those hours and in the off-season. At night the towers show small lights. Wind does not stop the chairs. |
| **Precipitation**       | `weather_code` + 24h `snowfall` + wind                          | `none`, `light` (sparse, slow), `snow` (medium), `heavy` (dense, large flakes, fast), `rain` (blue streaks plus a "wet snow" tint). Particle density scales with snowfall. Horizontal drift follows wind speed.                                                                     |
| **Fresh-snow effect**   | 24h new snow                                                    | Under 5 cm none; 5 cm and above, sparkles on the slope, more as the amount grows. A "Fresh snow" label at 15 cm and above.                                                                                                                                                          |
| **Temperature overlay** | `temperature_2m`                                                | At or below -10 °C a frost vignette; above +1 °C a slight slush tint; rain gets a darker tint.                                                                                                                                                                                      |
| **Wind**                | `wind_speed_10m`                                                | Calm, breezy (trees sway more), strong from 10 m/s (snow streaks sideways). A hedged "High wind, lifts may hold" note on the HUD at a threshold to be chosen.                                                                                                                       |
| **HUD**                 | Score + numbers                                                 | Resort name, depth in cm, 24h new snow, temperature, wind, weather label, score badge, depth gauge, caption, and a "modelled data" note with timestamp.                                                                                                                             |

### Special states

- **Off-season** (every candidate resort under 5 cm): a deliberately **simpler card**, with no precipitation, fresh-snow, wind or score layers. It is the time-aware sky, a calm bare ridge and a small HUD with the resort name. The caption is a funny line from the fixed pool. Default: **"Let's wait for the next snow season."** The code picks from a small pool by date so it doesn't repeat every day. Draft pool, to be finalised:
  - "Let's wait for the next snow season."
  - "Lifts are napping. See you in winter."
  - "No snow, no problem. Waxing the board."
  - "Out of office until the first flakes."
- **Data stale** (Open-Meteo failed but the job ran): the card re-renders the last good data, dimmed, with "Last updated Xh ago". See section 6.
- **Reduced motion:** the SVG carries its own `prefers-reduced-motion` rule that shows a static frame, so it works on both the README and the website.

A gallery fixture renders a matrix of these states (time × weather × depth, plus the special states) so every combination can be reviewed before any live data is connected.

## 10. Captions

- **Caption library** (`src/captions.ts`, mirrored in `docs/card-spec.md`): 3 or 4 lines for each score label (`Great`, `Good`, `Marginal`, `Skip it`), plus the override lines (rain, high wind) and the off-season pool. It starts from the preview card's `CAP` table, which you said is good enough. The library is written once, offline, in a normal Claude Code session.
- **Date-seeded pick:** the line is `pool[dayNumber % pool.length]`, where `dayNumber` is the day count in Japan time. It changes daily and never repeats two days running. It is stable within a day, so the hourly runs don't make the text flicker.
- **Rules for every line:** at most 60 characters, no number that isn't in the data, no claim about snow quality or lift status. A unit test checks the length and a banned-word list ("powder day", "open", "closed" and similar) over the whole library.
- **Style:** colours, flourishes and moods are not chosen at runtime. They follow from the layer states in the table in section 9, so there is no `mood`, `palette`, `flourish` or Japanese tagline. To add one later, add it to the spec as a derived state first.
- **Where Claude still helps:** writing and revising the library, and the per-PR Claude review, which checks captions against the spec (see Inherited AI and CI setup).

## 11. Resort ranking

`resorts.ts` holds about 8 candidates, for example Hakuba Happo-one, Niseko Grand Hirafu, Nozawa Onsen, Myoko Akakura, Appi, Kiroro, Zao and Rusutsu. Each run scores all of them from one batched API call, then in `rank.ts`:

- **Qualify:** only resorts with at least 5 cm of snow are ranked, so a bare resort never appears as a "Skip it" card.
- **Sort:** by score, highest first. Ties go to the deeper base, then to the fixed order in `resorts.ts`, so the order is deterministic.
- **Keep the top `TOP_N`:** default 5, adjustable up to 8 (the size of the pool). One constant in `resorts.ts`.
- **Off-season:** if no resort qualifies, the single simple off-season card is published (see Special states).

**Choosing the candidates (settled in the spec review, step 0b, not before).** Criteria: spread across regions so the ranking isn't one weather system, listed on skimagazine.jp so the numbers can be cross-checked, resorts you'd actually ride, and one mid-mountain elevation per resort so depths are comparable. Draft list of 8: Niseko Grand Hirafu, Rusutsu and Kiroro (Hokkaido); Hakuba Happo-one and Nozawa Onsen (Nagano); Myoko Akakura (Niigata); Appi (Iwate); Zao Onsen (Yamagata). The coordinates and elevations are not verified yet. Step 1 checks each resort's numbers against skimagazine, and any resort whose model depth is far off gets a different elevation or is dropped.

The ranking is recomputed every hour, so #1 can change during the day if two resorts' scores cross. That is what "best right now" means. If it flips too often, an optional later fix is to lock #1 for a few hours.
The ranking is logged in `snow-report.json`.

## 12. HUD and icon layout (new, to review)

The preview card (640x280) uses two translucent pills at the top: a stat pill on the left and a score pill on the right.

**Icon rules**

- Line icons only: white stroke about 1.2 px, round caps, transparent fill. No emoji, no coloured fills, no external fonts or images.
- Size about 16 px, drawn as inline SVG shapes so the card stays self-contained.
- One icon per stat row, in a fixed left column, with text starting at a fixed x so the rows align.

| Row            | Icon                                                                                                         | Notes                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| Depth          | Outlined ruler; the level inside is a faint translucent white fill that follows depth (0-200 cm)             | Next to the big depth number                   |
| New snow (24h) | Six-arm snowflake outline                                                                                    |                                                |
| Temperature    | Outlined thermometer; the mercury line height follows temperature (-20 to +20 C)                             | No blue/orange tint                            |
| Wind           | Three swoosh lines                                                                                           |                                                |
| Weather        | Outline sun, moon, cloud, fog lines, rain strokes or snow dots, by `weather` and day/night                   |                                                |
| Score          | Outlined smiley, about 22 px: Fresh snow and Great open grin, Good small smile, Marginal flat, Skip it frown | A small plus sparkle is added for `Fresh snow` |

**TODO(review):** wording and display nits from the preview; whether to bring back colour cues (thermometer, sun); exact positions and spacing; the depth gauge on the right edge.
