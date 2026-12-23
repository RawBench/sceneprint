# Contributing to ScenePrint

ScenePrint is a zero-build, local-first HTML5 Canvas motion synthesizer. Contributions are welcome as long as they preserve these four engineering invariants.

## Hard invariants

1. **Deterministic rendering — zero `Math.random()`.**
   Every frame must be 100% reproducible for a given `(project, t)` so the virtual-clock WebCodecs exporter produces frame-accurate MP4 output on both fast GPUs and throttled CPUs. Always use `SP.mulberry32(seed)`.

2. **Offline `file:///` compatibility.**
   Never introduce ES module imports (`<script type="module">`) or mandatory bundlers/servers. Chrome blocks ES modules on local `file:///` origins. Add new runtime scripts as classic deferred `<script defer src="...">` files attaching to `window.ScenePrint`.

3. **Readable WCAG contrast (`>= 4.5:1`).**
   Every preset, recipe, and Style DNA output must maintain readable body/card contrast across both `16:9` (`1920x1080`) and `9:16` (`1080x1920`) layouts, including safe clearance for `cinema_bars` letterbox bars and captions.

4. **Zero external telemetry or hidden uploads.**
   Image analysis (`style-dna.js`), blueprint parsing, audio mixing, and MP4 encoding stay completely local inside the user's browser. Optional online calls (e.g., local Ollama on `127.0.0.1:11434` or user-triggered `kokoro-js` CDN fetch) must only run when explicitly invoked by the user.

## Adding a shot type

1. Add the canonical name and aliases in `src/schema-healer.js` (`CANONICAL_VERBS`, `SHOT_CATEGORIES`, `VERB_ALIASES`, and default normalization in `normalizeScene`).
2. Add a responsive `16:9` + `9:16` renderer in `src/verbs.js` and register it in `dispatchShot`.
3. Add a compact inline icon path in `src/app.js` (`SHOT_ICON_SVGS`) and any context-aware inspector fields in `renderInspector`.
4. Document the payload keys in `docs/SCHEMA.md` and `SKILL.md`.
5. Run visual pixel checks in both `16:9` and `9:16` with `0` page/console errors.

## Commit style

Use scoped Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`) and keep PRs tightly scoped.
