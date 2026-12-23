/* ScenePrint v3 — 4 Radically Different Showcase Films
 * Demo 1: Kinetic Poster (dot_matrix + ribbon_wipe + spring_slam + film_grain)
 * Demo 2: Investigative Desk (archival_mat + camera_glide + glide_minimal + halftone_print)
 * Demo 3: Live Whiteboard (clean_solid + iris_circle + elastic_pop + 12F boil)
 * Demo 4: SaaS Bento Launch (aurora_mesh + zoom_through + word_stagger + modern shots!)
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  const PRESETS = [
    {
      id: 'quota-autopsy',
      label: '01 · Kinetic Poster · 8 Minutes, Zero Videos',
      project: {
        schema: 'sceneprint/v3',
        title: '8 Minutes, Zero Videos',
        aspect: '16:9',
        captions: true,
        style: Object.assign({}, SP.DEFAULT_STYLES.kinetic, {
          bgMode: 'dot_matrix',
          transition: 'ribbon_wipe',
          textMotion: 'spring_slam',
          finish: 'film_grain',
        }),
        scenes: [
          {
            id: 'S01',
            verb: 'kinetic_slam',
            headline: '8 Minutes. Zero Videos.',
            tag: 'HOOK',
            say: 'Ask an AI for one short video and your free limit hits zero before export.',
            triggerWord: 'zero',
            data: {
              lines: ['8 MINUTES.', 'ZERO VIDEOS.'],
              accentWord: 'ZERO',
              sub: 'Free account limit reached mid-render',
              bgMode: 'accent',
            },
          },
          {
            id: 'S02',
            verb: 'versus_split',
            headline: 'Bricks vs Blueprint',
            tag: 'COST',
            transition: 'shutter_slices',
            say: 'Writing raw animation code burns thousands of tokens while a blueprint stays tiny.',
            triggerWord: 'tiny',
            data: {
              leftLabel: 'Raw React Code',
              leftValue: '2,048+ tok',
              leftSub: 'Capped mid-file (Ollama test)',
              rightLabel: 'ScenePrint JSON',
              rightValue: '431 tok',
              rightSub: 'Complete 5-scene blueprint',
              winner: 'right',
              badge: 'One local test',
            },
          },
          {
            id: 'S03',
            verb: 'device_spotlight',
            headline: 'Why one typo eats quota',
            tag: 'LOG',
            transition: 'glitch_cut',
            say: 'Every wording tweak forces the chat model to rewrite hundreds of coordinate lines.',
            triggerWord: 'coordinate',
            data: {
              chrome: 'terminal',
              url: 'claude-session/animation.tsx',
              docTitle: 'Session Log · Raw Code Approach',
              docSubtitle: 'Why edits multiply token burn',
              docLines: [
                'Turn 1: Generate React timeline + spring math from scratch',
                'Turn 2: Fix overlapped headline -> rewrite 380 coordinate lines',
                'Turn 3: Free quota limit hit · 0 MP4 exported',
              ],
              highlightLine: 1,
              callout: 'highlighter',
              focusRect: [0.05, 0.42, 0.9, 0.24],
              badge: 'Wasted rewrite',
            },
          },
          {
            id: 'S04',
            verb: 'custom_stage',
            headline: 'Send the idea once',
            tag: 'ENGINE',
            say: 'Let the chat write a short recipe and let your browser draw every frame.',
            triggerWord: 'browser',
            data: {
              caption: 'One 250–430 token recipe -> local render forever',
              actors: [
                { id: 'a1', icon: 'chat', label: 'Free Chat', x: 15, y: 48, size: 112, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 'a2', icon: 'document', label: 'JSON Recipe', x: 39, y: 48, size: 112, tone: 'accent', enter: 'pop', onTrigger: 'pulse' },
                { id: 'a3', icon: 'browser', label: 'Your Browser', x: 63, y: 48, size: 112, tone: 'ink', enter: 'pop', onTrigger: 'glow' },
                { id: 'a4', icon: 'film', label: '30fps MP4', x: 85, y: 48, size: 112, tone: 'ok', enter: 'pop', onTrigger: 'glow' },
              ],
              links: [
                { from: 'a1', to: 'a2', label: '431 tok' },
                { from: 'a2', to: 'a3', label: 'local' },
                { from: 'a3', to: 'a4', label: '0 drops' },
              ],
            },
          },
          {
            id: 'S05',
            verb: 'counter_hero',
            headline: 'Locked frame timing',
            tag: 'PROOF',
            transition: 'iris_circle',
            say: 'Even on a throttled laptop, every exported video locks at thirty frames per second.',
            triggerWord: 'thirty',
            data: {
              from: 8,
              value: 30,
              prefix: '',
              unit: 'FPS LOCKED',
              sub: 'Zero dropped frames · WebCodecs virtual clock',
              decimals: 0,
              sparkline: [8, 11, 14, 19, 25, 30, 30, 30],
            },
          },
        ],
      },
    },
    {
      id: 'airline-overbook',
      label: '02 · Investigative Desk · Why Airlines Sell Seats Twice',
      project: {
        schema: 'sceneprint/v3',
        title: 'Why Airlines Sell Seats Twice',
        aspect: '16:9',
        captions: true,
        style: Object.assign({}, SP.DEFAULT_STYLES.desk, {
          bgMode: 'archival_mat',
          transition: 'camera_glide',
          textMotion: 'glide_minimal',
          finish: 'halftone_print',
        }),
        scenes: [
          {
            id: 'S01',
            verb: 'desk_collage',
            headline: 'Overselling is legal by design',
            tag: 'EXHIBIT A',
            say: 'Airlines legally sell more tickets than seats because federal rules expect empty spots.',
            triggerWord: 'legally',
            data: {
              items: [
                { title: 'U.S. DOT · 14 CFR Part 250', text: 'Overbooking is legally permitted on scheduled flights when airlines expect no-shows.', highlight: 'legally permitted' },
                { title: 'Gate Manifest · Flight 418', text: '186 tickets issued for 178 physical cabin seats. Expected no-shows: 9.', highlight: '186 tickets issued' },
              ],
            },
          },
          {
            id: 'S02',
            verb: 'custom_stage',
            headline: 'Twelve seats, fourteen show up',
            tag: 'EXHIBIT B',
            say: 'When everyone actually arrives at the gate, two passengers have nowhere to sit.',
            triggerWord: 'two',
            data: {
              caption: 'Every seat claimed · overflow hits the last check-ins',
              actors: [
                { id: 's1', icon: 'seat', label: '1A', x: 16, y: 34, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's2', icon: 'seat', label: '1B', x: 28, y: 34, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's3', icon: 'seat', label: '1C', x: 40, y: 34, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's4', icon: 'seat', label: '1D', x: 52, y: 34, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's5', icon: 'seat', label: '2A', x: 16, y: 54, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's6', icon: 'seat', label: '2B', x: 28, y: 54, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's7', icon: 'seat', label: '2C', x: 40, y: 54, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's8', icon: 'seat', label: '2D', x: 52, y: 54, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's9', icon: 'seat', label: '3A', x: 16, y: 74, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's10', icon: 'seat', label: '3B', x: 28, y: 74, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's11', icon: 'seat', label: '3C', x: 40, y: 74, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 's12', icon: 'seat', label: '3D', x: 52, y: 74, size: 78, tone: 'ink', enter: 'pop', onTrigger: 'none' },
                { id: 'u1', icon: 'user', label: 'Bumped #1', x: 76, y: 42, size: 96, tone: 'accent', enter: 'drop', onTrigger: 'shake' },
                { id: 'u2', icon: 'user', label: 'Bumped #2', x: 87, y: 66, size: 96, tone: 'accent', enter: 'drop', onTrigger: 'shake' },
                { id: 'w1', icon: 'warning', label: 'OVERSOLD', x: 65, y: 54, size: 80, tone: 'accent', enter: 'pop', onTrigger: 'pulse' },
              ],
              links: [
                { from: 'w1', to: 'u1', label: '' },
                { from: 'w1', to: 'u2', label: '' },
              ],
            },
          },
          {
            id: 'S03',
            verb: 'line_chart',
            headline: 'Why the math still pays off',
            tag: 'CURVE',
            say: 'Selling a few extra seats boosts net revenue until rare voucher payouts finally overtake it.',
            triggerWord: 'boosts',
            data: {
              unit: 'Illustrative flight margin vs oversold %',
              source: 'Concept curve (illustrative)',
              series: [
                { label: '0%', value: 62 },
                { label: '2%', value: 78 },
                { label: '4%', value: 93, highlight: true },
                { label: '6%', value: 89 },
                { label: '8%', value: 68 },
                { label: '10%', value: 38 },
              ],
              pinIndex: 2,
              pinText: 'Sweet spot',
            },
          },
          {
            id: 'S04',
            verb: 'quote_cutout',
            headline: 'Your legal cash right',
            tag: 'RULE',
            say: 'If they bump you without volunteers, you can demand direct cash instead of vouchers.',
            triggerWord: 'cash',
            data: {
              quote: 'Involuntary denied boarding entitles passengers to direct cash payment, not just airline travel credit.',
              highlight: 'direct cash payment',
              source: 'DOT Fly Rights Guide',
              role: 'Public consumer rule',
            },
          },
          {
            id: 'S05',
            verb: 'bar_race',
            headline: 'Check-in time decides who goes',
            tag: 'ODDS',
            say: 'Checking in right at twenty-four hours moves you away from the bottom of the bump list.',
            triggerWord: 'bottom',
            data: {
              unit: 'Relative bump exposure (illustrative)',
              orientation: 'horizontal',
              series: [
                { label: 'T-24h Online', value: 12 },
                { label: 'T-12h App', value: 28 },
                { label: 'Airport Kiosk', value: 64 },
                { label: 'Last at Gate', value: 96, highlight: true },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'cold-battery',
      label: '03 · Live Whiteboard · Why Cold Kills Phone Batteries',
      project: {
        schema: 'sceneprint/v3',
        title: 'Why Cold Kills Phone Batteries',
        aspect: '16:9',
        captions: true,
        style: Object.assign({}, SP.DEFAULT_STYLES.whiteboard, {
          bgMode: 'clean_solid',
          transition: 'iris_circle',
          textMotion: 'elastic_pop',
          finish: 'clean',
        }),
        scenes: [
          {
            id: 'S01',
            verb: 'custom_stage',
            headline: 'Frozen air fools your battery meter',
            tag: 'SKETCH',
            say: 'Step into freezing air and a sixty-eight percent battery suddenly drops to five percent.',
            triggerWord: 'drops',
            data: {
              caption: 'Chemical reaction slows -> sudden voltage sag',
              actors: [
                { id: 'sn', icon: 'snowflake', label: '-5 C Air', x: 20, y: 48, size: 124, tone: 'accent', enter: 'pop', onTrigger: 'pulse' },
                { id: 'ph', icon: 'phone', label: 'Your Phone', x: 48, y: 48, size: 128, tone: 'ink', enter: 'pop', onTrigger: 'shake' },
                { id: 'bt', icon: 'battery', label: '68% -> 5%', x: 78, y: 48, size: 132, tone: 'accent', enter: 'pop', onTrigger: 'glow' },
              ],
              links: [
                { from: 'sn', to: 'ph', label: 'chills' },
                { from: 'ph', to: 'bt', label: 'voltage dip', dashed: true },
              ],
            },
          },
          {
            id: 'S02',
            verb: 'funnel_bottleneck',
            headline: 'Cold liquid jams moving ions',
            tag: 'INSIDE',
            say: 'Freezing cold thickens the electrolyte gel, creating a traffic jam for lithium ions.',
            triggerWord: 'traffic',
            data: {
              sourceLabel: 'Ions',
              gateLabel: 'Cold gel',
              outLabel: 'Screen',
              pressure: 0.88,
              badge: 'High resistance',
            },
          },
          {
            id: 'S03',
            verb: 'donut_split',
            headline: 'The charge is still inside',
            tag: 'TRAPPED',
            say: 'Most of that missing energy is still sitting inside the cell waiting for warm air.',
            triggerWord: 'waiting',
            data: {
              centerBig: '64%',
              centerSub: 'Trapped energy',
              segments: [
                { label: 'Trapped by cold', value: 64, highlight: true },
                { label: 'Already spent', value: 32 },
                { label: 'Usable now', value: 4 },
              ],
            },
          },
          {
            id: 'S04',
            verb: 'spatial_map',
            headline: 'Fix it without hurting the cell',
            tag: 'ACTION',
            say: 'Warm the phone inside your coat first, and never fast-charge a frozen battery.',
            triggerWord: 'warm',
            data: {
              nodes: ['Inside coat', 'Wait 10 min', 'Ions unfreeze', 'Safe charge'],
              badge: 'Protects cell',
            },
          },
        ],
      },
    },
    {
      id: 'saas-bento-launch',
      label: '04 · SaaS Bento Launch · Edge Caching Cuts Latency 88%',
      project: {
        schema: 'sceneprint/v3',
        title: 'How Edge Caching Cuts Latency 88%',
        aspect: '16:9',
        captions: true,
        style: Object.assign({}, SP.DEFAULT_STYLES.saas, {
          bgMode: 'aurora_mesh',
          transition: 'zoom_through',
          textMotion: 'word_stagger',
          finish: 'clean',
        }),
        scenes: [
          {
            id: 'S01',
            verb: 'search_bar_type',
            headline: 'Every slow app starts here',
            tag: 'SEARCH',
            say: 'Search why your API feels sluggish and every answer points to distant servers.',
            triggerWord: 'distant',
            data: {
              query: 'why is my api slow for global users',
              engine: 'Search',
              results: [
                { title: 'Single origin sits 9,200 km from visitors', url: 'perf.docs/distance', meta: 'Physics adds ~148 ms floor per round-trip' },
                { title: 'Edge cache hits cut 88% of wait time', url: 'perf.docs/edge-cache', meta: 'Serve JSON from nearest PoP in 18 ms' },
                { title: 'Stale-while-revalidate avoids spikes', url: 'perf.docs/swr', meta: 'Zero blocking refreshes under load' },
              ],
            },
          },
          {
            id: 'S02',
            verb: 'radar_map',
            headline: 'Move data closer to users',
            tag: 'NETWORK',
            transition: 'iris_circle',
            say: 'Replicating read responses to regional edge nodes shrinks every request across the globe.',
            triggerWord: 'shrinks',
            data: {
              hubLabel: 'Origin',
              badge: '42 edge nodes',
              nodes: [
                { label: 'NYC', x: 24, y: 38, ms: '14 ms', active: true },
                { label: 'LON', x: 48, y: 24, ms: '18 ms', active: true },
                { label: 'FRA', x: 64, y: 34, ms: '19 ms', active: true },
                { label: 'TYO', x: 82, y: 44, ms: '22 ms', active: true },
                { label: 'SYD', x: 78, y: 74, ms: '26 ms' },
                { label: 'SAO', x: 30, y: 72, ms: '29 ms' },
              ],
            },
          },
          {
            id: 'S03',
            verb: 'bento_grid',
            headline: 'Built for instant global reads',
            tag: 'SPECS',
            transition: 'flip_3d',
            say: 'One caching layer hits ninety-four percent efficiency with zero cold starts.',
            triggerWord: 'ninety-four',
            data: {
              tiles: [
                { title: 'Median Latency', value: '18 ms', sub: 'Down from 148 ms origin round-trip', icon: 'bolt', highlight: true },
                { title: 'Hit Ratio', value: '94%', sub: 'Served straight from edge RAM', icon: 'target' },
                { title: 'PoP Regions', value: '42', sub: 'Worldwide replication map', icon: 'compass' },
                { title: 'Cold Starts', value: '0 ms', sub: 'Always warm isolate pool', icon: 'shield' },
              ],
            },
          },
          {
            id: 'S04',
            verb: 'code_diff',
            headline: 'Three lines replace the bottleneck',
            tag: 'DIFF',
            transition: 'glitch_cut',
            say: 'Wrap your origin query in an edge lookup and return cached payloads immediately.',
            triggerWord: 'immediately',
            data: {
              file: 'api/handler.ts',
              lang: 'ts',
              badge: '-88% latency',
              lines: [
                { type: 'ctx', text: 'export async function handle(req: Request) {' },
                { type: 'del', text: '  const rows = await db.query(req.url); // 148ms' },
                { type: 'del', text: '  return Response.json(rows);' },
                { type: 'add', text: '  const hit = await edge.match(req.url);' },
                { type: 'add', text: '  if (hit) return hit; // 18ms global edge' },
                { type: 'add', text: '  return edge.putAndSend(req, await db.query(req.url));' },
                { type: 'ctx', text: '}' },
              ],
            },
          },
          {
            id: 'S05',
            verb: 'split_slider',
            headline: 'Before vs After Latency',
            tag: 'RESULT',
            transition: 'shutter_slices',
            say: 'Watch global response times drop from one hundred forty-eight down to eighteen milliseconds.',
            triggerWord: 'eighteen',
            data: {
              beforeLabel: 'ORIGIN ONLY',
              afterLabel: 'EDGE CACHED',
              beforeBig: '148 ms',
              afterBig: '18 ms',
              beforeSub: 'Every user waits on one database',
              afterSub: 'Instant hit from nearest city',
              badge: '88% faster',
            },
          },
        ],
      },
    },
  ];

  const SKILL_MD = `---
name: sceneprint
description: Generate compact JSON blueprints for the ScenePrint v3 Combinatorial Motion Synthesizer (6 film grammars, 8 living worlds, 8 transitions, 6 text choreographies, 5 lens finishes, 25 shot types, 48 vector icons).
---

# ScenePrint v3 Blueprint Skill

Never write raw React, Remotion, or SVG coordinate code from scratch unless the user explicitly asks.
Output ONE compact JSON blueprint for **ScenePrint v3**, a free local HTML5 Canvas + WebCodecs MP4 studio.

## Combinatorial Style Engine (\`style\`)
- \`medium\` (6): \`kinetic | saas | desk | whiteboard | briefing | cinema\`
- \`bgMode\` (8): \`studio_radial | aurora_mesh | iso_grid | topo_contours | dot_matrix | archival_mat | blueprint_cad | clean_solid\`
- \`transition\` (8): \`ribbon_wipe | camera_glide | zoom_through | shutter_slices | iris_circle | flip_3d | glitch_cut | hard_cut\`
- \`textMotion\` (6): \`spring_slam | word_stagger | scramble_decode | typewriter_caret | elastic_pop | glide_minimal\`
- \`finish\` (5): \`clean | cinema_bars | crt_scanlines | halftone_print | film_grain\`

## 25 Available Shot Types (\`verb\`)
- **Hooks (4):** \`kinetic_slam\`, \`counter_hero\`, \`quote_cutout\`, \`chat_exchange\`
- **Modern (4):** \`bento_grid\`, \`code_diff\`, \`search_bar_type\`, \`card_stack_3d\`
- **Charts (6):** \`line_chart\`, \`bar_race\`, \`donut_split\`, \`versus_split\`, \`funnel_conversion\`, \`heatmap_matrix\`
- **Proof (4):** \`device_spotlight\`, \`desk_collage\`, \`social_card\`, \`split_slider\`
- **Diagrams (7):** \`custom_stage\` (48 icons), \`spatial_map\`, \`funnel_bottleneck\`, \`balance_scale\`, \`meter_deplete\`, \`timeline_scroll\`, \`radar_map\`

## 48 Built-In Vector Icons for \`custom_stage\`
\`plane, seat, battery, snowflake, phone, laptop, browser, server, database, cloud, lock, unlock, shield, key, bolt, flame, clock, dollar, coin, wallet, user, users, brain, chat, document, code, chart, gear, check, warning, cross, film, rocket, star4, magnet, megaphone, trophy, target, compass, map_pin, wifi, cpu, git_branch, terminal_box, eye, camera, mic, heart\`

## Hard rules
1. Vary shot types — never repeat the same \`verb\` on two consecutive scenes.
2. Optional per-scene \`transition\` override for dynamic pacing.
3. Each \`say\` sentence: plain spoken English, max 16 words, one idea per beat.
4. \`triggerWord\`: ONE exact word from \`say\` where the motion snaps into place.
`;

  function cloneProject(proj) {
    return JSON.parse(JSON.stringify(proj));
  }

  SP.PRESETS = PRESETS;
  SP.SKILL_MD = SKILL_MD;
  SP.cloneProject = cloneProject;
})(window);
