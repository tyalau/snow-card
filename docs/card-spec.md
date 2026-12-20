# Snow card spec

Source of truth for what the card shows, which states exist, the thresholds and the text. A change that alters how the card looks or reads must update this file in the same PR. Thresholds and wording were settled in the spec review (delivery step 0b) and are tuned afterwards against real data (step 1). Gallery fixtures and tests are generated from the lists below, so a state that is not here is not drawn.

Status: reviewed. No open items.

## 1. Constraints

- One SVG, viewBox 640×280, self-contained: no scripts, no external images or font files, CSS animation only, at most about 100 KB including the font. The rotating README image (section 6) holds all the cards and the font once, at most about 250 KB.
- Font: Varela Round (SIL Open Font License), a rounded face with one weight (400), so bold text is the browser's synthetic bold. The Latin subset is embedded in each SVG as a base64 `@font-face` (the file is about 23 KB, about 31 KB as base64). Font stack: `'Varela Round', 'Hiragino Maru Gothic ProN', 'Hiragino Sans', 'Noto Sans JP', system-ui, sans-serif`. Varela Round has no Japanese glyphs, so the Japanese resort names use the fallback fonts of the viewer's device.
- Own `prefers-reduced-motion` rule that shows a static frame. Same look in light and dark mode (the card has its own sky).
- Accessibility: `role="img"`, a `<title>`, and an `aria-label` that reads the numbers and the score label aloud.
- Content rule: modelled data only. No claim about lift status or open/closed, except the playful off-season lines (for example "Lifts are napping. See you in winter."), which describe the season, not a resort. No claim about snow quality.

## 2. Input fields (per resort, per run)

| Field                      | Source                               | Shown as                    | Rounding                |
| -------------------------- | ------------------------------------ | --------------------------- | ----------------------- |
| `depthCm`                  | `snow_depth` (m, × 100)              | "N cm base"                 | whole cm                |
| `snow24Cm`                 | sum of the last 24 hourly `snowfall` | "+N cm (24h)"               | whole cm, "0" under 0.5 |
| `tempC`                    | `temperature_2m`                     | "N °C"                      | whole degrees           |
| `windMs`                   | `wind_speed_10m` (asked for in m/s)  | "wind N m/s"                | whole m/s               |
| `weatherCode`, `cloudPct`  | `weather_code`, `cloud_cover`        | weather label               | none                    |
| `now`, `sunrise`, `sunset` | current time and `daily`             | footnote "HH:mm JST"        | minutes                 |
| `forecast24Cm`             | sum of the next 24 hourly `snowfall` | HUD arrow (later, optional) | whole cm                |

Resort config: `id`, `nameEn`, `nameJp`, `prefecture` (English, for example "Nagano"), `lat`, `lon`, `elevationM` (the point the model uses). The elevation choice changes the numbers a lot: a Hakuba test at 1,400 m returned 23 cm, while skimagazine listed Happo-one at 49 cm.

## 3. Derived states

| State        | Values and thresholds                                                                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `timeOfDay`  | `dawn` sunrise −45 min to +60 min; `day` until sunset −90 min; `golden` sunset −90 min to +30 min; otherwise `night`                                                                                                                    |
| `weather`    | `clear`, `partly`, `cloudy`, `fog`, `rain`, `light`, `snow`, `heavy` or `storm`. Taken from the raw `weatherCode` first, then `cloudPct` and `tempC`. See the two tables below                                                          |
| `depthTier`  | `none` under 5 cm; `thin` 5-29; `base` 30-79; `deep` 80-150; `buried` over 150                                                                                                                                                          |
| `freshTier`  | `none` under 5 cm; `some` 5-14; `fresh` 15 and above                                                                                                                                                                                    |
| `tempBand`   | `frost` at or below -10 °C; `cold` -9 to 1; `mild` above 1 (slush tint); a precipitation layer of `rain` overrides the tint                                                                                                             |
| `windTier`   | `calm` under 5 m/s; `breezy` 5-9; `strong` 10-14; `high` 15 and above                                                                                                                                                                   |
| `liftMoving` | true when resort local time is 07:00 or later and before 17:00, and the card is not off-season. Otherwise the chairs are stopped. A generic schedule (constants `LIFT_OPEN`, `LIFT_CLOSE`), not resort status, and not affected by wind |

### Weather: from the code to what the card shows

