/* ScenePrint v3 — Combinatorial Motion Synthesizer Schema, Auto-Healer & Smart Recipes
 * 6 Film Grammars × 8 Living Worlds × 8 Transitions × 6 Text Choreographies × 5 Lens Finishes
 * 25 Shot Types across 5 categories · 48 Built-In Vector Icons
 * Classic script (file:// and GitHub Pages compatible). Attaches to window.ScenePrint.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  const CANONICAL_VERBS = [
    // Hooks & Type
    'kinetic_slam',
    'counter_hero',
    'quote_cutout',
    'chat_exchange',
    // Modern SaaS / Dev / Story
    'bento_grid',
    'code_diff',
    'search_bar_type',
    'card_stack_3d',
    // Data Charts
    'line_chart',
    'bar_race',
    'donut_split',
    'versus_split',
    'funnel_conversion',
    'heatmap_matrix',
    // Proof & Social
    'device_spotlight',
    'desk_collage',
    'social_card',
    'split_slider',
    // Diagrams & Spatial
    'custom_stage',
    'spatial_map',
    'funnel_bottleneck',
    'balance_scale',
    'meter_deplete',
    'timeline_scroll',
    'radar_map',
  ];

  const SHOT_CATEGORIES = [
    {
      id: 'hooks',
      label: 'Hooks',
      items: [
        { id: 'kinetic_slam', label: 'Kinetic Slam' },
        { id: 'counter_hero', label: 'Hero Stat' },
        { id: 'quote_cutout', label: 'Press Quote' },
        { id: 'chat_exchange', label: 'Chat Thread' },
      ],
    },
    {
      id: 'modern',
      label: 'Modern',
      items: [
        { id: 'bento_grid', label: 'Bento Grid' },
        { id: 'code_diff', label: 'Code Diff' },
        { id: 'search_bar_type', label: 'Search Type' },
        { id: 'card_stack_3d', label: '3D Card Deck' },
      ],
    },
    {
      id: 'charts',
      label: 'Charts',
      items: [
        { id: 'line_chart', label: 'Line Chart' },
        { id: 'bar_race', label: 'Ranked Bars' },
        { id: 'donut_split', label: 'Donut Ring' },
        { id: 'versus_split', label: '50/50 Duel' },
        { id: 'funnel_conversion', label: 'Funnel Steps' },
        { id: 'heatmap_matrix', label: 'Heat Matrix' },
      ],
    },
    {
      id: 'proof',
      label: 'Proof',
      items: [
        { id: 'device_spotlight', label: 'UI Spotlight' },
        { id: 'desk_collage', label: 'Desk Collage' },
        { id: 'social_card', label: 'Social Post' },
        { id: 'split_slider', label: 'Before/After' },
      ],
    },
    {
      id: 'diagrams',
      label: 'Diagrams',
      items: [
        { id: 'custom_stage', label: 'Custom Actors' },
        { id: 'spatial_map', label: 'Spatial Map' },
        { id: 'funnel_bottleneck', label: 'Bottleneck' },
        { id: 'balance_scale', label: 'Balance Scale' },
        { id: 'meter_deplete', label: 'Core Gauge' },
        { id: 'timeline_scroll', label: 'Timeline' },
        { id: 'radar_map', label: 'Radar Map' },
      ],
    },
  ];

  const VERB_ALIASES = {
    // v1 backwards compatibility
    spotlight_evidence: 'device_spotlight',
    number_climb: 'counter_hero',
    split_compare: 'versus_split',
    bottleneck_queue: 'funnel_bottleneck',
    scale_tip: 'balance_scale',
    flow_chain: 'spatial_map',
    stack_drain: 'meter_deplete',
    quote_tear: 'quote_cutout',
    // Natural LLM synonyms
    slam: 'kinetic_slam',
    kinetic: 'kinetic_slam',
    title: 'kinetic_slam',
    hook: 'kinetic_slam',
    poster: 'kinetic_slam',
    headline: 'kinetic_slam',
    number: 'counter_hero',
    counter: 'counter_hero',
    stat: 'counter_hero',
    metric: 'counter_hero',
    kpi: 'counter_hero',
    quote: 'quote_cutout',
    citation: 'quote_cutout',
    excerpt: 'quote_cutout',
    comment: 'quote_cutout',
    chat: 'chat_exchange',
    conversation: 'chat_exchange',
    prompt: 'chat_exchange',
    dialogue: 'chat_exchange',
    messages: 'chat_exchange',
    bento: 'bento_grid',
    tiles: 'bento_grid',
    features: 'bento_grid',
    diff: 'code_diff',
    git: 'code_diff',
    code: 'code_diff',
    patch: 'code_diff',
    search: 'search_bar_type',
    autocomplete: 'search_bar_type',
    google: 'search_bar_type',
    query: 'search_bar_type',
    deck: 'card_stack_3d',
    carousel: 'card_stack_3d',
    cards: 'card_stack_3d',
    swipe: 'card_stack_3d',
    line: 'line_chart',
    trend: 'line_chart',
    curve: 'line_chart',
    graph: 'line_chart',
    chart: 'line_chart',
    bar: 'bar_race',
    bars: 'bar_race',
    rank: 'bar_race',
    ranking: 'bar_race',
    donut: 'donut_split',
    pie: 'donut_split',
    ring: 'donut_split',
    share: 'donut_split',
    breakdown: 'donut_split',
    compare: 'versus_split',
    versus: 'versus_split',
    vs: 'versus_split',
    split: 'versus_split',
    duel: 'versus_split',
    before_after: 'split_slider',
    slider: 'split_slider',
    wipe: 'split_slider',
    reveal: 'split_slider',
    funnel: 'funnel_conversion',
    conversion: 'funnel_conversion',
    dropoff: 'funnel_conversion',
    cohort: 'funnel_conversion',
    heatmap: 'heatmap_matrix',
    waffle: 'heatmap_matrix',
    matrix: 'heatmap_matrix',
    grid: 'heatmap_matrix',
    contribution: 'heatmap_matrix',
    spotlight: 'device_spotlight',
    evidence: 'device_spotlight',
    screenshot: 'device_spotlight',
    document: 'device_spotlight',
    proof: 'device_spotlight',
    browser: 'device_spotlight',
    ui: 'device_spotlight',
    collage: 'desk_collage',
    clippings: 'desk_collage',
    board: 'desk_collage',
    stack: 'desk_collage',
    tweet: 'social_card',
    post: 'social_card',
    reddit: 'social_card',
    social: 'social_card',
    x_post: 'social_card',
    custom: 'custom_stage',
    actors: 'custom_stage',
    diagram: 'custom_stage',
    scene: 'custom_stage',
    icons: 'custom_stage',
    illustration: 'custom_stage',
    flow: 'spatial_map',
    pipeline: 'spatial_map',
    steps: 'spatial_map',
    chain: 'spatial_map',
    process: 'spatial_map',
    bottleneck: 'funnel_bottleneck',
    queue: 'funnel_bottleneck',
    clog: 'funnel_bottleneck',
    traffic: 'funnel_bottleneck',
    scale: 'balance_scale',
    balance: 'balance_scale',
    tip: 'balance_scale',
    weigh: 'balance_scale',
    tradeoff: 'balance_scale',
    drain: 'meter_deplete',
    battery: 'meter_deplete',
    quota: 'meter_deplete',
    budget: 'meter_deplete',
    gauge: 'meter_deplete',
    meter: 'meter_deplete',
    timeline: 'timeline_scroll',
    roadmap: 'timeline_scroll',
    history: 'timeline_scroll',
    milestones: 'timeline_scroll',
    map: 'radar_map',
    radar: 'radar_map',
    globe: 'radar_map',
    geo: 'radar_map',
    network: 'radar_map',
  };

  // 6 True Film Grammars
  const MEDIUMS = ['kinetic', 'saas', 'desk', 'whiteboard', 'briefing', 'cinema'];
  const MEDIUM_ALIASES = {
    keynote: 'kinetic',
    editorial: 'desk',
    sketch: 'whiteboard',
    terminal: 'briefing',
    bento: 'saas',
    film: 'cinema',
    essay: 'cinema',
  };

  // Orthogonal Combinatorial Knobs
  const BG_MODES = [
    { id: 'studio_radial', label: 'Studio Radial' },
    { id: 'aurora_mesh', label: 'Aurora Mesh' },
    { id: 'iso_grid', label: 'Iso Grid 3D' },
    { id: 'topo_contours', label: 'Topo Contours' },
    { id: 'dot_matrix', label: 'Dot Matrix' },
    { id: 'archival_mat', label: 'Archival Mat' },
    { id: 'blueprint_cad', label: 'Blueprint CAD' },
    { id: 'clean_solid', label: 'Clean Solid' },
  ];

  const TRANSITIONS = [
    { id: 'ribbon_wipe', label: 'Ribbon Wipe' },
    { id: 'camera_glide', label: 'Camera Glide' },
    { id: 'zoom_through', label: 'Zoom Through' },
    { id: 'shutter_slices', label: 'Shutter Slices' },
    { id: 'iris_circle', label: 'Iris Circle' },
    { id: 'flip_3d', label: '3D Flip' },
    { id: 'glitch_cut', label: 'Glitch Cut' },
    { id: 'hard_cut', label: 'Hard Cut' },
  ];

  const TEXT_MOTIONS = [
    { id: 'spring_slam', label: 'Spring Slam' },
    { id: 'word_stagger', label: 'Word Stagger' },
    { id: 'scramble_decode', label: 'Scramble Decode' },
    { id: 'typewriter_caret', label: 'Typewriter' },
    { id: 'elastic_pop', label: 'Elastic Pop' },
    { id: 'glide_minimal', label: 'Glide Minimal' },
  ];

  const LENS_FINISHES = [
    { id: 'clean', label: 'Clean' },
    { id: 'cinema_bars', label: '2.39:1 Bars' },
    { id: 'crt_scanlines', label: 'CRT Scanlines' },
    { id: 'halftone_print', label: 'Halftone Print' },
    { id: 'film_grain', label: '35mm Grain' },
  ];

  const CAMERA_MODES = ['spring', 'snappy', 'drift'];
  const CALLOUT_MODES = ['highlighter', 'circle', 'magnifier', 'bracket'];

  const FONT_PAIRS = {
    editorial_serif: {
      id: 'editorial_serif',
      label: 'Instrument Serif + Inter',
      display: '"Instrument Serif", Georgia, "Times New Roman", serif',
      body: '"Inter", system-ui, -apple-system, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'normal',
    },
    grotesk_precision: {
      id: 'grotesk_precision',
      label: 'Space Grotesk + Inter',
      display: '"Space Grotesk", "Inter", system-ui, sans-serif',
      body: '"Inter", system-ui, -apple-system, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'normal',
    },
    hand_marker: {
      id: 'hand_marker',
      label: 'Caveat Marker + Space Grotesk',
      display: '"Caveat", "Comic Sans MS", cursive',
      body: '"Space Grotesk", "Inter", system-ui, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'normal',
    },
    mono_cad: {
      id: 'mono_cad',
      label: 'JetBrains Mono CAD',
      display: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      body: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'normal',
    },
    clean_inter: {
      id: 'clean_inter',
      label: 'Inter Tight + Mono',
      display: '"Inter", system-ui, -apple-system, sans-serif',
      body: '"Inter", system-ui, -apple-system, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'normal',
    },
    italic_press: {
      id: 'italic_press',
      label: 'Instrument Italic + Mono',
      display: '"Instrument Serif", Georgia, serif',
      body: '"Inter", system-ui, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
      displayStyle: 'italic',
    },
  };

  const DEFAULT_STYLES = {
    kinetic: {
      medium: 'kinetic',
      bg: '#0c0d11',
      surface: '#161922',
      ink: '#f5f7fb',
      muted: '#9aa3b5',
      accent: '#ff5a1f',
      stageInk: '#f5f7fb',
      stageMuted: '#9aa3b5',
      fontPair: 'grotesk_precision',
      camera: 'snappy',
      fpsFeel: 'smooth30',
      grain: 0.14,
      bgMode: 'dot_matrix',
      transition: 'ribbon_wipe',
      textMotion: 'spring_slam',
      finish: 'clean',
      polarity: 'dark',
    },
    saas: {
      medium: 'saas',
      bg: '#090b0f',
      surface: '#12161f',
      ink: '#f4f7fb',
      muted: '#8d99ae',
      accent: '#06b6d4',
      stageInk: '#f4f7fb',
      stageMuted: '#8d99ae',
      fontPair: 'clean_inter',
      camera: 'spring',
      fpsFeel: 'smooth30',
      grain: 0.08,
      bgMode: 'aurora_mesh',
      transition: 'zoom_through',
      textMotion: 'word_stagger',
      finish: 'clean',
      polarity: 'dark',
    },
    desk: {
      medium: 'desk',
      bg: '#1c1814',
      surface: '#f3ede1',
      ink: '#181512',
      muted: '#5d554a',
      accent: '#d9480f',
      stageInk: '#f6f1e8',
      stageMuted: '#b0a698',
      fontPair: 'editorial_serif',
      camera: 'spring',
      fpsFeel: 'smooth30',
      grain: 0.45,
      bgMode: 'archival_mat',
      transition: 'camera_glide',
      textMotion: 'glide_minimal',
      finish: 'halftone_print',
      polarity: 'light-card-dark-desk',
    },
    whiteboard: {
      medium: 'whiteboard',
      bg: '#13201b',
      surface: '#192a23',
      ink: '#f3efe3',
      muted: '#9ab0a3',
      accent: '#f0b429',
      stageInk: '#f3efe3',
      stageMuted: '#9ab0a3',
      fontPair: 'hand_marker',
      camera: 'drift',
      fpsFeel: 'stepped12',
      grain: 0.46,
      bgMode: 'clean_solid',
      transition: 'iris_circle',
      textMotion: 'elastic_pop',
      finish: 'clean',
      polarity: 'dark',
    },
    briefing: {
      medium: 'briefing',
      bg: '#080b0e',
      surface: '#0f141a',
      ink: '#e7f1ec',
      muted: '#73897f',
      accent: '#10b981',
      stageInk: '#e7f1ec',
      stageMuted: '#73897f',
      fontPair: 'mono_cad',
      camera: 'snappy',
      fpsFeel: 'smooth30',
      grain: 0.2,
      bgMode: 'blueprint_cad',
      transition: 'shutter_slices',
      textMotion: 'scramble_decode',
      finish: 'crt_scanlines',
      polarity: 'dark',
    },
    cinema: {
      medium: 'cinema',
      bg: '#0d0b0a',
      surface: '#191614',
      ink: '#f4eee4',
      muted: '#9e958a',
      accent: '#e09f3e',
      stageInk: '#f4eee4',
      stageMuted: '#9e958a',
      fontPair: 'italic_press',
      camera: 'drift',
      fpsFeel: 'smooth30',
      grain: 0.34,
      bgMode: 'topo_contours',
      transition: 'flip_3d',
      textMotion: 'glide_minimal',
      finish: 'cinema_bars',
      polarity: 'dark',
    },
  };
  // Legacy aliases point to canonical styles
  DEFAULT_STYLES.keynote = DEFAULT_STYLES.kinetic;
  DEFAULT_STYLES.editorial = DEFAULT_STYLES.desk;
  DEFAULT_STYLES.sketch = DEFAULT_STYLES.whiteboard;
  DEFAULT_STYLES.terminal = DEFAULT_STYLES.briefing;

  // 8 Named Smart Style Recipes (curated zero-slop combinations)
  const STYLE_RECIPES = [
    {
      id: 'vercel_bento',
      label: 'Vercel Bento Launch',
      style: Object.assign({}, DEFAULT_STYLES.saas, {
        bg: '#080a0e', surface: '#11151d', ink: '#f5f7fb', muted: '#8c97a9', accent: '#06b6d4',
        stageInk: '#f5f7fb', stageMuted: '#8c97a9', fontPair: 'clean_inter', camera: 'spring',
        bgMode: 'aurora_mesh', transition: 'zoom_through', textMotion: 'word_stagger', finish: 'clean', grain: 0.08,
      }),
    },
    {
      id: 'vox_osint',
      label: 'Vox OSINT Radar',
      style: Object.assign({}, DEFAULT_STYLES.desk, {
        bg: '#141715', surface: '#f2ece0', ink: '#181613', muted: '#5c554b', accent: '#e04f16',
        stageInk: '#f5f0e6', stageMuted: '#a6a194', fontPair: 'editorial_serif', camera: 'spring',
        bgMode: 'topo_contours', transition: 'camera_glide', textMotion: 'word_stagger', finish: 'halftone_print', grain: 0.38,
      }),
    },
    {
      id: 'fireship_glitch',
      label: 'Fireship Cyber Glitch',
      style: Object.assign({}, DEFAULT_STYLES.briefing, {
        bg: '#07090b', surface: '#101419', ink: '#ecfdf5', muted: '#748f82', accent: '#22c55e',
        stageInk: '#ecfdf5', stageMuted: '#748f82', fontPair: 'mono_cad', camera: 'snappy',
        bgMode: 'iso_grid', transition: 'glitch_cut', textMotion: 'scramble_decode', finish: 'crt_scanlines', grain: 0.22,
      }),
    },
    {
      id: 'chalk_academy',
      label: 'Chalkboard Academy',
      style: Object.assign({}, DEFAULT_STYLES.whiteboard, {
        bg: '#12211c', surface: '#182b24', ink: '#f4efe2', muted: '#97b0a2', accent: '#f0b429',
        stageInk: '#f4efe2', stageMuted: '#97b0a2', fontPair: 'hand_marker', camera: 'drift', fpsFeel: 'stepped12',
        bgMode: 'clean_solid', transition: 'iris_circle', textMotion: 'elastic_pop', finish: 'clean', grain: 0.44,
      }),
    },
    {
      id: 'a24_cinema',
      label: 'A24 Cinema Essay',
      style: Object.assign({}, DEFAULT_STYLES.cinema, {
        bg: '#0c0a09', surface: '#171412', ink: '#f4eee3', muted: '#9c9284', accent: '#d99b43',
        stageInk: '#f4eee3', stageMuted: '#9c9284', fontPair: 'italic_press', camera: 'drift',
        bgMode: 'studio_radial', transition: 'flip_3d', textMotion: 'glide_minimal', finish: 'cinema_bars', grain: 0.36,
      }),
    },
    {
      id: 'bloomberg_alpha',
      label: 'Bloomberg Alpha',
      style: Object.assign({}, DEFAULT_STYLES.briefing, {
        bg: '#070a0f', surface: '#0e141d', ink: '#f0f4f8', muted: '#8090a4', accent: '#f59e0b',
        stageInk: '#f0f4f8', stageMuted: '#8090a4', fontPair: 'grotesk_precision', camera: 'snappy',
        bgMode: 'dot_matrix', transition: 'shutter_slices', textMotion: 'typewriter_caret', finish: 'clean', grain: 0.12,
      }),
    },
    {
      id: 'poster_slam',
      label: 'Poster Slam',
      style: Object.assign({}, DEFAULT_STYLES.kinetic, {
        bg: '#0b0c10', surface: '#151821', ink: '#f6f8fc', muted: '#9aa4b6', accent: '#ff5a1f',
        stageInk: '#f6f8fc', stageMuted: '#9aa4b6', fontPair: 'grotesk_precision', camera: 'snappy',
        bgMode: 'dot_matrix', transition: 'ribbon_wipe', textMotion: 'spring_slam', finish: 'film_grain', grain: 0.24,
      }),
    },
    {
      id: 'blueprint_cad',
      label: 'Blueprint CAD',
      style: Object.assign({}, DEFAULT_STYLES.briefing, {
        bg: '#071422', surface: '#0c2036', ink: '#eaf4ff', muted: '#7fa1c2', accent: '#38bdf8',
        stageInk: '#eaf4ff', stageMuted: '#7fa1c2', fontPair: 'mono_cad', camera: 'snappy',
        bgMode: 'blueprint_cad', transition: 'shutter_slices', textMotion: 'scramble_decode', finish: 'clean', grain: 0.14,
      }),
    },
  ];

  let shuffleCounter = 1;
  function shuffleSmartCombo(currentStyle, seed) {
    const s = seed ?? (Date.now() + shuffleCounter++ * 997);
    let a = s >>> 0;
    const rand = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = (arr, avoid) => {
      const pool = arr.length > 1 && avoid ? arr.filter((x) => (x.id || x) !== avoid) : arr;
      const item = pool[Math.floor(rand() * pool.length)];
      return item.id || item;
    };
    const cur = currentStyle || DEFAULT_STYLES.kinetic;
    const accents = ['#ff5a1f', '#06b6d4', '#10b981', '#f59e0b', '#e04f16', '#38bdf8', '#e09f3e', '#f43f5e', '#84cc16'];
    const grammar = pick(MEDIUMS, cur.medium);
    const base = Object.assign({}, DEFAULT_STYLES[grammar]);
    base.bgMode = pick(BG_MODES, cur.bgMode);
    base.transition = pick(TRANSITIONS, cur.transition);
    base.textMotion = pick(TEXT_MOTIONS, cur.textMotion);
    base.finish = pick(LENS_FINISHES, cur.finish);
    base.fontPair = pick(Object.keys(FONT_PAIRS), cur.fontPair);
    base.camera = pick(CAMERA_MODES, cur.camera);
    base.accent = pick(accents, cur.accent);
    base.fpsFeel = grammar === 'whiteboard' ? 'stepped12' : 'smooth30';
    return normalizeStyle(base);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function normalizeMedium(m) {
    if (typeof m !== 'string') return 'kinetic';
    const k = m.trim().toLowerCase();
    if (MEDIUMS.includes(k)) return k;
    return MEDIUM_ALIASES[k] || 'kinetic';
  }

  function validId(list, raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    const k = raw.trim().toLowerCase();
    return list.some((x) => x.id === k) ? k : fallback;
  }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return { r: 16, g: 18, b: 23 };
    let h = hex.trim().replace(/^#/, '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return { r: 16, g: 18, b: 23 };
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lin = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function clampWords(str, maxWords) {
    if (str == null) return '';
    const words = String(str).trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
    if (words.length <= maxWords) return words.join(' ');
    return words.slice(0, maxWords).join(' ');
  }

  function normalizeVerb(raw, fallbackIdx) {
    if (typeof raw === 'string') {
      const k = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
      if (CANONICAL_VERBS.includes(k)) return k;
      if (VERB_ALIASES[k]) return VERB_ALIASES[k];
      for (const [alias, target] of Object.entries(VERB_ALIASES)) {
        if (k.includes(alias)) return target;
      }
    }
    return CANONICAL_VERBS[fallbackIdx % CANONICAL_VERBS.length];
  }

  const STOP_WORDS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'if', 'so', 'to', 'of', 'in', 'on', 'at', 'for',
    'by', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'this', 'that', 'with', 'from',
    'as', 'into', 'than', 'then', 'your', 'you', 'they', 'their', 'we', 'our', 'its', 'can',
    'will', 'just', 'only', 'very', 'more', 'most', 'have', 'has', 'had', 'do', 'does', 'did',
    'not', 'no', 'yes', 'every', 'all', 'about', 'what', 'when', 'where', 'why', 'how',
  ]);

  function pickTriggerWord(say, requested) {
    const tokens = String(say || '').trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return '';
    const clean = (w) => w.toLowerCase().replace(/[^a-z0-9%$]/g, '');
    if (requested) {
      const req = clean(requested);
      const exact = tokens.find((t) => clean(t) === req);
      if (exact) return exact.replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%.]+$/g, '');
      const partial = tokens.find((t) => req && clean(t).includes(req));
      if (partial) return partial.replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%.]+$/g, '');
    }
    const numTok = tokens.find((t) => /\d/.test(t));
    if (numTok) return numTok.replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%]+$/g, '');
    for (let i = Math.floor(tokens.length * 0.42); i < tokens.length; i++) {
      const c = clean(tokens[i]);
      if (c.length >= 4 && !STOP_WORDS.has(c)) {
        return tokens[i].replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%.]+$/g, '');
      }
    }
    return tokens[tokens.length - 1].replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%.]+$/g, '');
  }

  function sanitizeHex(val, fallback) {
    if (typeof val === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val.trim())) {
      const v = val.trim();
      if (v.length === 4) return '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
      return v.toLowerCase();
    }
    return fallback;
  }

  function normalizeStyle(rawStyle) {
    const requestedMedium = normalizeMedium(rawStyle && (rawStyle.grammar || rawStyle.medium));
    const base = Object.assign({}, DEFAULT_STYLES[requestedMedium]);
    if (!rawStyle || typeof rawStyle !== 'object') return base;

    base.bg = sanitizeHex(rawStyle.bg, base.bg);
    base.surface = sanitizeHex(rawStyle.surface, base.surface);
    base.ink = sanitizeHex(rawStyle.ink, base.ink);
    base.muted = sanitizeHex(rawStyle.muted, base.muted);
    base.accent = sanitizeHex(rawStyle.accent, base.accent);
    base.stageInk = sanitizeHex(rawStyle.stageInk, relativeLuminance(base.bg) > 0.45 ? '#141518' : '#f4f6fa');
    base.stageMuted = sanitizeHex(rawStyle.stageMuted, relativeLuminance(base.bg) > 0.45 ? '#555b66' : '#949cad');

    if (rawStyle.fontPair && FONT_PAIRS[rawStyle.fontPair]) base.fontPair = rawStyle.fontPair;
    if (rawStyle.camera && CAMERA_MODES.includes(rawStyle.camera)) base.camera = rawStyle.camera;
    if (rawStyle.fpsFeel === 'stepped12' || rawStyle.fpsFeel === 'smooth30') base.fpsFeel = rawStyle.fpsFeel;
    if (typeof rawStyle.grain === 'number' && isFinite(rawStyle.grain)) base.grain = clamp(rawStyle.grain, 0, 1);

    base.bgMode = validId(BG_MODES, rawStyle.bgMode, base.bgMode);
    base.transition = validId(TRANSITIONS, rawStyle.transition, base.transition);
    base.textMotion = validId(TEXT_MOTIONS, rawStyle.textMotion, base.textMotion);
    base.finish = validId(LENS_FINISHES, rawStyle.finish, base.finish);

    if (contrastRatio(base.surface, base.ink) < 4.5) {
      base.ink = relativeLuminance(base.surface) > 0.4 ? '#121316' : '#f4f6fa';
    }
    return base;
  }

  function firstNumber(value) {
    const found = String(value ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/);
    return found ? Number(found[0]) : 0;
  }

  // AI replies often use an emoji instead of a listed icon name.
  function pickIcon(icon, fallback) {
    return (SP.ACTORS && SP.ACTORS.includes(icon)) || SP.isEmoji(icon) ? icon : fallback;
  }

  function defaultSeries(fallback) {
    return Array.isArray(fallback) && fallback.length >= 2
      ? fallback.map((pt, i) => ({
          label: clampWords(pt.label || `P${i + 1}`, 3),
          value: isFinite(Number(pt.value)) ? Number(pt.value) : 0,
          highlight: Boolean(pt.highlight),
        }))
      : [
          { label: '0%', value: 12 },
          { label: '3%', value: 44 },
          { label: '6%', value: 78, highlight: true },
          { label: '9%', value: 64 },
          { label: '12%', value: 28 },
        ];
  }

  function normalizeScene(raw, idx, heals) {
    const s = raw && typeof raw === 'object' ? raw : { say: String(raw || '') };
    const id = s.id || `S${String(idx + 1).padStart(2, '0')}`;
    const rawVerb = s.verb || s.type || s.shot || s.mechanism || '';
    const verb = normalizeVerb(rawVerb, idx);
    if (rawVerb && verb !== String(rawVerb).trim().toLowerCase()) {
      heals.push(`${id}: mapped "${rawVerb}" -> "${verb}"`);
    }
    const say = String(s.say || s.narration || s.voice || s.text || 'Key point shown clearly on screen.').trim();
    const triggerWord = pickTriggerWord(say, s.triggerWord || s.trigger || s.cue);
    if (!s.triggerWord && !s.trigger) heals.push(`${id}: auto-selected trigger "${triggerWord}"`);
    const rawData = s.data && typeof s.data === 'object' ? s.data : {};
    const headline = clampWords(s.headline || s.title || rawData.headline || rawData.title || `Beat ${idx + 1}`, 10);
    const data = Object.assign({}, rawData);

    switch (verb) {
      case 'kinetic_slam': {
        if (Array.isArray(rawData.lines) && rawData.lines.length) {
          data.lines = rawData.lines.slice(0, 3).map((l) => clampWords(l, 8));
        } else {
          const parts = headline.split(/\s+/);
          const mid = Math.ceil(parts.length / 2);
          data.lines = parts.length > 2 ? [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')] : [headline];
        }
        data.accentWord = clampWords(rawData.accentWord || triggerWord, 3);
        data.sub = clampWords(rawData.sub || '', 12);
        data.bgMode = ['auto', 'accent', 'ink', 'bg'].includes(rawData.bgMode) ? rawData.bgMode : 'auto';
        break;
      }
      case 'counter_hero': {
        data.value = firstNumber(rawData.value ?? s.value);
        data.from = isFinite(Number(rawData.from ?? 0)) ? Number(rawData.from ?? 0) : 0;
        data.unit = clampWords(rawData.unit ?? s.unit ?? '', 3);
        data.prefix = String(rawData.prefix ?? '').slice(0, 4);
        data.sub = clampWords(rawData.sub || rawData.delta || '', 12);
        data.decimals = isFinite(Number(rawData.decimals)) ? clamp(Number(rawData.decimals), 0, 2) : (Number.isInteger(data.value) ? 0 : 1);
        data.sparkline = Array.isArray(rawData.sparkline) && rawData.sparkline.length >= 3
          ? rawData.sparkline.map((v) => Number(v) || 0).slice(0, 12)
          : [];
        break;
      }
      case 'quote_cutout': {
        data.quote = String(rawData.quote || say).trim().slice(0, 175);
        data.highlight = clampWords(rawData.highlight || triggerWord, 6);
        data.source = clampWords(rawData.source || '', 4);
        data.role = clampWords(rawData.role || rawData.meta || '', 4);
        break;
      }
      case 'chat_exchange': {
        data.messages = Array.isArray(rawData.messages) && rawData.messages.length >= 2
          ? rawData.messages.slice(0, 3).map((m) => ({
              from: m.from === 'ai' ? 'ai' : 'user',
              name: clampWords(m.name || (m.from === 'ai' ? 'Assistant' : 'You'), 2),
              text: String(m.text || '').slice(0, 110),
            }))
          : [
              { from: 'user', name: 'You', text: 'Make a 30s animated explainer about batteries.' },
              { from: 'ai', name: 'Assistant', text: 'Writing 1,240 lines of timed React code…' },
              { from: 'user', name: 'System', text: 'Free usage limit reached. 0 MP4 saved.' },
            ];
        break;
      }
      case 'bento_grid': {
        data.tiles = Array.isArray(rawData.tiles) && rawData.tiles.length >= 2
          ? rawData.tiles.slice(0, 5).map((t) => ({
              title: clampWords(t.title || 'Metric', 3),
              value: clampWords(t.value || '', 3),
              sub: String(t.sub || '').slice(0, 48),
              icon: pickIcon(t.icon, 'bolt'),
              highlight: Boolean(t.highlight),
            }))
          : [
              { title: 'Edge Cache', value: '18 ms', sub: 'Served from nearest city', icon: 'bolt', highlight: true },
              { title: 'Hit Ratio', value: '94%', sub: 'Zero origin round-trips', icon: 'target' },
              { title: 'Regions', value: '42', sub: 'Global PoP coverage', icon: 'compass' },
              { title: 'Cold Starts', value: '0', sub: 'Always warm isolate', icon: 'shield' },
            ];
        break;
      }
      case 'code_diff': {
        data.file = String(rawData.file || 'cache.config.ts').slice(0, 42);
        data.lang = clampWords(rawData.lang || 'ts', 2);
        data.badge = clampWords(rawData.badge || '', 3);
        data.lines = Array.isArray(rawData.lines) && rawData.lines.length >= 2
          ? rawData.lines.slice(0, 9).map((l) => ({
              type: ['del', 'add', 'ctx'].includes(l.type) ? l.type : 'ctx',
              text: String(l.text || '').slice(0, 62),
            }))
          : [
              { type: 'ctx', text: 'export async function handle(req) {' },
              { type: 'del', text: '  const res = await db.query(req.url); // 148ms' },
              { type: 'del', text: '  return new Response(JSON.stringify(res));' },
              { type: 'add', text: '  const hit = await edge.match(req.url);' },
              { type: 'add', text: '  if (hit) return hit; // 18ms global edge' },
              { type: 'add', text: '  return edge.putAndSend(req, await db.query(req.url));' },
              { type: 'ctx', text: '}' },
            ];
        break;
      }
      case 'search_bar_type': {
        data.query = String(rawData.query || 'why is my api slow at scale').slice(0, 56);
        data.engine = clampWords(rawData.engine || 'Search', 2);
        data.results = Array.isArray(rawData.results) && rawData.results.length >= 1
          ? rawData.results.slice(0, 3).map((r) => ({
              title: String(r.title || 'Result').slice(0, 52),
              url: String(r.url || 'docs.example.com').slice(0, 38),
              meta: String(r.meta || '').slice(0, 48),
            }))
          : [
              { title: 'Origin database sits 9,200 km away', url: 'perf.guide/latency', meta: 'Round-trip floor ~148 ms per request' },
              { title: 'Edge cache hits cut 88% of wait time', url: 'perf.guide/edge-cache', meta: 'Median global response drops to 18 ms' },
              { title: 'Cache invalidation takes < 150 ms', url: 'perf.guide/purge', meta: 'Instant tag-based purges worldwide' },
            ];
        break;
      }
      case 'card_stack_3d': {
        data.cards = Array.isArray(rawData.cards) && rawData.cards.length >= 2
          ? rawData.cards.slice(0, 4).map((c) => ({
              kicker: clampWords(c.kicker || 'STEP', 3),
              title: clampWords(c.title || 'Key point', 5),
              body: String(c.body || '').slice(0, 96),
              stat: clampWords(c.stat || '', 3),
              icon: pickIcon(c.icon, 'star4'),
            }))
          : [
              { kicker: '01 · INPUT', title: 'One short prompt', body: 'Describe the idea once without writing animation code.', stat: '120 tok', icon: 'chat' },
              { kicker: '02 · MIX', title: 'Pick grammar & world', body: 'Combine 6 film grammars, 8 worlds, and 8 cuts.', stat: '11,520', icon: 'compass' },
              { kicker: '03 · RENDER', title: 'Export locked 30fps', body: 'Zero dropped frames via WebCodecs virtual clock.', stat: '1080p', icon: 'film' },
            ];
        break;
      }
      case 'line_chart': {
        data.unit = clampWords(rawData.unit || 'Index', 4);
        data.source = clampWords(rawData.source || 'Illustrative trend', 5);
        data.series = defaultSeries(rawData.series);
        data.pinIndex = isFinite(Number(rawData.pinIndex))
          ? clamp(Math.round(Number(rawData.pinIndex)), 0, data.series.length - 1)
          : Math.max(0, data.series.length - 2);
        data.pinText = clampWords(rawData.pinText || 'Peak point', 3);
        break;
      }
      case 'bar_race': {
        data.unit = clampWords(rawData.unit || '%', 3);
        data.orientation = rawData.orientation === 'vertical' ? 'vertical' : 'horizontal';
        data.series = defaultSeries(rawData.series || [
          { label: '24h early', value: 0.2 },
          { label: '12h prior', value: 1.1 },
          { label: 'Airport kiosk', value: 3.4 },
          { label: 'Last at gate', value: 6.8, highlight: true },
        ]);
        break;
      }
      case 'donut_split': {
        const segs = Array.isArray(rawData.segments) && rawData.segments.length >= 2
          ? rawData.segments.slice(0, 5).map((g) => ({
              label: clampWords(g.label || 'Part', 3),
              value: Math.max(0.1, Number(g.value) || 1),
              highlight: Boolean(g.highlight),
            }))
          : [
              { label: 'Still trapped', value: 64, highlight: true },
              { label: 'Actually used', value: 4 },
              { label: 'Empty', value: 32 },
            ];
        data.segments = segs;
        data.centerBig = clampWords(rawData.centerBig || `${Math.round(segs[0].value)}%`, 2);
        data.centerSub = clampWords(rawData.centerSub || segs[0].label, 3);
        break;
      }
      case 'versus_split': {
        data.leftLabel = clampWords(rawData.leftLabel || 'Old Way', 3);
        data.rightLabel = clampWords(rawData.rightLabel || 'New Way', 3);
        data.leftValue = clampWords(rawData.leftValue || 'Before', 3);
        data.rightValue = clampWords(rawData.rightValue || 'After', 3);
        data.leftSub = clampWords(rawData.leftSub || '', 4);
        data.rightSub = clampWords(rawData.rightSub || '', 4);
        data.winner = rawData.winner === 'left' ? 'left' : 'right';
        data.badge = clampWords(rawData.badge || '', 3);
        break;
      }
      case 'funnel_conversion': {
        data.unit = clampWords(rawData.unit || 'Users', 3);
        data.steps = Array.isArray(rawData.steps) && rawData.steps.length >= 2
          ? rawData.steps.slice(0, 5).map((st) => ({
              label: clampWords(st.label || 'Step', 3),
              value: Math.max(0, Number(st.value) || 0),
              pct: clampWords(st.pct || '', 2),
              highlight: Boolean(st.highlight),
            }))
          : [
              { label: 'Impressions', value: 10000, pct: '100%' },
              { label: 'Clicked', value: 2400, pct: '24%' },
              { label: 'Signed up', value: 680, pct: '6.8%' },
              { label: 'Exported MP4', value: 490, pct: '4.9%', highlight: true },
            ];
        break;
      }
      case 'heatmap_matrix': {
        data.rows = isFinite(Number(rawData.rows)) ? clamp(Math.round(Number(rawData.rows)), 4, 8) : 5;
        data.cols = isFinite(Number(rawData.cols)) ? clamp(Math.round(Number(rawData.cols)), 6, 16) : 12;
        data.label = clampWords(rawData.label || 'Signal density', 4);
        data.badge = clampWords(rawData.badge || 'Peak cluster', 3);
        data.seed = isFinite(Number(rawData.seed)) ? Number(rawData.seed) : 42;
        data.highPct = isFinite(Number(rawData.highPct)) ? clamp(Number(rawData.highPct), 10, 95) : 78;
        break;
      }
      case 'device_spotlight': {
        data.chrome = ['browser', 'terminal', 'phone'].includes(rawData.chrome) ? rawData.chrome : 'browser';
        data.url = String(rawData.url || 'session.local/log').slice(0, 42);
        data.docTitle = clampWords(rawData.docTitle || 'Reference filing', 4);
        data.docSubtitle = clampWords(rawData.docSubtitle || 'Excerpt view', 5);
        data.docLines = Array.isArray(rawData.docLines) && rawData.docLines.length
          ? rawData.docLines.slice(0, 6).map((l) => String(l).slice(0, 72))
          : [
              'Turn 1: Write 1,140 lines of timed React geometry',
              'Turn 2: Fix overlapped headline -> rewrite 380 lines',
              'Turn 3: Usage limit reached (0 MP4 saved)',
            ];
        data.highlightLine = isFinite(Number(rawData.highlightLine)) ? clamp(Math.round(Number(rawData.highlightLine)), 0, data.docLines.length - 1) : 1;
        data.callout = CALLOUT_MODES.includes(rawData.callout) ? rawData.callout : 'highlighter';
        data.focusRect = Array.isArray(rawData.focusRect) && rawData.focusRect.length === 4
          ? rawData.focusRect.map((v, i) => clamp(Number(v) || 0, 0, i < 2 ? 0.92 : 1))
          : [0.05, 0.36, 0.9, 0.24];
        data.badge = clampWords(rawData.badge || 'Key line', 3);
        data.frame = rawData.frame === 'window' ? 'window' : 'full';
        data.credit = clampWords(rawData.credit || '', 8);
        break;
      }
      case 'desk_collage': {
        data.items = Array.isArray(rawData.items) && rawData.items.length >= 2
          ? rawData.items.slice(0, 3).map((it) => ({
              title: clampWords(it.title || 'Exhibit', 4),
              text: String(it.text || '').slice(0, 120),
              highlight: clampWords(it.highlight || '', 5),
            }))
          : [
              { title: '14 CFR Part 250', text: 'Overbooking is legally permitted on scheduled passenger flights.', highlight: 'legally permitted' },
              { title: 'Gate Notice · 14B', text: 'Volunteers sought before involuntary boarding denial begins.', highlight: 'involuntary boarding' },
            ];
        break;
      }
      case 'social_card': {
        data.author = clampWords(rawData.author || 'Alex Rivera', 3);
        data.handle = String(rawData.handle || '@alexbuilds').slice(0, 28);
        data.platform = clampWords(rawData.platform || 'Post', 2);
        data.text = String(rawData.text || say).slice(0, 190);
        data.highlight = clampWords(rawData.highlight || triggerWord, 6);
        data.metrics = clampWords(rawData.metrics || '', 6);
        data.time = clampWords(rawData.time || '2h ago', 3);
        break;
      }
      case 'split_slider': {
        data.beforeLabel = clampWords(rawData.beforeLabel || 'BEFORE', 2);
        data.afterLabel = clampWords(rawData.afterLabel || 'AFTER', 2);
        data.beforeBig = clampWords(rawData.beforeBig || 'Before', 3);
        data.afterBig = clampWords(rawData.afterBig || 'After', 3);
        data.beforeSub = clampWords(rawData.beforeSub || '', 4);
        data.afterSub = clampWords(rawData.afterSub || '', 4);
        data.badge = clampWords(rawData.badge || '', 3);
        break;
      }
      case 'custom_stage': {
        const actors = Array.isArray(rawData.actors) && rawData.actors.length
          ? rawData.actors.slice(0, 18).map((a, i) => ({
              id: String(a.id || `a${i + 1}`),
              icon: pickIcon(a.icon, 'document'),
              label: clampWords(a.label || '', 3),
              x: isFinite(Number(a.x)) ? clamp(Number(a.x), 8, 92) : 20 + (i % 4) * 20,
              y: isFinite(Number(a.y)) ? clamp(Number(a.y), 14, 86) : 50,
              size: isFinite(Number(a.size)) ? clamp(Number(a.size), 38, 175) : 92,
              tone: ['ink', 'accent', 'muted', 'ok'].includes(a.tone) ? a.tone : 'ink',
              enter: ['pop', 'drop', 'draw', 'fade'].includes(a.enter) ? a.enter : 'pop',
              onTrigger: ['none', 'pulse', 'shake', 'dim', 'glow'].includes(a.onTrigger) ? a.onTrigger : 'pulse',
            }))
          : [
              { id: 'a1', icon: 'chat', label: 'Prompt', x: 18, y: 50, size: 108, tone: 'ink', enter: 'pop', onTrigger: 'none' },
              { id: 'a2', icon: 'document', label: 'Blueprint', x: 40, y: 50, size: 108, tone: 'accent', enter: 'pop', onTrigger: 'pulse' },
              { id: 'a3', icon: 'browser', label: 'Canvas', x: 62, y: 50, size: 108, tone: 'ink', enter: 'pop', onTrigger: 'none' },
              { id: 'a4', icon: 'film', label: 'MP4', x: 82, y: 50, size: 108, tone: 'ok', enter: 'pop', onTrigger: 'glow' },
            ];
        const links = Array.isArray(rawData.links)
          ? rawData.links.slice(0, 14).map((l) => ({
              from: String(l.from || ''),
              to: String(l.to || ''),
              label: clampWords(l.label || '', 3),
              dashed: Boolean(l.dashed),
            }))
          : [];
        data.caption = clampWords(rawData.caption || '', 14);
        data.actors = actors;
        data.links = links;
        break;
      }
      case 'spatial_map': {
        data.nodes = Array.isArray(rawData.nodes) && rawData.nodes.length >= 2
          ? rawData.nodes.slice(0, 5).map((n) => clampWords(n, 3))
          : ['Inside coat', 'Ions unfreeze', 'Warm first', 'Safe charge'];
        data.badge = clampWords(rawData.badge || 'Flow locked', 3);
        break;
      }
      case 'funnel_bottleneck': {
        data.sourceLabel = clampWords(rawData.sourceLabel || 'Input', 2);
        data.gateLabel = clampWords(rawData.gateLabel || 'Limit', 2);
        data.outLabel = clampWords(rawData.outLabel || 'Output', 2);
        data.pressure = isFinite(Number(rawData.pressure)) ? clamp(Number(rawData.pressure), 0.2, 1) : 0.86;
        data.badge = clampWords(rawData.badge || 'Backed up', 3);
        break;
      }
      case 'balance_scale': {
        data.leftLabel = clampWords(rawData.leftLabel || 'Option A', 3);
        data.rightLabel = clampWords(rawData.rightLabel || 'Option B', 3);
        data.leftWeight = clampWords(rawData.leftWeight || 'High cost', 3);
        data.rightWeight = clampWords(rawData.rightWeight || 'Low cost', 3);
        data.tilt = rawData.tilt === 'right' || rawData.tilt === 1 ? 1 : -1;
        data.badge = clampWords(rawData.badge || 'Weighs more', 3);
        break;
      }
      case 'meter_deplete': {
        data.total = isFinite(Number(rawData.total)) ? clamp(Math.round(Number(rawData.total)), 0, 16) : 0;
        data.left = isFinite(Number(rawData.left)) ? clamp(Math.round(Number(rawData.left)), 0, data.total) : 0;
        data.label = clampWords(rawData.label || (data.total ? 'left' : 'Capacity'), data.total ? 7 : 3);
        data.unit = clampWords(rawData.unit || (data.total ? '' : 'left'), 2);
        data.startPct = isFinite(Number(rawData.startPct)) ? clamp(Number(rawData.startPct), 10, 100) : 100;
        data.endPct = isFinite(Number(rawData.endPct)) ? clamp(Number(rawData.endPct), 0, 100) : 8;
        data.blocks = isFinite(Number(rawData.blocks)) ? clamp(Math.round(Number(rawData.blocks)), 5, 14) : 10;
        data.badge = clampWords(rawData.badge || 'Limit hit', 3);
        break;
      }
      case 'timeline_scroll': {
        data.events = Array.isArray(rawData.events) && rawData.events.length >= 2
          ? rawData.events.slice(0, 5).map((ev) => ({
              date: clampWords(ev.date || '', 3),
              label: clampWords(ev.label || 'Milestone', 5),
              sub: clampWords(ev.sub || '', 18),
              highlight: Boolean(ev.highlight),
            }))
          : [
              { date: '2023', label: 'Raw Prompts', sub: 'Copy-paste code snippets' },
              { date: '2024', label: 'AI Sandboxes', sub: 'Slow cloud previews' },
              { date: '2025', label: 'Quota Walls', sub: 'Rewrites drain limits' },
              { date: '2027', label: 'Blueprints', sub: 'Compact JSON + local MP4', highlight: true },
            ];
        break;
      }
      case 'radar_map': {
        data.hubLabel = clampWords(rawData.hubLabel || 'Origin', 2);
        data.badge = clampWords(rawData.badge || '', 3);
        data.nodes = Array.isArray(rawData.nodes) && rawData.nodes.length >= 2
          ? rawData.nodes.slice(0, 6).map((n, i) => ({
              label: clampWords(n.label || `N${i + 1}`, 2),
              x: isFinite(Number(n.x)) ? clamp(Number(n.x), 12, 88) : 20 + i * 14,
              y: isFinite(Number(n.y)) ? clamp(Number(n.y), 18, 82) : 30 + (i % 2) * 35,
              ms: clampWords(n.ms || '', 2),
              active: Boolean(n.active),
            }))
          : [
              { label: 'NYC', x: 24, y: 38, ms: '14 ms', active: true },
              { label: 'LON', x: 48, y: 28, ms: '18 ms', active: true },
              { label: 'TYO', x: 80, y: 40, ms: '22 ms', active: true },
              { label: 'SYD', x: 78, y: 74, ms: '26 ms' },
              { label: 'SAO', x: 30, y: 72, ms: '29 ms' },
            ];
        break;
      }
    }

    const tag = clampWords(s.tag || rawData.tag || '', 3);
    const transition = s.transition && TRANSITIONS.some((t) => t.id === s.transition) ? s.transition : 'auto';
    return {
      id,
      verb,
      headline,
      tag,
      say,
      triggerWord,
      transition,
      data,
      imageDataUrl: typeof s.imageDataUrl === 'string' && s.imageDataUrl.startsWith('data:') ? s.imageDataUrl : null,
      imageName: s.imageName || null,
    };
  }

  function stripJsonCommentsAndTrailingCommas(input) {
    let out = '';
    let inStr = false;
    let esc = false;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      const next = input[i + 1];
      if (inStr) {
        out += ch;
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') {
          inStr = true;
          out += ch;
        } else if (ch === '/' && next === '/') {
          while (i < input.length && input[i] !== '\n') i++;
          out += '\n';
        } else if (ch === '/' && next === '*') {
          i += 2;
          while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) i++;
          i++;
        } else {
          out += ch;
        }
      }
    }
    return out.replace(/,\s*([}\]])/g, '$1');
  }

  function extractJsonBlock(raw) {
    let s = String(raw || '').trim();
    s = s.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
    const fenced = s.match(/```(?:json|JSON|js|javascript)?\s*([\s\S]*?)```/);
    if (fenced) s = fenced[1].trim();
    const firstObj = s.indexOf('{');
    const firstArr = s.indexOf('[');
    let start = -1;
    let openCh = '{';
    let closeCh = '}';
    if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) start = firstObj;
    else if (firstArr !== -1) { start = firstArr; openCh = '['; closeCh = ']'; }
    if (start === -1) return null;
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < s.length; i++) {
      const ch = s[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === openCh) depth++;
        else if (ch === closeCh) {
          depth--;
          if (depth === 0) return s.slice(start, i + 1);
        }
      }
    }
    return s.slice(start);
  }

  function parseLooseBlueprint(rawText) {
    const heals = [];
    const block = extractJsonBlock(rawText);
    if (!block) return { ok: false, error: 'No JSON object or array found in pasted reply.', heals };
    const cleaned = stripJsonCommentsAndTrailingCommas(block);
    if (cleaned !== block) heals.push('Cleaned comments or trailing commas');

    let parsed;
    try { parsed = JSON.parse(cleaned); } catch (err) {
      return { ok: false, error: 'JSON syntax error after healing: ' + err.message, heals };
    }

    let rawObj = parsed;
    if (Array.isArray(parsed)) {
      rawObj = { title: 'Imported explainer', scenes: parsed };
      heals.push('Wrapped scene array into project object');
    }
    const rawScenes = rawObj.scenes || rawObj.beats || rawObj.slides || [];
    if (!Array.isArray(rawScenes) || !rawScenes.length) {
      return { ok: false, error: 'Blueprint contains no "scenes" array.', heals };
    }

    const project = {
      schema: 'sceneprint/v3',
      title: clampWords(rawObj.title || rawObj.name || 'Untitled explainer', 8),
      aspect: rawObj.aspect === '9:16' ? '9:16' : '16:9',
      captions: rawObj.captions !== false,
      style: normalizeStyle(rawObj.style || rawObj.style_dna || rawObj.styleDNA),
      scenes: rawScenes.slice(0, 12).map((sc, i) => normalizeScene(sc, i, heals)),
    };
    return { ok: true, project, heals };
  }

  function lintBlueprint(project) {
    const warnings = [];
    const errors = [];
    if (!project || !Array.isArray(project.scenes) || project.scenes.length === 0) {
      return { pass: false, errors: ['Project has zero scenes.'], warnings };
    }
    const verbsUsed = new Set(project.scenes.map((s) => s.verb));
    if (project.scenes.length >= 4 && verbsUsed.size < 3) {
      warnings.push('Variety: Use at least 3 distinct shot types across 4+ scenes.');
    }
    const cr = contrastRatio(project.style.surface, project.style.ink);
    if (cr < 4.5) errors.push(`Low card contrast (${cr.toFixed(1)}:1 < 4.5:1 WCAG AA).`);
    project.scenes.forEach((sc, i) => {
      const sWords = String(sc.say || '').trim().split(/\s+/).filter(Boolean).length;
      if (sWords > 24) warnings.push(`${sc.id}: Spoken line is long (${sWords}w). Aim for <= 16w.`);
      if (!sc.triggerWord) warnings.push(`${sc.id}: Missing trigger word.`);
      if (i > 0 && project.scenes[i - 1].verb === sc.verb && sc.verb !== 'device_spotlight' && sc.verb !== 'custom_stage') {
        warnings.push(`${sc.id}: Repeats "${sc.verb}" back-to-back.`);
      }
    });
    return {
      pass: errors.length === 0,
      errors,
      warnings,
      contrastRatio: cr,
      uniqueVerbs: verbsUsed.size,
      totalScenes: project.scenes.length,
    };
  }

  function estimateTokens(text) {
    return Math.max(1, Math.round(String(text || '').length / 4));
  }

  function projectBlueprintJson(project, stripMedia) {
    const st = project.style;
    const clean = {
      schema: 'sceneprint/v3',
      title: project.title,
      aspect: project.aspect,
      style: {
        medium: st.medium,
        bgMode: st.bgMode,
        transition: st.transition,
        textMotion: st.textMotion,
        finish: st.finish,
        bg: st.bg,
        surface: st.surface,
        ink: st.ink,
        muted: st.muted,
        accent: st.accent,
        fontPair: st.fontPair,
        camera: st.camera,
        fpsFeel: st.fpsFeel,
      },
      scenes: project.scenes.map((s) => {
        const out = { id: s.id, verb: s.verb, headline: s.headline, tag: s.tag, say: s.say, triggerWord: s.triggerWord, data: s.data };
        if (s.transition && s.transition !== 'auto') out.transition = s.transition;
        if (!stripMedia && s.imageDataUrl) out.imageDataUrl = s.imageDataUrl;
        return out;
      }),
    };
    return JSON.stringify(clean, null, 2);
  }

  function buildPromptForExternalAI({ topic, targetSec, attachedStyle }) {
    const beats = targetSec === 60 ? 8 : targetSec === 45 ? 6 : 5;
    const styleBlock = attachedStyle
      ? JSON.stringify({
          medium: attachedStyle.medium,
          bgMode: attachedStyle.bgMode,
          transition: attachedStyle.transition,
          textMotion: attachedStyle.textMotion,
          finish: attachedStyle.finish,
          bg: attachedStyle.bg,
          surface: attachedStyle.surface,
          ink: attachedStyle.ink,
          muted: attachedStyle.muted,
          accent: attachedStyle.accent,
          fontPair: attachedStyle.fontPair,
          camera: attachedStyle.camera,
          fpsFeel: attachedStyle.fpsFeel,
        })
      : `{ "medium": "kinetic|saas|desk|whiteboard|briefing|cinema", "bgMode": "studio_radial|aurora_mesh|iso_grid|topo_contours|dot_matrix|archival_mat|blueprint_cad|clean_solid", "transition": "ribbon_wipe|camera_glide|zoom_through|shutter_slices|iris_circle|flip_3d|glitch_cut|hard_cut", "textMotion": "spring_slam|word_stagger|scramble_decode|typewriter_caret|elastic_pop|glide_minimal", "finish": "clean|cinema_bars|crt_scanlines|halftone_print|film_grain" }`;

    const styleNote = attachedStyle
      ? `LOCKED STYLE DNA (extracted locally from my attached image — keep these exact values):\n  "style": ${styleBlock},`
      : `"style": ${styleBlock}, // Pick the film grammar + combinatorial look matching the story.`;

    const iconList = (SP.ACTORS || []).join(', ');
    return `You are a creative motion-graphics film director. Reply with ONE code block of valid JSON for ScenePrint v3. No other text, no React code.

TOPIC / SOURCE:
${(topic || 'Explain why edge caching cuts API latency 88%').trim()}

FACT RULES:
- Use only facts and numbers from the source above. Never invent a number, date, quote or chart point.
- If the source has too few numbers for a chart, pick another shot type.

FILM RULES:
- Exactly ${beats} scenes (~${targetSec}s total).
- Open Beat 1 with tension, a striking number, or a visual surprise — never a greeting.
- Mix shot types across Hooks, Modern, Charts, Proof, and Diagrams. NEVER repeat a shot type back-to-back.
- Optional per-scene "transition" override: any of the 8 cut types.
- Every "say" line: natural spoken English, 1 idea, max 16 words.
- "triggerWord": ONE exact word from "say" where the animation hits.

25 AVAILABLE SHOT TYPES ("verb" + "data" keys):
- Hooks:
  1. kinetic_slam: { lines: [1-2 punchy lines], accentWord, sub, bgMode: "auto|accent|ink|bg" }
  2. counter_hero: { from, value, prefix, unit, sub, sparkline: [only if the source lists the values] }
  3. quote_cutout: { quote, highlight, source, role }
  4. chat_exchange: { messages: [{ from: "user|ai", name, text }] }
- Modern:
  5. bento_grid: { tiles: [{ title, value, sub, icon, highlight }] } (2-5 tiles)
  6. code_diff: { file, lang, badge, lines: [{ type: "ctx|del|add", text }] }
  7. search_bar_type: { query, engine, results: [{ title, url, meta }] }
  8. card_stack_3d: { cards: [{ kicker, title, body, stat, icon }] }
- Charts:
  9. line_chart: { unit, source, series: [{ label, value }], pinIndex, pinText }
  10. bar_race: { unit, orientation: "horizontal|vertical", series: [{ label, value, highlight }] }
  11. donut_split: { centerBig, centerSub, segments: [{ label, value, highlight }] }
  12. versus_split: { leftLabel, leftValue, leftSub, rightLabel, rightValue, rightSub, winner: "left|right", badge }
  13. funnel_conversion: { unit, steps: [{ label, value, pct, highlight }] }
  14. heatmap_matrix: { rows, cols, label, badge, highPct }
- Proof:
  15. device_spotlight: { chrome: "browser|terminal|phone", url, docTitle, docSubtitle, docLines: [3 lines], highlightLine, callout: "highlighter|circle|magnifier|bracket", badge }
  16. desk_collage: { items: [{ title, text, highlight }] }
  17. social_card: { author, handle, platform, text, highlight, metrics, time }
  18. split_slider: { beforeLabel, afterLabel, beforeBig, afterBig, beforeSub, afterSub, badge }
- Diagrams:
  19. custom_stage: { caption, actors: [{ id, icon, label, x: 10..90, y: 18..82, size: 55..130, tone: "ink|accent|muted|ok", enter: "pop|drop", onTrigger: "pulse|shake|dim|glow" }], links: [{ from, to, label }] }
      48 Icons: ${iconList}
  20. spatial_map: { nodes: [3-4 short labels], badge }
  21. funnel_bottleneck: { sourceLabel, gateLabel, outLabel, pressure: 0.3..1, badge }
  22. balance_scale: { leftLabel, rightLabel, leftWeight, rightWeight, tilt: -1|1, badge }
  23. meter_deplete: { label, unit, startPct, endPct, badge } or, to switch real things off one by one: { total, left, unit: "instruments", label: "still on" }
  24. timeline_scroll: { events: [{ date, label, sub, highlight }] }
  25. radar_map: { hubLabel, badge, nodes: [{ label, x: 15..85, y: 20..80, ms, active }] }

OUTPUT JSON:
{
  "title": "Short title",
  ${styleNote}
  "scenes": [
    { "id": "S01", "verb": "...", "headline": "Short headline", "tag": "1-2 words", "say": "...", "triggerWord": "...", "data": { ... } }
  ]
}`;
  }

  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encodeShareHash(project) {
    const payload = projectBlueprintJson(project, true);
    const rawBytes = new TextEncoder().encode(payload);
    if (typeof CompressionStream === 'function') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return '#z=' + bytesToBase64Url(new Uint8Array(buf));
      } catch (_) {}
    }
    return '#v=' + bytesToBase64Url(rawBytes);
  }

  async function decodeShareHash(hash) {
    if (!hash) return null;
    if (hash.startsWith('#z=') && typeof DecompressionStream === 'function') {
      try {
        const bytes = base64UrlToBytes(hash.slice(3));
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(bytes);
        writer.close();
        const text = await new Response(ds.readable).text();
        return parseLooseBlueprint(text);
      } catch (_) { return null; }
    }
    if (hash.startsWith('#v=')) {
      try {
        const bytes = base64UrlToBytes(hash.slice(3));
        const text = new TextDecoder().decode(bytes);
        return parseLooseBlueprint(text);
      } catch (_) { return null; }
    }
    return null;
  }

  SP.CANONICAL_VERBS = CANONICAL_VERBS;
  SP.SHOT_CATEGORIES = SHOT_CATEGORIES;
  SP.MEDIUMS = MEDIUMS;
  SP.BG_MODES = BG_MODES;
  SP.TRANSITIONS = TRANSITIONS;
  SP.TEXT_MOTIONS = TEXT_MOTIONS;
  SP.LENS_FINISHES = LENS_FINISHES;
  SP.STYLE_RECIPES = STYLE_RECIPES;
  SP.CAMERA_MODES = CAMERA_MODES;
  SP.CALLOUT_MODES = CALLOUT_MODES;
  SP.FONT_PAIRS = FONT_PAIRS;
  SP.DEFAULT_STYLES = DEFAULT_STYLES;
  SP.normalizeMedium = normalizeMedium;
  SP.shuffleSmartCombo = shuffleSmartCombo;
  SP.clamp = clamp;
  SP.hexToRgb = hexToRgb;
  SP.relativeLuminance = relativeLuminance;
  SP.contrastRatio = contrastRatio;
  SP.normalizeStyle = normalizeStyle;
  SP.normalizeScene = normalizeScene;
  SP.parseLooseBlueprint = parseLooseBlueprint;
  SP.lintBlueprint = lintBlueprint;
  SP.estimateTokens = estimateTokens;
  SP.projectBlueprintJson = projectBlueprintJson;
  SP.buildPromptForExternalAI = buildPromptForExternalAI;
  SP.encodeShareHash = encodeShareHash;
  SP.decodeShareHash = decodeShareHash;
  SP.pickTriggerWord = pickTriggerWord;
})(window);
