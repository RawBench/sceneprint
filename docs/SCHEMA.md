# ScenePrint v3.1 Blueprint Schema Specification

A ScenePrint blueprint is one self-contained JSON document (`schema: "sceneprint/v3"`) that drives the entire timeline, combinatorial style engine, audio cue timing, and locked `30.0 fps` WebCodecs MP4 export.

The auto-healer (`src/schema-healer.js`) accepts strict JSON as well as messy LLM replies containing surrounding prose, markdown fences, JS comments, trailing commas, smart quotes, bare scene arrays, and legacy v1/v2 verb aliases.

---

## Top-level structure

```json
{
  "schema": "sceneprint/v3",
  "title": "Short film title",
  "aspect": "16:9",
  "captions": true,
  "style": {
    "medium": "saas",
    "bgMode": "aurora_mesh",
    "transition": "zoom_through",
    "textMotion": "word_stagger",
    "finish": "clean",
    "bg": "#090b0f",
    "surface": "#12161f",
    "ink": "#f4f7fb",
    "muted": "#8d99ae",
    "accent": "#06b6d4",
    "fontPair": "clean_inter",
    "camera": "spring",
    "fpsFeel": "smooth30",
    "grain": 0.08
  },
  "scenes": [
    {
      "id": "S01",
      "verb": "search_bar_type",
      "headline": "Every slow app starts here",
      "tag": "SEARCH",
      "transition": "auto",
      "say": "Search why your API feels sluggish and every answer points to distant servers.",
      "triggerWord": "distant",
      "data": {}
    }
  ]
}
```

---

## Combinatorial Style Engine (`6 × 8 × 8 × 6 × 5 = 11,520` combinations)

| Axis | Key | Valid Values |
| --- | --- | --- |
| Film Grammar (6) | `style.medium` | `kinetic`, `saas`, `desk`, `whiteboard`, `briefing`, `cinema` |
| Living World (8) | `style.bgMode` | `studio_radial`, `aurora_mesh`, `iso_grid`, `topo_contours`, `dot_matrix`, `archival_mat`, `blueprint_cad`, `clean_solid` |
| Cut Transition (8) | `style.transition` / `scene.transition` | `ribbon_wipe`, `camera_glide`, `zoom_through`, `shutter_slices`, `iris_circle`, `flip_3d`, `glitch_cut`, `hard_cut` (`auto` on scene) |
| Text Choreography (6) | `style.textMotion` | `spring_slam`, `word_stagger`, `scramble_decode`, `typewriter_caret`, `elastic_pop`, `glide_minimal` |
| Lens Finish (5) | `style.finish` | `clean`, `cinema_bars`, `crt_scanlines`, `halftone_print`, `film_grain` |
| Camera Physics (3) | `style.camera` | `spring`, `snappy`, `drift` |
| Cadence (2) | `style.fpsFeel` | `smooth30`, `stepped12` |
| Font Pair (6) | `style.fontPair` | `editorial_serif`, `grotesk_precision`, `hand_marker`, `mono_cad`, `clean_inter`, `italic_press` |

### 8 Curated Smart Recipes

`vercel_bento`, `vox_osint`, `fireship_glitch`, `chalk_academy`, `a24_cinema`, `bloomberg_alpha`, `poster_slam`, `blueprint_cad`.

---

## 25 Shot Types (`scene.verb`)

### Hooks (4)
- **`kinetic_slam`** — `{ lines: string[1..3], accentWord, sub, bgMode: "auto|accent|ink|bg" }`
- **`counter_hero`** — `{ from, value, prefix, unit, sub, decimals, sparkline: number[] }`
- **`quote_cutout`** — `{ quote, highlight, source, role }`
- **`chat_exchange`** — `{ messages: [{ from: "user|ai", name, text }] }`

### Modern (4)
- **`bento_grid`** — `{ tiles: [{ title, value, sub, icon, highlight }] }` (2–5 tiles; 3 secondary tiles auto-balance row 2 full-width)
- **`code_diff`** — `{ file, lang, badge, lines: [{ type: "ctx|del|add", text }] }`
- **`search_bar_type`** — `{ query, engine, results: [{ title, url, meta }] }`
- **`card_stack_3d`** — `{ cards: [{ kicker, title, body, stat, icon }] }`

### Charts (6)
- **`line_chart`** — `{ unit, source, series: [{ label, value, highlight? }], pinIndex, pinText }`
- **`bar_race`** — `{ unit, orientation: "horizontal|vertical", series: [{ label, value, highlight? }] }`
- **`donut_split`** — `{ centerBig, centerSub, segments: [{ label, value, highlight? }] }`
- **`versus_split`** — `{ leftLabel, leftValue, leftSub, rightLabel, rightValue, rightSub, winner: "left|right", badge }`
- **`funnel_conversion`** — `{ unit, steps: [{ label, value, pct, highlight? }] }`
- **`heatmap_matrix`** — `{ rows: 4..8, cols: 6..16, label, badge, seed, highPct }`

### Proof (4)
- **`device_spotlight`** — `{ chrome: "browser|terminal|phone", url, docTitle, docSubtitle, docLines: string[], highlightLine, callout: "highlighter|circle|magnifier|bracket", focusRect: [x,y,w,h], badge, frame: "window|full", credit }`
- **`desk_collage`** — `{ items: [{ title, text, highlight }] }`
- **`social_card`** — `{ author, handle, platform, text, highlight, metrics, time }`
- **`split_slider`** — `{ beforeLabel, afterLabel, beforeBig, afterBig, beforeSub, afterSub, badge }`

### Diagrams (7)
- **`custom_stage`** — `{ caption, actors: [{ id, icon, label, x: 8..92, y: 14..86, size: 38..175, tone: "ink|accent|muted|ok", enter: "pop|drop|draw|fade", onTrigger: "none|pulse|shake|dim|glow" }], links: [{ from, to, label, dashed? }] }`
- **`spatial_map`** — `{ nodes: string[2..5], badge }`
- **`funnel_bottleneck`** — `{ sourceLabel, gateLabel, outLabel, pressure: 0.2..1, badge }`
- **`balance_scale`** — `{ leftLabel, rightLabel, leftWeight, rightWeight, tilt: -1|1, badge }`
- **`meter_deplete`** — `{ label, unit, startPct, endPct, total?, left?, blocks: 5..14, badge }`
- **`timeline_scroll`** — `{ events: [{ date, label, sub, highlight? }] }`
- **`radar_map`** — `{ hubLabel, badge, nodes: [{ label, x: 12..88, y: 18..82, ms, active? }] }`

---

## 48 Built-In Vector Icons (`custom_stage`, `bento_grid`, `card_stack_3d`)

`plane`, `seat`, `battery`, `snowflake`, `phone`, `laptop`, `browser`, `server`, `database`, `cloud`, `lock`, `unlock`, `shield`, `key`, `bolt`, `flame`, `clock`, `dollar`, `coin`, `wallet`, `user`, `users`, `brain`, `chat`, `document`, `code`, `chart`, `gear`, `check`, `warning`, `cross`, `film`, `rocket`, `star4`, `magnet`, `megaphone`, `trophy`, `target`, `compass`, `map_pin`, `wifi`, `cpu`, `git_branch`, `terminal_box`, `eye`, `camera`, `mic`, `heart`.