**Step 1, `weatherCode` to the `weather` state.** `weatherCode` is the WMO number Open-Meteo returns. A code not listed here uses the `cloudPct` rule.

| `weatherCode` | Meaning (WMO)                                | `weather`                                                              |
| ------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| 0, 1, 2, 3    | Clear, mainly clear, partly cloudy, overcast | By `cloudPct`: under 25 `clear`, under 65 `partly`, otherwise `cloudy` |
| 45, 48        | Fog, rime fog                                | `fog`                                                                  |
| 51, 53, 55    | Drizzle, light to dense                      | `rain`                                                                 |
| 56, 57        | Freezing drizzle                             | `rain`                                                                 |
| 61, 63, 65    | Rain, slight to heavy                        | `rain`                                                                 |
| 66, 67        | Freezing rain                                | `rain`                                                                 |
| 71            | Slight snow fall                             | `light`                                                                |
| 73            | Moderate snow fall                           | `snow`                                                                 |
| 75            | Heavy snow fall                              | `heavy`                                                                |
| 77            | Snow grains                                  | `light`                                                                |
| 80, 81, 82    | Rain showers                                 | `rain`                                                                 |
| 85            | Slight snow showers                          | `light`                                                                |
| 86            | Heavy snow showers                           | `heavy`                                                                |
| 95, 96, 99    | Thunderstorm (96 and 99 with hail)           | `storm`                                                                |

**Step 2, the `weather` state to what is drawn.** The label and icon go in the stat box. The last two columns are the states of the two layers in section 7.

| `weather` | Label in the HUD | Icon (day / night)             | Clouds / fog layer | Precipitation layer |
| --------- | ---------------- | ------------------------------ | ------------------ | ------------------- |
| `clear`   | Clear            | sun / moon                     | `clear`            | none                |
| `partly`  | Partly cloudy    | sun and cloud / moon and cloud | `partly`           | none                |
| `cloudy`  | Cloudy           | cloud                          | `cloudy`           | none                |
| `fog`     | Fog              | fog lines                      | `fog`              | none                |
| `rain`    | Rain             | cloud with rain strokes        | `cloudy`           | `rain`              |
| `light`   | Light snow       | cloud with a few dots          | `cloudy`           | `light`             |
| `snow`    | Snow             | cloud with dots                | `cloudy`           | `snow`              |
| `heavy`   | Heavy snow       | cloud with many dots           | `cloudy`           | `heavy`             |
| `storm`   | Thunderstorm     | cloud with a small bolt        | `cloudy`           | `heavy` or `rain`   |

**Thunderstorm.** The code only says there is a storm, not what falls or how much, so the label says "Thunderstorm" at any temperature. Only the drawing follows the temperature: the precipitation layer is `heavy` when `tempC` is 1 or below and `rain` above 1. Everything that is about rain (the rain penalty in the score, the darker tint, the rain caption pool) follows the precipitation layer being `rain`, not the `weather` state, so a storm at 2 °C is treated as rain and a storm at 1 °C is not.

## 4. Score and text

- **Score 0-100:** depth (up to 40), new snow (up to 25), temperature (up to 15), visibility (up to 10), wind penalty (up to -15), rain penalty -10 (when the precipitation layer is `rain`), scaled to 100. `off` when `depthTier` is `none`.
  - Depth: `40 × min(1, √(depthCm / 120))`, so the points stop growing at 120 cm.
  - New snow: `25 × min(1, snow24Cm / 25)`.
  - Temperature: 8 at -15 °C or below, 15 from -14 to -3, 10 from -2 to 0, 4 from 1 to 2, otherwise 0.
  - Visibility from the `weather` state: `clear` 10, `partly` 9, `cloudy` 6, `light` 7, `snow` 5, `fog` 2, `heavy` 1, `rain` 0, `storm` 0.
  - Wind penalty: `15 × clamp((windMs − 8) / 12, 0, 1)`, so nothing up to 8 m/s and the full 15 from 20 m/s.
  - The best possible raw total is 90, so the score is `round(raw / 90 × 100)`, limited to 0-100. All inputs are the whole numbers the card shows.
