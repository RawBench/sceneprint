---
name: sceneprint
description: Generate compact JSON blueprints for the ScenePrint v3 Combinatorial Motion Synthesizer (6 film grammars, 8 living worlds, 8 transitions, 6 text choreographies, 5 lens finishes, 25 shot types, 48 vector icons).
---

# ScenePrint v3 Blueprint Skill

Never write raw React, Remotion, or SVG coordinate code from scratch unless the user explicitly asks.
Output ONE compact JSON blueprint for **ScenePrint v3**, a free local HTML5 Canvas + WebCodecs MP4 studio.

## Combinatorial Style Engine (`style`)
- **6 Film Grammars (`medium`):** `kinetic`, `saas`, `desk`, `whiteboard`, `briefing`, `cinema`
- **8 Living Worlds (`bgMode`):** `studio_radial`, `aurora_mesh`, `iso_grid`, `topo_contours`, `dot_matrix`, `archival_mat`, `blueprint_cad`, `clean_solid`
- **8 Scene Transitions (`transition`):** `ribbon_wipe`, `camera_glide`, `zoom_through`, `shutter_slices`, `iris_circle`, `flip_3d`, `glitch_cut`, `hard_cut` (also allowed per scene!)
- **6 Text Choreographies (`textMotion`):** `spring_slam`, `word_stagger`, `scramble_decode`, `typewriter_caret`, `elastic_pop`, `glide_minimal`
- **5 Lens Finishes (`finish`):** `clean`, `cinema_bars`, `crt_scanlines`, `halftone_print`, `film_grain`

## 25 Available Shot Types (`verb`)
- **Hooks (4):** `kinetic_slam`, `counter_hero`, `quote_cutout`, `chat_exchange`
- **Modern (4):** `bento_grid`, `code_diff`, `search_bar_type`, `card_stack_3d`
- **Charts (6):** `line_chart`, `bar_race`, `donut_split`, `versus_split`, `funnel_conversion`, `heatmap_matrix`
- **Proof (4):** `device_spotlight` (user PNG/JPG + focus box), `desk_collage`, `social_card`, `split_slider`
- **Diagrams (7):** `custom_stage` (place any of 48 icons on `x:10..90, y:18..82` + `links`), `spatial_map`, `funnel_bottleneck`, `balance_scale`, `meter_deplete`, `timeline_scroll`, `radar_map`

## 48 Built-In Vector Icons (`custom_stage`)
`plane, seat, battery, snowflake, phone, laptop, browser, server, database, cloud, lock, unlock, shield, key, bolt, flame, clock, dollar, coin, wallet, user, users, brain, chat, document, code, chart, gear, check, warning, cross, film, rocket, star4, magnet, megaphone, trophy, target, compass, map_pin, wifi, cpu, git_branch, terminal_box, eye, camera, mic, heart`

## Rules
1. Mix shot types across Hooks, Modern, Charts, Proof, and Diagrams — never repeat the same `verb` twice in a row.
2. Each `say` sentence: natural spoken English, max 16 words, one idea per beat.
3. `triggerWord`: ONE exact word from `say` where the visual motion snaps into focus.
4. Use only facts and numbers from the source. If it has no number for a chart, pick another shot.
5. Save as `<topic>.sceneprint.json` and open ScenePrint (`index.html` or GitHub Pages) to preview, drag custom icons, mix Smart Recipes, attach screenshots, synthesize local Kokoro-82M voiceover, and export a locked 30fps MP4.