- **Badge label** from the score: `Great` 65 and above, `Good` 45-64, `Marginal` 28-44, `Skip it` below 28.
- **No snow-quality words:** no caption says "dry", "deep" or "perfect". Never "Powder day".
- **Caption:** one line, at most 60 characters, picked from the fixed pool of 3 or 4 lines for the score label (a random pick, see section 8), with overrides for the off-season card, rain, `high` wind and fresh snow (the order and every line are in section 8). Captions never contain a number that isn't in the data, and never claim snow quality or lift status. Style: no pill and no background, dark text at about 85% opacity, semibold, 15 px, baseline at y 243, on the snow at the bottom left, the same family as the footnote. On the off-season card the caption uses the same white-with-outline style as the footnote.
- **Footnote:** "Modelled data · Open-Meteo · HH:mm JST", for example "Modelled data · Open-Meteo · 12:00 JST" (the data's time, in Japan time). Style: no pill and no background, dark text at reduced opacity (about 60%). On the off-season card, where the text sits on bare ground, use white text at about 90% opacity with a faint dark outline (about 40% opacity, 2.6 px, painted behind the text) instead.
- **Names:** English name, Japanese name below it, and the prefecture in English (for example "Hokkaido" or "Nagano") on the same row as the English name, right-aligned in the stat box, in the same pale blue-grey as the Japanese name at 11 px. It is fixed text from the resort config, not data. The prefecture is shown on its own, so the Yuzawa resorts read "Niigata". The candidate list with each prefecture is in section 9.

## 5. Special states

| State              | Trigger                                 | Card                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Off-season         | every candidate resort under 5 cm       | Simple card, described under "Special states" in section 7: time-aware sky, bare ridge, a stat box with the resort name, prefecture, depth, temperature and wind speed, and a random caption from the off-season pool. No snow layers, score box, or depth gauge. Only `snow-1.svg` is published, and the manifest has one entry, so the carousel shows one card without controls |
| Fewer than N       | fewer than N resorts have at least 5 cm | Publish only the resorts that qualify. The carousel shows that many                                                                                                                                                                                                                                                                                                               |
| Stale              | Open-Meteo fails but the job runs       | The job pushes nothing and exits green with a warning, so the last published files stay and the footnote time shows their age. The renderer can draw a dimmed card with "Last updated Xh ago" from last good data, but the job does not use it yet                                                                                                                                |
| First run, no data | no good report ever                     | Plain placeholder card: "Snow report loading"                                                                                                                                                                                                                                                                                                                                     |

Note: a static SVG can't tell that the job stopped running altogether. The footnote time is how a viewer sees the age.

## 6. Published files and `snow-report.json`

All files sit at the root of the GitHub Pages site (`https://tyalau.github.io/snow-card/`) and are replaced on every deploy, so a file from an earlier run with more qualifying resorts never lingers.

| File                         | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `snow-1.svg` to `snow-N.svg` | One card per ranked resort, in rank order. N is the number of qualifying resorts, at most `TOP_N`. `snow-1.svg` always exists (in the off-season it is the simple card). The website carousel uses these files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `snow-rotating.svg`          | All the ranked cards in one SVG for the profile README, which points at it, so its URL never changes. Each card is shown for 6 seconds (the `SLIDE_SECONDS` environment variable, a whole number from 2 to 30, sets this) and fades into the next over 0.6 seconds, with one small dot per card at the bottom edge (the dot of the card on show is lit, the others dim), in a loop, and the animation restarts from the first card on every load. Each card sits in its own group with its own id prefix and the font is embedded once. Its `aria-label` reads every card's own label in rank order. Under reduced motion it shows the first card only. With one card (including the off-season card) it is that card, with no rotation. At most about 250 KB |
| `snow-report.json`           | `generatedAt` (ISO time), `rotating` (the file name of the rotating SVG) and `cards`: an array in rank order, each with `rank`, `file`, `resortId`, `nameEn`, `depthCm`, `score`, `label`. The website builds the slides and alt text from it, and it holds the choice log. No secrets, and no data the SVG doesn't already show                                                                                                                                                                                                                                                                                                                                                                                                                              |

## 7. Layers (draw order, back to front)

Each layer reads one or two states from section 3 and uses only their names, never their thresholds, so every threshold lives in one place. The exact colours, counts and animation durations are set in the renderer and shown by one gallery fixture per row.

| Layer (back to front)   | Driven by                           | States and what you see                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Sky**                 | `timeOfDay`                         | `night` (dark blue, stars, moon), `dawn` (pink/orange gradient), `day` (blue), `golden` (dusk, warm). Colour is interpolated, not stepped, so it drifts through the day.                                                                                                                                                                                                                         |
| **Sun / moon / stars**  | `timeOfDay` + `weather`             | The sun follows a short arc from sunrise to sunset in the gap between the stat pill and the score pill (left to right, highest at midday), and sits on the back ridge's crest when it is low, so it is visible at dawn and golden hour. The moon and stars show at night. Full when `weather` is `clear`, dimmed when `partly`, hidden when `cloudy`, `fog`, `storm` or any precipitation state. |
| **Clouds / fog**        | `weather`                           | `clear`, `partly`, `cloudy` (grey layer, also under every precipitation state) and `fog` (white haze that hides the back ridges).                                                                                                                                                                                                                                                                |
| **Mountain ridge**      | Resort id (seeded)                  | A different silhouette per resort, so each carousel slide (and a change of #1) is visibly a different place. The snow on the nearer of the two ridges is shaded toward the rock colour so it reads darker than the snow in front of it: 40% at golden hour, 20% by day, none at dawn and night.                                                                                                  |
| **Snowpack**            | `depthTier`                         | `none` (bare ground, off-season card), `thin` (patchy, rocks showing), `base`, `deep`, `buried` (smooth drifts, trees half-covered). The snow line on the mountain rises with depth.                                                                                                                                                                                                             |
| **Trees / lift line**   | `depthTier` + `liftMoving`          | Tree height visible above the snow shrinks as depth rises. The lift line is always drawn. Chairs move when `liftMoving` is true and are stopped otherwise, including in the off-season. At night the towers show small lights. Wind does not stop the chairs.                                                                                                                                    |
| **Precipitation**       | `weather` + `snow24Cm` + `windTier` | `none`, `light` (sparse, slow), `snow` (medium), `heavy` (dense, large flakes, fast), `rain` (blue streaks plus a "wet snow" tint). A `storm` draws `heavy` at 1 °C or below and `rain` above. Particle density scales with `snow24Cm`. Horizontal drift follows wind speed.                                                                                                                     |
| **Fresh-snow effect**   | `freshTier`                         | `none` nothing; `some` and `fresh` sparkles on the slope, more as `snow24Cm` grows.                                                                                                                                                                                                                                                                                                              |
| **Temperature overlay** | `tempBand`                          | `frost` a frost vignette; `mild` a slight slush tint; `rain` a darker tint; `cold` nothing.                                                                                                                                                                                                                                                                                                      |
| **Wind**                | `windTier`                          | `calm`; `breezy` (trees sway more); `strong` (snow streaks sideways); `high` as `strong`, and the caption becomes "High wind today. Hold onto your hat." (section 4).                                                                                                                                                                                                                            |
| **HUD**                 | Score + numbers                     | Resort name, prefecture, depth in cm, 24h new snow, temperature, wind, weather label, score badge, depth gauge, caption, and a "modelled data" note with timestamp.                                                                                                                                                                                                                              |

### Special states

- **Off-season** (every candidate resort under 5 cm): a deliberately **simpler card** for one resort picked at random from the whole list in section 9, whatever its score or rank (no resort qualifies, so there is no ranking to use). The pick is random on every run, so it can change from one run to the next. The card shows that resort's own numbers (its real depth, temperature and wind speed). It has the time-aware sky, a calm bare ridge and the stat box with the resort name, prefecture, the real depth (0 to 4 cm), temperature and wind speed, each with its icon. The 24h snow and weather rows are left out, and so are the precipitation, fresh-snow and wind layers, the score box and the depth gauge. The caption is one of the four off-season lines in section 8, picked at random, and it is shown in white with a faint outline because it sits on bare ground.
- **Data stale** (Open-Meteo failed but the job ran): the card re-renders the last good data, dimmed, with "Last updated Xh ago". See section 5.
- **Reduced motion:** the SVG carries its own `prefers-reduced-motion` rule that shows a static frame, so it works on both the README and the website.

`pnpm gallery` renders a matrix of these states to `out/gallery/` (every time of day with every weather state, then one row per depth tier, fresh tier, temperature band, wind tier, score label and special state; the list is `src/gallery-states.ts`), so every combination can be reviewed before any live data is connected. The gallery caption is the longest line of the card's pool, which shows the widest text a card can carry.

## 8. Captions

- **Caption library** (`src/captions.ts`, mirrored in `docs/card-spec.md`): 3 or 4 lines for each score label (`Great`, `Good`, `Marginal`, `Skip it`), plus the override lines (rain, high wind) and the off-season pool. It starts from the preview card's `CAP` table. The library is written once, offline, in a normal Claude Code session.
- **Random pick:** the caption is decoration, so every pool is picked at random on each run, with no seed. It can change from one run to the next and can repeat.
- **Rules for every line:** at most 60 characters, no number that isn't in the data, no claim about snow quality or lift status (the off-season pool is the one exception, see section 1). A unit test checks the length and a banned-word list ("powder day", "open", "closed" and similar) over the whole library. The same test reads the lists below and checks they match `src/captions.ts`, so the spec and the code cannot drift.
- **Style:** colours, flourishes and moods are not chosen at runtime. They follow from the layer states in the table in section 7, so there is no `mood`, `palette`, `flourish` or Japanese tagline. To add one later, add it to the spec as a derived state first.
- **Where Claude still helps:** writing and revising the library, and the per-PR Claude review, which checks captions against the spec.

### Which pool a card uses

The first rule that applies wins:

1. **Off-season card:** the off-season pool.
2. **The precipitation layer is `rain`** (`weather` is `rain`, or `storm` above 1 °C): the rain pool.
3. **`windTier` is `high`:** the high wind pool.
4. **`freshTier` is `fresh`** (`snow24Cm` at or above 15): the fresh snow pool.
5. **Otherwise:** the pool for the score label (`Great`, `Good`, `Marginal` or `Skip it`).

### Great (score 65 and above)

Random pick, see above.

- "The numbers look great. Wax up and go."
- "Strong score today. Set the early alarm."
- "Board bag by the door. The score says go."

### Good (45 to 64)

Random pick.

- "Solid enough. Worth the early train."
- "A decent day on paper. Pack a snack."
- "Respectable numbers. Respectable turns."

### Marginal (28 to 44)

Random pick.

- "Could go either way. Check the resort page."
- "A coin flip today. Pack a spare mood."
- "Borderline. Maybe a short session."

### Skip it (below 28)

Random pick.

- "Not today. Stay in and wax."
- "The numbers say no. Couch day."
- "Save your legs. Try again tomorrow."

### Rain

Random pick.

- "Rain today. Waterproofs on."
- "Rain in the data. Pack a dry layer."
- "Soggy one. Bring spare gloves."

### High wind

Random pick. The first line is the one in the preview.

- "High wind today. Hold onto your hat."
- "Wind is up. Check the resort page first."

### Fresh snow

Random pick.

- "Fresh snow in the last day. First chair energy."
- "New snow just landed. Go be first."
- "Fresh snow on the ground. Go early."

### Off-season

Picked at random (see above).

- "Let's wait for the next snow season."
- "Lifts are napping. See you in winter."
- "No snow, no problem. Waxing the board."
- "Out of office until the first flakes."

## 9. Resort ranking

`resorts.ts` holds 16 candidates (the list is at the end of this section). Each run scores all of them from one batched API call, then in `rank.ts`:

- **Qualify:** only resorts with at least 5 cm of snow are ranked, so a bare resort never appears as a "Skip it" card.
- **Sort:** by score, highest first. Ties go to the deeper base, then to the fixed order in `resorts.ts`, so the order is deterministic.
- **Keep the top `TOP_N`:** default 5, adjustable up to 16 (the size of the pool). One constant, `TOP_N` in `src/config.ts`, which the `TOP_N` environment variable overrides (a repository variable on GitHub). It must be a whole number from 1 to 16. Anything else fails the run with an error that names the variable. An empty or missing variable means the default. `SLIDE_SECONDS` works the same way: a whole number from 2 to 30, default 6, for how long the rotating image shows each card.
- **Off-season:** if no resort qualifies, the single simple off-season card is published (see Special states).

**Choosing the candidates (settled in the spec review, step 0b).** Criteria: spread across regions so the ranking isn't one weather system, listed on skimagazine.jp so the numbers can be cross-checked, resorts you'd actually ride, and one mid-mountain elevation per resort so depths are comparable. The list is in this order, which is also the last tie-break in `rank.ts`:

| #   | Resort              | Prefecture shown |
| --- | ------------------- | ---------------- |
| 1   | Niseko Grand Hirafu | Hokkaido         |
| 2   | Rusutsu             | Hokkaido         |
| 3   | Kiroro              | Hokkaido         |
| 4   | Furano              | Hokkaido         |
| 5   | Sahoro              | Hokkaido         |
| 6   | Appi Kogen          | Iwate            |
| 7   | Zao Onsen           | Yamagata         |
| 8   | Nekoma Mountain     | Fukushima        |
| 9   | Myoko Akakura       | Niigata          |
| 10  | Naeba               | Niigata          |
| 11  | GALA Yuzawa         | Niigata          |
| 12  | Ishiuchi Maruyama   | Niigata          |
| 13  | Hakuba Happo-one    | Nagano           |
| 14  | Nozawa Onsen        | Nagano           |
| 15  | Shiga Kogen         | Nagano           |
| 16  | Marunuma Kogen      | Gunma            |

Naeba, GALA Yuzawa and Ishiuchi Maruyama are the Yuzawa resorts. The elevation is the middle of the resort's published base and top heights (the sources differ by a few tens of metres). It changes the modelled temperature but barely the depth, because the depth comes from the model's grid cell. The coordinates were checked against the ski areas' positions in OpenStreetMap, and seven that were 4 to 15 km out (Sahoro, Appi, Nekoma, Naeba, Ishiuchi, Shiga Kogen, Marunuma) were moved; the rest are within about 3 km. skimagazine could not be reached to compare its numbers. The model grid is coarse, so resorts that sit close together can get near-identical weather. The list was cut from 20 to 16 for that reason: in each of the four closest pairs, one resort was dropped (Kagura next to Naeba, Hakuba Cortina next to Happo-one, Myoko Suginohara next to Akakura, Madarao Kogen next to Nozawa Onsen). The closest pairs left are GALA Yuzawa and Ishiuchi Maruyama (about 15 km) and Niseko and Rusutsu (about 25 km). If step 1 shows two near-identical cards ranking side by side, drop one of the pair or limit a ranking to one resort per area.

The ranking is recomputed on every run (the cron slot is hourly, but GitHub delays or drops some scheduled runs, so in practice every few hours), so #1 can change during the day if two resorts' scores cross. That is what "best right now" means. If it flips too often, an optional later fix is to lock #1 for a few hours.
The ranking is logged in `snow-report.json`.

## 10. HUD and icon layout

The preview card (640x280) uses two translucent pills (dark navy at 40% opacity) at the top: a stat pill on the left and a score pill on the right. The stat pill keeps about 12 px of padding below the text baseline of the last row, matching the top (the winter pill is 272 px wide and 120 px tall, the off-season one 272 by 102; the width leaves room for a three-digit depth, and the icon and value column starts 22 px further right than it would in a 250 px pill). The score pill is 136 px wide and 60 px tall: the label and number on the left, the face about 15 px from the number and 14 px from the right edge.

The cards carry no rank label (no "#2 of 5"): the rank is the file order and the `rank` field in `snow-report.json`, which the website can show beside its own slides. The rotating image is the one place that shows position: five small dots (3 px radius, 12 px apart, navy) centred on the card's width (x 320) and 15 px above the card's bottom edge. The dot of the card on show is at 85% opacity and the others at 25%; under reduced motion only the first dot is lit.

The stale card is dimmed with a dark navy layer at about 38% opacity over the picture, and its footnote starts with "Last updated Nh ago · ". The first-run card is a dusk gradient with "Snow report loading" centred in white.

**Icon rules**

- Line icons only: white stroke about 1.2 px, round caps, transparent fill. No emoji, no coloured fills, no external fonts or images.
- Size about 16 px, drawn as inline SVG shapes so the card stays self-contained.
- One icon per stat row, in a fixed left column, with text starting at a fixed x so the rows align.

| Row         | Icon                                                                                             | Notes                        |
| ----------- | ------------------------------------------------------------------------------------------------ | ---------------------------- |
| Depth       | Outlined ruler; the level inside is a faint translucent white fill that follows depth (0-200 cm) | Next to the big depth number |
| Snow (24h)  | Six-arm snowflake outline                                                                        |                              |
| Temperature | Outlined thermometer; the mercury line height follows temperature (-20 to +20 C)                 | No blue/orange tint          |
| Wind        | Three swoosh lines                                                                               |                              |
| Weather     | Outline sun, moon, cloud, fog lines, rain strokes or snow dots, by `weather` and day/night       |                              |
| Score       | Outlined smiley, about 22 px: Great open grin, Good small smile, Marginal flat, Skip it frown    |                              |
