/* ScenePrint v3.2 — Guided 4-Step Studio Workbench Controller
 * Flow: 1 · SCRIPT -> 2 · STYLE -> 3 · VOICE & SOUND -> 4 · EXPORT MP4
 * Right Inspector is 100% dedicated to the Active Scene (script, cue word, shot type & data).
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  const SHOT_ICON_SVGS = {
    kinetic_slam: '<path d="M3 5h12M3 9h8M3 13h11"/>',
    counter_hero: '<path d="M3 13l4-4 3 3 5-6"/><path d="M12 6h3v3"/>',
    quote_cutout: '<path d="M4 6h4v4H4zM10 6h4v4h-4zM6 10l-1 3M12 10l-1 3"/>',
    chat_exchange: '<path d="M3 4h9v5H6l-3 2V4zM7 11h8v4h-2l-2 1.5V15H7v-4z"/>',
    bento_grid: '<rect x="2" y="2.5" width="6" height="13" rx="1"/><rect x="10" y="2.5" width="6" height="5.5" rx="1"/><rect x="10" y="10" width="6" height="5.5" rx="1"/>',
    code_diff: '<path d="M3 5h12M3 9h8M3 13h10M13 8v4M11 10h4"/>',
    search_bar_type: '<circle cx="8" cy="8.5" r="4"/><path d="M11 11.5l3.5 3.5"/>',
    card_stack_3d: '<rect x="2.5" y="4.5" width="9" height="10" rx="1"/><path d="M6 3h7.5a1 1 0 0 1 1 1v8"/>',
    line_chart: '<path d="M2 14h14M3 12l4-4 3 2 5-6"/>',
    bar_race: '<path d="M3 4h11M3 8.5h7M3 13h13"/>',
    donut_split: '<circle cx="9" cy="9" r="5.5"/><path d="M9 3.5V9h5.5"/>',
    versus_split: '<rect x="2" y="3" width="6" height="12"/><rect x="10" y="3" width="6" height="12"/>',
    funnel_conversion: '<path d="M2.5 3.5h13l-3 4h-7l-3-4zM6 9.5h6l-1.5 5h-3L6 9.5z"/>',
    heatmap_matrix: '<rect x="3" y="3" width="3" height="3"/><rect x="7.5" y="3" width="3" height="3"/><rect x="12" y="3" width="3" height="3"/><rect x="3" y="7.5" width="3" height="3"/><rect x="7.5" y="7.5" width="3" height="3"/><rect x="12" y="7.5" width="3" height="3"/>',
    device_spotlight: '<rect x="2" y="3" width="14" height="12" rx="1.5"/><path d="M2 6.5h14"/>',
    desk_collage: '<rect x="2" y="4" width="9" height="8" rx="1"/><rect x="7" y="7" width="9" height="8" rx="1"/>',
    social_card: '<rect x="2.5" y="3.5" width="13" height="11" rx="2"/><circle cx="6" cy="7" r="1.4"/><path d="M9 7h4.5M4.5 11h9"/>',
    split_slider: '<rect x="2" y="3" width="14" height="12" rx="1"/><path d="M9 2v14M7 9l2-2 2 2"/>',
    custom_stage: '<circle cx="5" cy="5.5" r="2"/><circle cx="13" cy="12.5" r="2"/><path d="M7 6.5l4 4.5"/>',
    spatial_map: '<rect x="1.5" y="6.5" width="4" height="5" rx="1"/><rect x="7" y="3.5" width="4" height="5" rx="1"/><rect x="12.5" y="9.5" width="4" height="5" rx="1"/>',
    funnel_bottleneck: '<path d="M2 3l6 4v4l-6 4M16 3l-6 4v4l6 4"/>',
    balance_scale: '<path d="M3 8l12-3M9 6.5V14M5 14h8"/>',
    meter_deplete: '<path d="M4 13a6 6 0 1 1 10 0"/><path d="M9 9l3-3"/>',
    timeline_scroll: '<path d="M2 9h14"/><circle cx="4.5" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="13.5" cy="9" r="1.5"/>',
    radar_map: '<circle cx="9" cy="9" r="6"/><circle cx="9" cy="9" r="3"/><path d="M9 9l4.5-3.5"/>',
  };

  const state = {
    project: SP.cloneProject(SP.PRESETS[0].project),
    activeFlow: 'script',
    activeVoiceSrc: 'ai',
    activeSceneIdx: 0,
    activeCat: 'hooks',
    attachedDnaStyle: null,
    attachedDnaThumb: null,
    playheadSec: 1.5,
    playing: false,
    lastFrameMs: 0,
    showSafeZones: false,
    aimMode: false,
    exportAbort: null,
    ollamaOnline: false,
    ollamaModels: [],
    micMode: 'scene',
    micRecording: false,
    micMeterTimer: null,
  };

  const $ = (id) => document.getElementById(id);
  const stageCanvas = $('stage-canvas');
  const stageCtx = stageCanvas.getContext('2d');

  function formatTC(sec) {
    const s = Math.max(0, sec || 0);
    const m = Math.floor(s / 60), rem = Math.floor(s % 60), fr = Math.floor((s % 1) * 30);
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  }

  function activeScene() {
    state.activeSceneIdx = SP.clamp(state.activeSceneIdx, 0, Math.max(0, state.project.scenes.length - 1));
    return state.project.scenes[state.activeSceneIdx];
  }

  function catOfVerb(verbId) {
    for (const c of SP.SHOT_CATEGORIES) if (c.items.some((it) => it.id === verbId)) return c.id;
    return 'hooks';
  }

  function setActiveFlow(flowId) {
    state.activeFlow = flowId;
    document.querySelectorAll('.flow-step[data-flow]').forEach((b) => b.classList.toggle('active', b.dataset.flow === flowId));
    document.querySelectorAll('.flow-pane').forEach((p) => p.classList.toggle('active', p.id === `flow-${flowId}`));
    if (flowId === 'voice') renderTeleprompter();
  }

  function setVoiceSourceTab(src) {
    state.activeVoiceSrc = src;
    document.querySelectorAll('.vsrc-tab').forEach((t) => t.classList.toggle('active', t.dataset.vsrc === src));
    document.querySelectorAll('.vsrc-pane').forEach((p) => p.classList.toggle('active', p.id === `vsrc-${src}`));
    if (src === 'mic') renderTeleprompter();
  }

  function resizeStageBackingStore() {
    const isPort = state.project.aspect === '9:16';
    const w = isPort ? 1080 : 1920, h = isPort ? 1920 : 1080;
    if (stageCanvas.width !== w || stageCanvas.height !== h) { stageCanvas.width = w; stageCanvas.height = h; }
    $('canvas-bezel').classList.toggle('portrait', isPort);
  }

  function drawStage() {
    resizeStageBackingStore();
    SP.renderStageFrame(stageCtx, state.project, state.playheadSec, stageCanvas.width, stageCanvas.height, { showSafeZones: state.showSafeZones });
    const dur = state.project.totalDurationSec || 1;
    $('timecode-readout').innerHTML = `${formatTC(state.playheadSec)} <span class="tc-dim">/ ${formatTC(dur)}</span>`;
    $('playhead').style.left = `${SP.clamp((state.playheadSec / dur) * 100, 0, 100)}%`;

    if (state.playing) {
      const peaks = SP.buildWaveformPeaks(state.project, 120);
      const idx = SP.clamp(Math.floor((state.playheadSec / dur) * (peaks.length - 1)), 0, peaks.length - 1);
      const lv = Math.round(peaks[idx] * 92);
      $('vu-l').style.width = `${lv}%`;
      $('vu-r').style.width = `${Math.max(4, Math.round(lv * 0.88))}%`;
    } else {
      $('vu-l').style.width = '4%'; $('vu-r').style.width = '4%';
    }
  }

  function tick(now) {
    if (state.playing) {
      const dt = Math.min(0.1, (now - state.lastFrameMs) / 1000);
      state.playheadSec += dt;
      if (state.playheadSec >= state.project.totalDurationSec) {
        state.playheadSec = 0;
        SP.startLiveAudioPlayback(state.project, 0);
      }
      const idx = state.project.scenes.findIndex((s) => state.playheadSec >= s.startSec && state.playheadSec < s.startSec + s.durationSec);
      if (idx !== -1 && idx !== state.activeSceneIdx) {
        state.activeSceneIdx = idx;
        state.activeCat = catOfVerb(state.project.scenes[idx].verb);
        SP.notifyLiveSceneChange(state.project, idx);
        renderInspector(); renderTimeline(); renderScriptRows(); renderTeleprompter();
      }
      drawStage();
    }
    state.lastFrameMs = now;
    requestAnimationFrame(tick);
  }

  function togglePlay() {
    state.playing = !state.playing;
    $('btn-play').textContent = state.playing ? 'PAUSE' : 'PLAY';
    if (state.playing) { state.lastFrameMs = performance.now(); SP.startLiveAudioPlayback(state.project, state.playheadSec); }
    else { SP.stopLiveAudioPlayback(); }
  }

  function showVoiceProgress(prog) {
    const wrap = $('voice-progress-wrap');
    if (!prog) { wrap.hidden = true; return; }
    wrap.hidden = false;
    $('vp-label').textContent = prog.label || 'Processing…';
    $('btn-voice-processor').hidden = !(prog.phase === 'ready' && prog.pct === 100 && SP.getAudioState().kokoroDevice === 'webgpu');
    const pct = SP.clamp(Math.round(prog.pct ?? 0), 0, 100);
    $('vp-pct').textContent = `${pct}%`;
    $('vp-fill').style.width = `${pct}%`;
    if (prog.phase === 'download' && location.protocol === 'file:') {
      $('vp-hint').textContent = 'Running via file:// (WASM mode). Use localhost or HTTPS for faster WebGPU.';
    } else if (prog.phase === 'ready') {
      $('vp-hint').textContent = 'Cached in memory — tweak Pause / Tone / Bed below instantly.';
    } else {
      $('vp-hint').textContent = 'Runs locally in browser · zero cloud upload';
    }
  }

  function updateAudioUi() {
    const st = SP.getAudioState();
    const cfg = st.config;
    const bedShort = cfg.bedPreset === 'none' ? 'NO BED' : cfg.bedPreset.replace('_', ' ').toUpperCase();
    const tag = $('flow-voice-tag');
    const bay = $('voice-bay-status');
    const lbl = $('tl-a1-label');
    const dot = $('asb-dot');
    const txt = $('asb-text');

    if (st.hasVoiceBuffer && st.mode === 'kokoro') {
      tag.textContent = 'HD'; tag.className = 'step-tag ready';
      bay.textContent = 'HD BAKED';
      lbl.textContent = 'A1 · HD VOICE BAKED';
      dot.className = 'asb-dot ready';
      txt.textContent = `HD VOICE (${cfg.voiceId.split('_')[1].toUpperCase()} · ${cfg.tonePreset.split('_')[0].toUpperCase()})`;
    } else if (st.hasVoiceBuffer && st.mode === 'mic') {
      tag.textContent = 'MIC'; tag.className = 'step-tag ready';
      bay.textContent = `MIC (${st.recordedScenes.length || 'FULL'})`;
      lbl.textContent = 'A1 · MIC BAKED';
      dot.className = 'asb-dot ready';
      txt.textContent = `MIC VOICE BAKED · ${bedShort}`;
    } else if (st.hasVoiceBuffer && st.mode === 'custom') {
      tag.textContent = 'MP3'; tag.className = 'step-tag ready';
      bay.textContent = 'FILE BAKED';
      lbl.textContent = 'A1 · CUSTOM AUDIO';
      dot.className = 'asb-dot ready';
      txt.textContent = `AUDIO: ${st.customFileName || 'CUSTOM'}`;
      $('upload-voice-status').textContent = `LOADED: ${st.customFileName || 'audio'}`;
    } else if (cfg.draftOsTts) {
      tag.textContent = 'DRAFT'; tag.className = 'step-tag';
      bay.textContent = 'DRAFT';
      lbl.textContent = 'A1 · PREVIEW';
      dot.className = 'asb-dot';
      txt.textContent = 'PREVIEW VOICE · NOT IN YOUR FILE →';
    } else {
      tag.textContent = 'BED'; tag.className = 'step-tag';
      bay.textContent = 'BED + FOLEY';
      lbl.textContent = 'A1 · BED + FOLEY';
      dot.className = 'asb-dot';
      txt.textContent = `NO VOICE · ${bedShort} →`;
    }

    // Recorded scene badges for Mic Teleprompter
    const recWrap = $('rec-badges');
    if (recWrap) {
      recWrap.innerHTML = '';
      if (st.mode === 'mic' && st.recordedScenes.length) {
        st.recordedScenes.sort((a, b) => a - b).forEach((si) => {
          const b = document.createElement('span');
          b.className = 'rec-badge';
          b.textContent = `${state.project.scenes[si]?.id || 'S' + (si + 1)} ✓`;
          recWrap.appendChild(b);
        });
      }
    }

    $('voice-speed-val').textContent = `${cfg.speed.toFixed(2)}×`;
    $('voice-gap-val').textContent = `${cfg.breathGapSec.toFixed(2)}s`;
    $('sound-bed-val').textContent = `${Math.round(cfg.bedLevel * 100)}%`;
    $('sound-foley-val').textContent = `${Math.round(cfg.foleyLevel * 100)}%`;
    $('chk-draft-tts').checked = cfg.draftOsTts;
  }

  function renderTeleprompter() {
    const sc = activeScene();
    if (!sc) return;
    $('tp-scene-id').textContent = `${sc.id} / ${String(state.project.scenes.length).padStart(2, '0')}`;
    $('tp-scene-say').textContent = sc.say || '(Empty line)';
  }

  function recomputeAndRefresh(keepPlayhead) {
    if (!SP.getAudioState().hasVoiceBuffer) SP.recomputeEstimatedTimeline(state.project);
    if (!keepPlayhead) {
      const sc = activeScene();
      state.playheadSec = sc ? (sc.triggerTimeSec ? sc.triggerTimeSec + 0.35 : sc.startSec + 1.0) : 0;
    }
    state.playheadSec = SP.clamp(state.playheadSec, 0, Math.max(0.1, state.project.totalDurationSec));
    updateTelemetry();
    renderScriptRows();
    renderInspector();
    renderStyleControls();
    renderStep1DnaPreview();
    renderTeleprompter();
    renderTimeline();
    syncJsonEditor();
    drawStage();
  }

  function updateTelemetry() {
    const compact = SP.projectBlueprintJson(state.project, true);
    const toks = SP.estimateTokens(compact);
    $('token-text').textContent = `${toks} TOKENS`;

    const lint = SP.lintBlueprint(state.project);
    const badge = $('gate-badge');
    if (lint.pass && lint.warnings.length === 0) {
      badge.className = 'gate-badge pass';
      badge.textContent = `VARIETY GATE: PASS (${lint.uniqueVerbs} SHOTS)`;
    } else if (lint.pass) {
      badge.className = 'gate-badge warn';
      badge.textContent = `VARIETY: ${lint.warnings.length} WARN`;
    } else {
      badge.className = 'gate-badge warn';
      badge.textContent = `GATE: ${lint.errors.length} ERR`;
    }

    const lines = [];
    lint.errors.forEach((e) => lines.push(`ERR  · ${e}`));
    lint.warnings.forEach((w) => lines.push(`WARN · ${w}`));
    if (!lines.length) lines.push(`PASS · ${lint.totalScenes} scenes, ${lint.uniqueVerbs} distinct shots, contrast ${lint.contrastRatio.toFixed(1)}:1`);
    $('lint-box').textContent = lines.join('\n');

    $('tl-summary').textContent = `${state.project.scenes.length} SCENES · ${state.project.totalDurationSec.toFixed(1)}s · 30 FPS LOCKED`;
    $('project-title').value = state.project.title;
    $('ollama-active-id').textContent = activeScene() ? activeScene().id : '--';

    const st = state.project.style;
    const curGram = SP.normalizeMedium(st.medium);
    document.querySelectorAll('[data-aspect]').forEach((b) => b.classList.toggle('active', b.dataset.aspect === state.project.aspect));
    document.querySelectorAll('[data-fps-feel]').forEach((b) => b.classList.toggle('active', b.dataset.fpsFeel === st.fpsFeel));
    document.querySelectorAll('[data-medium]').forEach((b) => b.classList.toggle('active', b.dataset.medium === curGram));
    $('btn-captions').classList.toggle('active', state.project.captions !== false);
    const lookLabel = `${curGram.toUpperCase()} · ${(st.bgMode || 'studio').replace('_', ' ').toUpperCase()} · ${st.fpsFeel === 'stepped12' ? '12F' : '30F'}`;
    if ($('active-look-text')) $('active-look-text').textContent = lookLabel;

    const combos = SP.MEDIUMS.length * SP.BG_MODES.length * SP.TRANSITIONS.length * SP.TEXT_MOTIONS.length * SP.LENS_FINISHES.length;
    if ($('synth-combo-badge')) $('synth-combo-badge').textContent = `${combos.toLocaleString()} COMBOS`;
    updateAudioUi();
  }

  function renderStep1DnaPreview() {
    const empty = $('step1-dna-empty'), attached = $('step1-dna-attached');
    if (!state.attachedDnaStyle) { empty.hidden = false; attached.hidden = true; return; }
    empty.hidden = true; attached.hidden = false;
    if (state.attachedDnaThumb) $('step1-dna-thumb').src = state.attachedDnaThumb;
    const st = state.attachedDnaStyle, cr = SP.contrastRatio(st.surface, st.ink);
    $('step1-dna-meta').textContent = `${st.medium.toUpperCase()} · ${cr.toFixed(1)}:1 ${cr >= 7 ? 'AAA' : 'AA'}`;
    const dots = $('step1-dna-dots'); dots.innerHTML = '';
    [st.bg, st.surface, st.ink, st.muted, st.accent].forEach((hex) => {
      const d = document.createElement('span'); d.className = 'dna-dot'; d.style.background = hex; d.title = hex; dots.appendChild(d);
    });
  }

  function renderStyleControls() {
    const st = state.project.style;
    document.querySelectorAll('[data-swatch]').forEach((inp) => { if (st[inp.dataset.swatch]) inp.value = st[inp.dataset.swatch]; });
    const ratio = SP.contrastRatio(st.surface, st.ink);
    $('contrast-badge').textContent = `${ratio.toFixed(1)}:1 ${ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'LOW'}`;
    $('style-bgmode').value = st.bgMode || 'studio_radial';
    $('style-transition').value = st.transition || 'ribbon_wipe';
    $('style-textmotion').value = st.textMotion || 'spring_slam';
    $('style-finish').value = st.finish || 'clean';
    $('style-camera').value = st.camera;
    $('style-font').value = st.fontPair;
    $('style-grain').value = st.grain;
    $('grain-val').textContent = `${Math.round(st.grain * 100)}%`;
  }

  function renderScriptRows() {
    const wrap = $('script-rows'); wrap.innerHTML = '';
    state.project.scenes.forEach((sc, idx) => {
      const row = document.createElement('div');
      row.className = 'script-row' + (idx === state.activeSceneIdx ? ' active' : '');
      row.innerHTML = `<div class="sr-id">${sc.id}</div><div class="sr-body"><div class="sr-head">${escapeHtml(sc.headline)}</div><div class="sr-say">${escapeHtml(sc.say)}</div></div>`;
      row.onclick = () => selectScene(idx);
      wrap.appendChild(row);
    });
  }

  function renderShotPicker(activeVerb) {
    document.querySelectorAll('.cat-tab').forEach((t) => t.classList.toggle('active', t.dataset.cat === state.activeCat));
    const cat = SP.SHOT_CATEGORIES.find((c) => c.id === state.activeCat) || SP.SHOT_CATEGORIES[0];
    const vg = $('verb-grid'); vg.innerHTML = '';
    cat.items.forEach((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'verb-btn' + (activeVerb === item.id ? ' active' : '');
      b.dataset.verb = item.id;
      const svgPath = SHOT_ICON_SVGS[item.id] || '<circle cx="9" cy="9" r="5"/>';
      b.innerHTML = `<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5">${svgPath}</svg><span>${item.label}</span>`;
      b.onclick = () => {
        const sc = activeScene(); if (!sc) return;
        const norm = SP.normalizeScene(Object.assign({}, sc, { verb: item.id, data: {} }), state.activeSceneIdx, []);
        sc.verb = norm.verb; sc.data = norm.data;
        recomputeAndRefresh(true);
      };
      vg.appendChild(b);
    });
  }

  function renderInspector() {
    const sc = activeScene(); if (!sc) return;
    $('insp-scene-id').textContent = `${sc.id} / ${String(state.project.scenes.length).padStart(2, '0')}`;
    $('ollama-active-id').textContent = sc.id;
    $('insp-headline').value = sc.headline || '';
    $('insp-tag').value = sc.tag || '';
    $('insp-say').value = sc.say || '';
    $('insp-transition').value = sc.transition || 'auto';
    $('insp-quick-verb').value = sc.verb;
    $('insp-callout').value = (sc.data && sc.data.callout) || 'highlighter';

    renderShotPicker(sc.verb);

    const chips = $('trigger-chips'); chips.innerHTML = '';
    const trigClean = String(sc.triggerWord || '').toLowerCase().replace(/[^a-z0-9%$]/g, '');
    String(sc.say || '').trim().split(/\s+/).filter(Boolean).forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9%$]/g, '');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'trig-chip' + (clean && clean === trigClean ? ' active' : '');
      b.textContent = w.replace(/[.,;?!]+$/, '');
      b.onclick = () => {
        sc.triggerWord = w.replace(/^[^a-zA-Z0-9$]+|[^a-zA-Z0-9%]+$/g, '');
        recomputeAndRefresh(true);
        state.playheadSec = SP.clamp((sc.triggerTimeSec || sc.startSec) + 0.35, sc.startSec, sc.startSec + sc.durationSec);
        drawStage();
      };
      chips.appendChild(b);
    });

    const pf = $('verb-payload-fields'); pf.innerHTML = '';
    const d = sc.data || (sc.data = {});
    const addField = (label, val, onChange, isNum) => {
      const w = document.createElement('div');
      const l = document.createElement('label'); l.className = 'field-label'; l.textContent = label;
      const inp = document.createElement('input');
      inp.className = 'field-input full'; inp.type = isNum ? 'number' : 'text'; inp.value = val ?? '';
      inp.oninput = () => { onChange(isNum ? Number(inp.value) : inp.value); syncJsonEditor(); drawStage(); };
      w.appendChild(l); w.appendChild(inp); pf.appendChild(w);
    };
    const addArea = (label, val, onChange) => {
      const w = document.createElement('div');
      const l = document.createElement('label'); l.className = 'field-label'; l.textContent = label;
      const ta = document.createElement('textarea');
      ta.className = 'field-area code-sm'; ta.rows = 3; ta.value = val;
      ta.oninput = () => { onChange(ta.value); syncJsonEditor(); drawStage(); };
      w.appendChild(l); w.appendChild(ta); pf.appendChild(w);
    };

    if (sc.verb === 'kinetic_slam') {
      addArea('Poster Lines (one per line)', (d.lines || []).join('\n'), (v) => { d.lines = v.split('\n').filter(Boolean).slice(0, 3); });
      addField('Accent Word', d.accentWord, (v) => { d.accentWord = v; });
      addField('Subtitle', d.sub, (v) => { d.sub = v; });
    } else if (sc.verb === 'counter_hero') {
      addField('Target Value', d.value, (v) => { d.value = v; }, true);
      addField('Unit Label', d.unit, (v) => { d.unit = v; });
      addField('Sub-caption', d.sub, (v) => { d.sub = v; });
    } else if (sc.verb === 'line_chart' || sc.verb === 'bar_race') {
      const txt = (d.series || []).map((p) => `${p.label}: ${p.value}${p.highlight ? ' *' : ''}`).join('\n');
      addArea('Data (Label: Value · * highlight)', txt, (v) => {
        const parsed = v.split('\n').map((line) => { const m = line.match(/^([^:]+):\s*(-?[\d.]+)(\s*\*)?/); return m ? { label: m[1].trim(), value: Number(m[2]), highlight: Boolean(m[3]) } : null; }).filter(Boolean);
        if (parsed.length >= 2) d.series = parsed;
      });
      addField('Unit / Caption', d.unit, (v) => { d.unit = v; });
    } else if (sc.verb === 'donut_split') {
      const txt = (d.segments || []).map((p) => `${p.label}: ${p.value}${p.highlight ? ' *' : ''}`).join('\n');
      addArea('Slices (Label: Value · * highlight)', txt, (v) => {
        const parsed = v.split('\n').map((line) => { const m = line.match(/^([^:]+):\s*([\d.]+)(\s*\*)?/); return m ? { label: m[1].trim(), value: Math.max(0.1, Number(m[2])), highlight: Boolean(m[3]) } : null; }).filter(Boolean);
        if (parsed.length >= 2) d.segments = parsed;
      });
      addField('Center Hero Stat', d.centerBig, (v) => { d.centerBig = v; });
    } else if (sc.verb === 'versus_split') {
      addField('Left Value', d.leftValue, (v) => { d.leftValue = v; });
      addField('Right Value', d.rightValue, (v) => { d.rightValue = v; });
      addField('Winner Badge', d.badge, (v) => { d.badge = v; });
    } else if (sc.verb === 'custom_stage') {
      const hint = document.createElement('div'); hint.className = 'field-label'; hint.textContent = 'Tip: Drag any icon directly on the canvas to move it.'; pf.appendChild(hint);
      const addRow = document.createElement('div'); addRow.className = 'actor-add-row';
      const sel = document.createElement('select'); sel.className = 'ctrl-select full';
      SP.ACTORS.forEach((ic) => { const o = document.createElement('option'); o.value = ic; o.textContent = ic; sel.appendChild(o); });
      const addBtn = document.createElement('button'); addBtn.type = 'button'; addBtn.className = 'btn-accent-soft'; addBtn.textContent = '+ Icon';
      addBtn.onclick = () => {
        d.actors = d.actors || []; const n = d.actors.length;
        d.actors.push({ id: `a${Date.now() % 10000}`, icon: sel.value, label: sel.value, x: 25 + ((n * 17) % 55), y: 46 + ((n * 13) % 28), size: 96, tone: 'accent', enter: 'pop', onTrigger: 'pulse' });
        renderInspector(); syncJsonEditor(); drawStage();
      };
      addRow.appendChild(sel); addRow.appendChild(addBtn); pf.appendChild(addRow);
      const list = document.createElement('div'); list.className = 'actor-list';
      (d.actors || []).forEach((a, ai) => {
        const row = document.createElement('div'); row.className = 'actor-chip';
        row.innerHTML = `<span>${escapeHtml(a.icon)} · ${escapeHtml(a.label || a.id)}</span>`;
        const del = document.createElement('button'); del.type = 'button'; del.className = 'link-btn danger'; del.textContent = '×';
        del.onclick = () => { d.actors.splice(ai, 1); renderInspector(); syncJsonEditor(); drawStage(); };
        row.appendChild(del); list.appendChild(row);
      });
      pf.appendChild(list);
    } else if (sc.verb === 'quote_cutout') {
      addArea('Quote Excerpt', d.quote || '', (v) => { d.quote = v; });
      addField('Highlight Phrase', d.highlight, (v) => { d.highlight = v; });
    } else if (sc.verb === 'device_spotlight' && sc.imageDataUrl && d.frame !== 'window') {
      addField('Photo credit', d.credit || '', (v) => { d.credit = v; });
    } else if (sc.verb === 'device_spotlight') {
      addField('Window URL / Header', d.url, (v) => { d.url = v; });
      addField('Highlight Badge', d.badge, (v) => { d.badge = v; });
    } else if (sc.verb === 'bento_grid') {
      const txt = (d.tiles || []).map((t) => `${t.title} | ${t.value} | ${t.sub || ''}${t.highlight ? ' *' : ''}`).join('\n');
      addArea('Tiles (Title | Value | Sub · * highlight)', txt, (v) => {
        const rows = v.split('\n').map((ln) => { const hi = ln.trim().endsWith('*'); const parts = ln.replace(/\s*\*$/, '').split('|').map((s) => s.trim()); return parts.length >= 2 ? { title: parts[0], value: parts[1], sub: parts[2] || '', icon: 'bolt', highlight: hi } : null; }).filter(Boolean);
        if (rows.length >= 2) d.tiles = rows.slice(0, 5);
      });
    } else if (sc.verb === 'code_diff') {
      addField('File Path', d.file, (v) => { d.file = v; });
      addField('Badge', d.badge, (v) => { d.badge = v; });
      const txt = (d.lines || []).map((l) => `${l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  '}${l.text}`).join('\n');
      addArea('Diff Lines (prefix + / -)', txt, (v) => {
        d.lines = v.split('\n').slice(0, 9).map((ln) => ln.startsWith('+') ? { type: 'add', text: ln.slice(1).trimStart() } : ln.startsWith('-') ? { type: 'del', text: ln.slice(1).trimStart() } : { type: 'ctx', text: ln });
      });
    } else if (sc.verb === 'search_bar_type') {
      addField('Search Query', d.query, (v) => { d.query = v; });
    } else if (sc.verb === 'card_stack_3d') {
      const txt = (d.cards || []).map((c) => `${c.kicker} | ${c.title} | ${c.stat || ''}`).join('\n');
      addArea('Cards (Kicker | Title | Stat)', txt, (v) => {
        const rows = v.split('\n').map((ln) => { const p = ln.split('|').map((s) => s.trim()); return p.length >= 2 ? { kicker: p[0], title: p[1], stat: p[2] || '', body: '', icon: 'star4' } : null; }).filter(Boolean);
        if (rows.length >= 2) d.cards = rows.slice(0, 4);
      });
    } else if (sc.verb === 'funnel_conversion') {
      const txt = (d.steps || []).map((s) => `${s.label}: ${s.value} (${s.pct || ''})${s.highlight ? ' *' : ''}`).join('\n');
      addArea('Steps (Label: Count (pct) *)', txt, (v) => {
        const rows = v.split('\n').map((ln) => { const m = ln.match(/^([^:]+):\s*(\d+)(?:\s*\(([^)]*)\))?(\s*\*)?/); return m ? { label: m[1].trim(), value: Number(m[2]), pct: (m[3] || '').trim(), highlight: Boolean(m[4]) } : null; }).filter(Boolean);
        if (rows.length >= 2) d.steps = rows.slice(0, 5);
      });
    } else if (sc.verb === 'heatmap_matrix') {
      addField('Label', d.label, (v) => { d.label = v; });
      addField('Badge', d.badge, (v) => { d.badge = v; });
      addField('High Density %', d.highPct, (v) => { d.highPct = SP.clamp(Number(v) || 70, 10, 95); }, true);
    } else if (sc.verb === 'social_card') {
      addField('Author', d.author, (v) => { d.author = v; });
      addField('Handle', d.handle, (v) => { d.handle = v; });
      addArea('Post Text', d.text || '', (v) => { d.text = v; });
      addField('Highlight Phrase', d.highlight, (v) => { d.highlight = v; });
    } else if (sc.verb === 'split_slider') {
      addField('Before Value', d.beforeBig, (v) => { d.beforeBig = v; });
      addField('After Value', d.afterBig, (v) => { d.afterBig = v; });
      addField('Badge', d.badge, (v) => { d.badge = v; });
    } else if (sc.verb === 'timeline_scroll') {
      const txt = (d.events || []).map((e) => `${e.date} | ${e.label} | ${e.sub || ''}${e.highlight ? ' *' : ''}`).join('\n');
      addArea('Milestones (Date | Title | Sub *)', txt, (v) => {
        const rows = v.split('\n').map((ln) => { const hi = ln.trim().endsWith('*'); const p = ln.replace(/\s*\*$/, '').split('|').map((s) => s.trim()); return p.length >= 2 ? { date: p[0], label: p[1], sub: p[2] || '', highlight: hi } : null; }).filter(Boolean);
        if (rows.length >= 2) d.events = rows.slice(0, 5);
      });
    } else if (sc.verb === 'meter_deplete') {
      if (d.total >= 2) {
        addField('How many in total', d.total, (v) => { d.total = SP.clamp(Math.round(Number(v) || 2), 2, 16); d.left = Math.min(d.left, d.total); }, true);
        addField('How many are left', d.left, (v) => { d.left = SP.clamp(Math.round(Number(v) || 0), 0, d.total); }, true);
      } else {
        addField('Start %', d.startPct, (v) => { d.startPct = SP.clamp(Number(v) || 0, 0, 100); }, true);
        addField('End %', d.endPct, (v) => { d.endPct = SP.clamp(Number(v) || 0, 0, 100); }, true);
      }
      addField('Label', d.label, (v) => { d.label = v; });
    } else if (sc.verb === 'radar_map') {
      addField('Center Hub Label', d.hubLabel, (v) => { d.hubLabel = v; });
      addField('Badge', d.badge, (v) => { d.badge = v; });
    }

    const proofWrap = $('proof-slot-wrap');
    proofWrap.style.display = sc.verb === 'device_spotlight' || sc.verb === 'desk_collage' ? 'flex' : 'none';
    $('proof-slot-label').textContent = sc.imageName ? `Attached: ${sc.imageName}` : 'Add a photo or screenshot';
    $('btn-clear-proof').hidden = !sc.imageDataUrl;
    $('btn-photo-frame').hidden = !sc.imageDataUrl || sc.verb !== 'device_spotlight';
    $('btn-photo-frame').textContent = sc.data.frame === 'window' ? 'Show full screen' : 'Show in a browser window';
  }

  function renderTimeline() {
    const dur = Math.max(1, state.project.totalDurationSec || 1);
    const ruler = $('tl-ruler'), v1 = $('track-v1'), cam = $('track-cam'), diamonds = $('cue-diamonds');
    ruler.innerHTML = ''; v1.innerHTML = ''; cam.innerHTML = ''; diamonds.innerHTML = '';

    const stepSec = dur <= 20 ? 2 : dur <= 45 ? 5 : 10;
    for (let s = 0; s <= dur; s += stepSec) {
      const tickEl = document.createElement('div');
      tickEl.className = 'ruler-tick'; tickEl.style.left = `${(s / dur) * 100}%`; tickEl.textContent = `${s}s`;
      ruler.appendChild(tickEl);
    }
    const camMoves = ['PUSH 1.1x', 'PAN →', 'SPRING IN', 'DRIFT', 'WHIP'];
    state.project.scenes.forEach((sc, i) => {
      const lp = (sc.startSec / dur) * 100, wp = (sc.durationSec / dur) * 100;
      const clip = document.createElement('div');
      clip.className = 'clip-block' + (i === state.activeSceneIdx ? ' active' : '');
      clip.style.left = `${lp}%`; clip.style.width = `calc(${wp}% - 2px)`;
      clip.innerHTML = `<span class="clip-id">${sc.id}</span><span class="clip-verb">${sc.verb.replace('_', ' ')}</span>`;
      clip.onclick = (e) => { e.stopPropagation(); selectScene(i); };
      v1.appendChild(clip);

      const dEl = document.createElement('div');
      dEl.className = 'cue-diamond'; dEl.title = `${sc.id} cue: "${sc.triggerWord}" @ ${(sc.triggerTimeSec || 0).toFixed(2)}s`;
      dEl.style.left = `${SP.clamp(((sc.triggerTimeSec || sc.startSec) / dur) * 100, 0, 100)}%`;
      diamonds.appendChild(dEl);

      const cChip = document.createElement('div');
      cChip.className = 'cam-chip'; cChip.style.left = `${lp}%`; cChip.style.width = `calc(${wp}% - 2px)`;
      cChip.textContent = camMoves[i % camMoves.length];
      cam.appendChild(cChip);
    });

    const wCanvas = $('wave-canvas');
    const rect = wCanvas.parentElement.getBoundingClientRect();
    const cw = Math.max(200, Math.round(rect.width || 800)), ch = Math.max(30, Math.round(rect.height || 40));
    if (wCanvas.width !== cw || wCanvas.height !== ch) { wCanvas.width = cw; wCanvas.height = ch; }
    const g = wCanvas.getContext('2d'); g.clearRect(0, 0, cw, ch);
    const peaks = SP.buildWaveformPeaks(state.project, Math.floor(cw / 4));
    g.fillStyle = SP.getAudioState().hasVoiceBuffer ? '#10b981' : '#3a4559';
    const barW = Math.max(1.5, (cw / peaks.length) * 0.6);
    for (let i = 0; i < peaks.length; i++) {
      const h = Math.max(2, peaks[i] * (ch - 8));
      g.fillRect((i / peaks.length) * cw, (ch - h) / 2, barW, h);
    }
  }

  function selectScene(idx) {
    state.activeSceneIdx = SP.clamp(idx, 0, state.project.scenes.length - 1);
    const sc = activeScene();
    if (sc) {
      state.activeCat = catOfVerb(sc.verb);
      state.playheadSec = SP.clamp(sc.triggerTimeSec ? sc.triggerTimeSec + 0.4 : sc.startSec + 1.0, sc.startSec, sc.startSec + sc.durationSec);
    }
    renderScriptRows(); renderInspector(); renderTeleprompter(); renderTimeline(); drawStage();
  }

  function syncJsonEditor() {
    if (document.activeElement === $('json-editor')) return;
    $('json-editor').value = SP.projectBlueprintJson(state.project, true);
  }

  function loadProject(proj) {
    state.project = SP.cloneProject(proj);
    SP.clearVoiceTrack(state.project);
    showVoiceProgress(null);
    $('upload-voice-status').textContent = 'NO FILE LOADED';
    state.activeSceneIdx = 0;
    state.activeCat = catOfVerb(state.project.scenes[0]?.verb);
    state.playheadSec = state.project.scenes[0]?.triggerTimeSec ? state.project.scenes[0].triggerTimeSec + 0.35 : 1.0;
    recomputeAndRefresh(true);
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  async function probeOllama() {
    try {
      const res = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(2500) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const models = (data.models || []).map((m) => m.name);
      state.ollamaOnline = true; state.ollamaModels = models;
      $('ollama-led').className = 'status-led on';
      $('ollama-state-title').textContent = `ONLINE · ${models.length} local model(s)`;
      $('ollama-state-sub').textContent = 'Ready for zero-cloud directing';
      const sel = $('ollama-model'); sel.innerHTML = '';
      models.forEach((m) => { const o = document.createElement('option'); o.value = m; o.textContent = m; sel.appendChild(o); });
    } catch (_) {
      state.ollamaOnline = false;
      $('ollama-led').className = 'status-led off';
      $('ollama-state-title').textContent = 'Offline or CORS blocked';
      $('ollama-state-sub').innerHTML = `Run <code>OLLAMA_ORIGINS=${location.origin.startsWith('http') ? location.origin : 'null'} ollama serve</code>`;
    }
  }

  async function callOllama(model, prompt, logEl) {
    logEl.textContent = `GENERATING ON ${model}…`;
    const res = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false, format: 'json', think: false, options: { temperature: 0.45, num_predict: 1200 } }),
    });
    if (!res.ok) throw new Error(`Ollama returned HTTP ${res.status}`);
    const data = await res.json();
    return { text: data.response, evalCount: data.eval_count || 0 };
  }

  function applyImageForStyleDNA(imgEl, thumbDataUrl) {
    const res = SP.extractStyleDNAFromImage(imgEl);
    if (!res.ok) { $('dna-status').textContent = res.error; return res; }
    state.project.style = res.style;
    state.attachedDnaStyle = res.style;
    state.attachedDnaThumb = thumbDataUrl || null;
    $('dna-status').textContent = `Extracted in ${res.elapsedMs}ms · ${res.style.medium}${res.guardTriggered ? ' (AI-purple neutralized)' : ''}`;
    $('paste-status').textContent = `STYLE DNA LOCKED (${res.style.medium.toUpperCase()})`;
    recomputeAndRefresh(true);
    return res;
  }

  function handleImageFileForDNA(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { const img = new Image(); img.onload = () => applyImageForStyleDNA(img, reader.result); img.src = reader.result; };
    reader.readAsDataURL(file);
  }

  function handleProofImageFile(file) {
    if (!file) return;
    const sc = activeScene(); if (!sc) return;
    const reader = new FileReader();
    reader.onload = async () => { sc.imageDataUrl = reader.result; sc.imageName = file.name; sc.verb = 'device_spotlight'; await SP.primeImage(sc.imageDataUrl); recomputeAndRefresh(true); };
    reader.readAsDataURL(file);
  }

  async function handleVoiceUploadFile(file) {
    if (!file) return;
    try {
      const res = await SP.loadCustomVoiceFile(file, state.project);
      $('upload-voice-sub').textContent = `${res.fileName} · ${res.durationSec.toFixed(1)}s`;
      $('upload-voice-status').textContent = `BAKED: ${res.fileName}`;
      recomputeAndRefresh(true);
    } catch (err) {
      $('upload-voice-status').textContent = `ERR: ${err.message}`;
    }
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }

  function wireEvents() {
    const fillOpts = (el, list, withAuto) => {
      if (withAuto) { const ao = document.createElement('option'); ao.value = 'auto'; ao.textContent = 'Auto (Global)'; el.appendChild(ao); }
      list.forEach((it) => { const o = document.createElement('option'); o.value = it.id; o.textContent = it.label; el.appendChild(o); });
    };

    const pSel = $('preset-select');
    SP.PRESETS.forEach((p) => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.label; pSel.appendChild(o); });
    pSel.onchange = () => { const h = SP.PRESETS.find((x) => x.id === pSel.value); if (h) loadProject(h.project); };

    const fSel = $('style-font');
    Object.values(SP.FONT_PAIRS).forEach((fp) => { const o = document.createElement('option'); o.value = fp.id; o.textContent = fp.label; fSel.appendChild(o); });

    const recSel = $('style-recipe');
    const recPlaceholder = document.createElement('option'); recPlaceholder.value = ''; recPlaceholder.textContent = 'Select curated recipe…'; recSel.appendChild(recPlaceholder);
    SP.STYLE_RECIPES.forEach((r) => { const o = document.createElement('option'); o.value = r.id; o.textContent = r.label; recSel.appendChild(o); });

    fillOpts($('style-bgmode'), SP.BG_MODES, false);
    fillOpts($('style-transition'), SP.TRANSITIONS, false);
    fillOpts($('style-textmotion'), SP.TEXT_MOTIONS, false);
    fillOpts($('style-finish'), SP.LENS_FINISHES, false);
    fillOpts($('insp-transition'), SP.TRANSITIONS, true);
    fillOpts($('voice-select'), SP.VOICE_PRESETS, false);
    fillOpts($('voice-tone'), SP.TONE_PRESETS, false);
    fillOpts($('sound-bed'), SP.BED_PRESETS, false);

    // Sync default voice dropdowns
    const vc = SP.getVoiceConfig();
    $('voice-select').value = vc.voiceId;
    $('voice-tone').value = vc.tonePreset;
    $('sound-bed').value = vc.bedPreset;

    // 4-Step Flow navigation
    document.querySelectorAll('.flow-step[data-flow]').forEach((b) => { b.onclick = () => setActiveFlow(b.dataset.flow); });
    document.querySelectorAll('[data-goto-flow]').forEach((b) => { b.onclick = () => setActiveFlow(b.dataset.gotoFlow); });
    $('btn-look-pill').onclick = () => setActiveFlow('style');
    $('btn-transport-voice').onclick = () => setActiveFlow('voice');
    $('btn-voice-to-export').onclick = () => $('btn-export').click();
    $('btn-open-voice-from-export').onclick = () => { $('export-modal').hidden = true; setActiveFlow('voice'); };

    // Voice source tabs
    document.querySelectorAll('.vsrc-tab').forEach((t) => { t.onclick = () => setVoiceSourceTab(t.dataset.vsrc); });

    // Voice & Sound Controls
    $('voice-select').onchange = (e) => { SP.setVoiceConfig({ voiceId: e.target.value }, state.project); updateAudioUi(); };
    $('voice-tone').onchange = (e) => { SP.setVoiceConfig({ tonePreset: e.target.value }, state.project); recomputeAndRefresh(true); };
    $('voice-speed').oninput = (e) => { SP.setVoiceConfig({ speed: Number(e.target.value) }, state.project); recomputeAndRefresh(true); };
    $('voice-gap').oninput = (e) => { SP.setVoiceConfig({ breathGapSec: Number(e.target.value) }, state.project); recomputeAndRefresh(true); };
    $('sound-bed').onchange = (e) => { SP.setVoiceConfig({ bedPreset: e.target.value }, state.project); updateAudioUi(); };
    $('sound-bed-level').oninput = (e) => { SP.setVoiceConfig({ bedLevel: Number(e.target.value) }, state.project); updateAudioUi(); };
    $('sound-foley-level').oninput = (e) => { SP.setVoiceConfig({ foleyLevel: Number(e.target.value) }, state.project); updateAudioUi(); };
    $('chk-draft-tts').onchange = (e) => { SP.setVoiceConfig({ draftOsTts: e.target.checked }, state.project); updateAudioUi(); };

    $('btn-audition-voice').onclick = async () => {
      try {
        showVoiceProgress({ phase: 'download', pct: 5, label: 'Preparing voice sample…' });
        await SP.auditionKokoroVoice(activeScene()?.say, (p) => showVoiceProgress(p));
      } catch (err) {
        showVoiceProgress({ phase: 'ready', pct: 0, label: err.message });
      }
    };

    $('btn-synth-voice').onclick = async () => {
      try {
        showVoiceProgress({ phase: 'download', pct: 4, label: 'Starting Kokoro-82M…' });
        await SP.synthesizeKokoroVoice(state.project, $('voice-select').value, (p) => showVoiceProgress(p));
        recomputeAndRefresh(true);
      } catch (err) {
        showVoiceProgress({ phase: 'ready', pct: 0, label: err.message });
      }
    };

    $('btn-voice-processor').onclick = () => {
      SP.useProcessorVoice(true);
      $('btn-synth-voice').click();
    };

    // Mic Teleprompter Recorder
    document.querySelectorAll('[data-micmode]').forEach((b) => {
      b.onclick = () => {
        state.micMode = b.dataset.micmode;
        document.querySelectorAll('[data-micmode]').forEach((x) => x.classList.toggle('active', x === b));
        $('btn-mic-toggle').textContent = state.micMode === 'scene' ? '● RECORD SCENE' : '● RECORD FULL';
      };
    });
    $('btn-tp-prev').onclick = () => selectScene(state.activeSceneIdx - 1);
    $('btn-tp-next').onclick = () => selectScene(state.activeSceneIdx + 1);
    $('btn-mic-toggle').onclick = async () => {
      const btn = $('btn-mic-toggle'), status = $('mic-status');
      if (!state.micRecording) {
        try {
          await SP.startMicRecording();
          state.micRecording = true;
          btn.classList.add('recording'); btn.textContent = '■ STOP RECORDING';
          status.textContent = state.micMode === 'scene' ? `RECORDING ${activeScene().id}… SPEAK NOW` : 'RECORDING FULL TAKE…';
          state.micMeterTimer = setInterval(() => { $('mic-meter-fill').style.width = `${Math.round(SP.getMicLevel() * 100)}%`; }, 60);
        } catch (err) { status.textContent = `MIC ERR: ${err.message}`; }
      } else {
        clearInterval(state.micMeterTimer); $('mic-meter-fill').style.width = '2%';
        state.micRecording = false; btn.classList.remove('recording');
        btn.textContent = state.micMode === 'scene' ? '● RECORD SCENE' : '● RECORD FULL';
        try {
          if (state.micMode === 'scene') {
            const res = await SP.stopMicRecordingForScene(state.project, state.activeSceneIdx);
            status.textContent = `SAVED ${activeScene().id} (${res.durationSec.toFixed(1)}s) · ${res.recordedCount} scene(s) baked`;
          } else {
            const res = await SP.stopMicRecordingFull(state.project);
            status.textContent = `FULL TAKE SAVED (${res.durationSec.toFixed(1)}s)`;
          }
          recomputeAndRefresh(true);
        } catch (err) { status.textContent = `STOP ERR: ${err.message}`; }
      }
    };

    const clearVoice = () => { SP.clearVoiceTrack(state.project); showVoiceProgress(null); $('upload-voice-status').textContent = 'NO FILE LOADED'; $('upload-voice-sub').textContent = 'Auto-timed to scenes · mastered into MP4'; recomputeAndRefresh(true); };
    $('btn-mic-clear').onclick = clearVoice;
    $('btn-clear-voice-upload').onclick = clearVoice;
    $('btn-clear-voice-all').onclick = clearVoice;

    const vdz = $('voice-dropzone');
    vdz.ondragover = (e) => { e.preventDefault(); vdz.classList.add('drag-over'); };
    vdz.ondragleave = () => vdz.classList.remove('drag-over');
    vdz.ondrop = (e) => { e.preventDefault(); vdz.classList.remove('drag-over'); handleVoiceUploadFile(e.dataTransfer.files[0]); };
    $('voice-file-input').onchange = (e) => handleVoiceUploadFile(e.target.files[0]);

    // Style Mixer bindings
    recSel.onchange = () => { const hit = SP.STYLE_RECIPES.find((r) => r.id === recSel.value); if (hit) { state.project.style = Object.assign({}, hit.style); recomputeAndRefresh(true); } };
    const doShuffle = () => { state.project.style = SP.shuffleSmartCombo(state.project.style); $('style-recipe').value = ''; recomputeAndRefresh(true); };
    $('btn-shuffle-combo').onclick = doShuffle;
    $('btn-shuffle-style').onclick = doShuffle;
    $('style-bgmode').onchange = (e) => { state.project.style.bgMode = e.target.value; updateTelemetry(); drawStage(); syncJsonEditor(); };
    $('style-transition').onchange = (e) => { state.project.style.transition = e.target.value; drawStage(); syncJsonEditor(); };
    $('style-textmotion').onchange = (e) => { state.project.style.textMotion = e.target.value; drawStage(); syncJsonEditor(); };
    $('style-finish').onchange = (e) => { state.project.style.finish = e.target.value; drawStage(); syncJsonEditor(); };
    $('insp-transition').onchange = (e) => { const s = activeScene(); if (s) { s.transition = e.target.value; syncJsonEditor(); } };

    document.querySelectorAll('.cat-tab').forEach((tab) => { tab.onclick = () => { state.activeCat = tab.dataset.cat; renderShotPicker(activeScene()?.verb); }; });
    $('project-title').oninput = (e) => { state.project.title = e.target.value; syncJsonEditor(); };
    document.querySelectorAll('[data-aspect]').forEach((b) => { b.onclick = () => { state.project.aspect = b.dataset.aspect; recomputeAndRefresh(true); }; });
    document.querySelectorAll('[data-fps-feel]').forEach((b) => { b.onclick = () => { state.project.style.fpsFeel = b.dataset.fpsFeel; recomputeAndRefresh(true); }; });
    document.querySelectorAll('[data-medium]').forEach((b) => {
      b.onclick = () => { state.project.style = Object.assign({}, SP.DEFAULT_STYLES[SP.normalizeMedium(b.dataset.medium)]); $('style-recipe').value = ''; recomputeAndRefresh(true); };
    });

    $('btn-captions').onclick = () => { state.project.captions = state.project.captions === false; updateTelemetry(); drawStage(); };
    $('btn-safe-zones').onclick = (e) => { state.showSafeZones = !state.showSafeZones; e.currentTarget.classList.toggle('active', state.showSafeZones); drawStage(); };
    $('btn-aim-spotlight').onclick = (e) => { state.aimMode = !state.aimMode; e.currentTarget.classList.toggle('active', state.aimMode); $('aim-overlay').hidden = !state.aimMode; $('stage-hint').hidden = !state.aimMode; };

    let dragStart = null;
    $('aim-overlay').onmousedown = (e) => { const r = e.currentTarget.getBoundingClientRect(); dragStart = { x: e.clientX - r.left, y: e.clientY - r.top, rect: r }; };
    window.addEventListener('mouseup', (e) => {
      if (!dragStart) return;
      const sc = activeScene(), bounds = SP.getLastSpotlightBounds();
      if (sc && sc.verb === 'device_spotlight' && bounds) {
        const r = dragStart.rect, x1 = Math.min(dragStart.x, e.clientX - r.left), y1 = Math.min(dragStart.y, e.clientY - r.top);
        const x2 = Math.max(dragStart.x, e.clientX - r.left), y2 = Math.max(dragStart.y, e.clientY - r.top);
        if (x2 - x1 > 16 && y2 - y1 > 12) {
          const sx = stageCanvas.width / r.width, sy = stageCanvas.height / r.height;
          sc.data.focusRect = [SP.clamp(((x1 * sx) - bounds.x) / bounds.w, 0.01, 0.9), SP.clamp(((y1 * sy) - bounds.y) / bounds.h, 0.01, 0.9), SP.clamp(((x2 - x1) * sx) / bounds.w, 0.08, 0.98), SP.clamp(((y2 - y1) * sy) / bounds.h, 0.06, 0.98)];
          drawStage(); syncJsonEditor();
        }
      }
      dragStart = null;
    });

    let draggingActor = null;
    stageCanvas.onmousedown = (e) => {
      const sc = activeScene(); if (!sc || sc.verb !== 'custom_stage' || state.aimMode) return;
      const r = stageCanvas.getBoundingClientRect();
      const sx = ((e.clientX - r.left) / r.width) * stageCanvas.width, sy = ((e.clientY - r.top) / r.height) * stageCanvas.height;
      const hit = SP.getCustomStageHitAt(sx, sy);
      if (hit) draggingActor = { hit, actor: sc.data.actors.find((a) => a.id === hit.actorId) };
    };
    window.addEventListener('mousemove', (e) => {
      if (!draggingActor) return;
      const r = stageCanvas.getBoundingClientRect();
      const sx = ((e.clientX - r.left) / r.width) * stageCanvas.width, sy = ((e.clientY - r.top) / r.height) * stageCanvas.height;
      const { hit, actor } = draggingActor;
      if (actor) { actor.x = Math.round(SP.clamp(((sx - hit.boxX) / hit.boxW) * 100, 8, 92)); actor.y = Math.round(SP.clamp(((sy - hit.boxY) / hit.boxH) * 100, 14, 86)); drawStage(); syncJsonEditor(); }
    });
    window.addEventListener('mouseup', () => { draggingActor = null; });

    document.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.onclick = () => {
        document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.dock-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${tab.dataset.mode}`));
        if (tab.dataset.mode === 'ollama') probeOllama();
        if (tab.dataset.mode === 'json') syncJsonEditor();
      };
    });

    const s1Drop = $('step1-dna-drop');
    s1Drop.ondragover = (e) => { e.preventDefault(); s1Drop.classList.add('drag-over'); };
    s1Drop.ondragleave = () => s1Drop.classList.remove('drag-over');
    s1Drop.ondrop = (e) => { e.preventDefault(); s1Drop.classList.remove('drag-over'); handleImageFileForDNA(e.dataTransfer.files[0]); };
    $('step1-dna-input').onchange = (e) => handleImageFileForDNA(e.target.files[0]);
    $('btn-clear-step1-dna').onclick = (e) => { e.preventDefault(); e.stopPropagation(); state.attachedDnaStyle = null; state.attachedDnaThumb = null; renderStep1DnaPreview(); $('paste-status').textContent = 'REFERENCE CLEARED'; };

    $('btn-copy-prompt').onclick = async () => {
      const prompt = SP.buildPromptForExternalAI({ topic: $('brief-topic').value, targetSec: Number($('brief-len').value), attachedStyle: state.attachedDnaStyle });
      await navigator.clipboard.writeText(prompt).catch(() => {});
      const btn = $('btn-copy-prompt'), was = btn.textContent;
      if (!btn.dataset.busy) { btn.dataset.busy = '1'; btn.textContent = 'COPIED · PASTE IT INTO YOUR AI'; setTimeout(() => { btn.textContent = was; delete btn.dataset.busy; }, 3500); }
      $('paste-status').textContent = `PROMPT COPIED (${SP.estimateTokens(prompt)} TOK)${state.attachedDnaStyle ? ' · INCLUDES DNA' : ''}`;
    };
    $('btn-build-paste').onclick = () => {
      const res = SP.parseLooseBlueprint($('paste-input').value);
      if (!res.ok) { $('paste-status').textContent = `ERROR · ${res.error}`; return; }
      loadProject(res.project); $('paste-status').textContent = `BUILT ${res.project.scenes.length} SCENES · ${res.heals.length} HEALS`;
    };

    $('btn-probe-ollama').onclick = probeOllama;
    $('btn-ollama-gen').onclick = async () => {
      const log = $('ollama-log'); if (!state.ollamaOnline) { log.textContent = 'Ollama offline — check CORS hint above.'; return; }
      try {
        const prompt = SP.buildPromptForExternalAI({ topic: $('ollama-topic').value, targetSec: 30, attachedStyle: state.attachedDnaStyle });
        const out = await callOllama($('ollama-model').value, prompt, log);
        const res = SP.parseLooseBlueprint(out.text); if (!res.ok) throw new Error(res.error);
        loadProject(res.project); log.textContent = `BUILT ${res.project.scenes.length} SCENES · ${out.evalCount} TOK`;
      } catch (err) { log.textContent = `ERR · ${err.message}`; }
    };
    $('btn-ollama-rewrite').onclick = async () => {
      const log = $('ollama-log'), sc = activeScene(); if (!state.ollamaOnline || !sc) { log.textContent = 'Ollama offline or no scene selected.'; return; }
      try {
        const prompt = `Rewrite ONLY this single ScenePrint v3 scene JSON. Output JSON object only.\nINSTRUCTION: ${$('ollama-scene-cmd').value}\nCURRENT: ${JSON.stringify(sc)}\nAllowed verbs: ${SP.CANONICAL_VERBS.join(', ')}`;
        const out = await callOllama($('ollama-model').value, prompt, log);
        const parsed = SP.parseLooseBlueprint(`{"title":"tmp","scenes":[${out.text.replace(/^\s*\[|\s*\]\s*$/g, '')}]}`);
        if (!parsed.ok) throw new Error(parsed.error);
        const next = parsed.project.scenes[0]; next.id = sc.id;
        state.project.scenes[state.activeSceneIdx] = next;
        recomputeAndRefresh(true); log.textContent = `UPDATED ${sc.id} · ${out.evalCount} TOK`;
      } catch (err) { log.textContent = `ERR · ${err.message}`; }
    };

    $('btn-apply-json').onclick = () => { const res = SP.parseLooseBlueprint($('json-editor').value); if (!res.ok) { $('lint-box').textContent = `ERR · ${res.error}`; return; } loadProject(res.project); };
    $('btn-copy-json').onclick = () => navigator.clipboard.writeText(SP.projectBlueprintJson(state.project, true)).catch(() => {});
    $('btn-dl-json').onclick = () => downloadBlob(new Blob([SP.projectBlueprintJson(state.project, true)], { type: 'application/json' }), `${state.project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.sceneprint.json`);

    const dz = $('dna-dropzone');
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('drag-over'); };
    dz.ondragleave = () => dz.classList.remove('drag-over');
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('drag-over'); handleImageFileForDNA(e.dataTransfer.files[0]); };
    $('dna-file-input').onchange = (e) => handleImageFileForDNA(e.target.files[0]);

    document.querySelectorAll('[data-swatch]').forEach((inp) => { inp.oninput = () => { state.project.style[inp.dataset.swatch] = inp.value; updateTelemetry(); renderStyleControls(); drawStage(); }; });
    $('style-camera').onchange = (e) => { state.project.style.camera = e.target.value; drawStage(); syncJsonEditor(); };
    $('style-font').onchange = (e) => { state.project.style.fontPair = e.target.value; drawStage(); syncJsonEditor(); };
    $('style-grain').oninput = (e) => { state.project.style.grain = Number(e.target.value); $('grain-val').textContent = `${Math.round(state.project.style.grain * 100)}%`; drawStage(); };
    $('btn-export-style').onclick = () => downloadBlob(new Blob([SP.exportStyleCartridge(state.project.style, state.project.title)], { type: 'application/json' }), 'custom.style.json');
    $('style-file-input').onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((txt) => { const res = SP.parseStyleCartridge(txt); if (res.ok) { state.project.style = res.style; recomputeAndRefresh(true); } }); };

    $('insp-headline').oninput = (e) => { const s = activeScene(); if (s) { s.headline = e.target.value; renderScriptRows(); drawStage(); syncJsonEditor(); } };
    $('insp-tag').oninput = (e) => { const s = activeScene(); if (s) { s.tag = e.target.value; drawStage(); syncJsonEditor(); } };
    $('insp-callout').onchange = (e) => { const s = activeScene(); if (s) { s.data.callout = e.target.value; drawStage(); syncJsonEditor(); } };
    $('insp-say').oninput = (e) => { const s = activeScene(); if (s) { s.say = e.target.value; s.triggerWord = SP.pickTriggerWord(s.say, s.triggerWord); recomputeAndRefresh(true); } };

    const pz = $('proof-dropzone');
    pz.ondragover = (e) => { e.preventDefault(); pz.classList.add('drag-over'); };
    pz.ondragleave = () => pz.classList.remove('drag-over');
    pz.ondrop = (e) => { e.preventDefault(); pz.classList.remove('drag-over'); handleProofImageFile(e.dataTransfer.files[0]); };
    $('proof-file-input').onchange = (e) => handleProofImageFile(e.target.files[0]);
    $('btn-photo-frame').onclick = () => { const s = activeScene(); if (s) { s.data.frame = s.data.frame === 'window' ? 'full' : 'window'; recomputeAndRefresh(true); } };
    $('btn-clear-proof').onclick = () => { const s = activeScene(); if (s) { s.imageDataUrl = null; s.imageName = null; recomputeAndRefresh(true); } };

    const addScene = () => {
      const idx = state.project.scenes.length;
      const n = SP.normalizeScene({ id: `S${String(idx + 1).padStart(2, '0')}`, verb: 'line_chart', headline: 'New trend beat', tag: 'DATA', say: 'Notice how the curve jumps right after the threshold.', triggerWord: 'jumps' }, idx, []);
      state.project.scenes.push(n); state.activeSceneIdx = idx; state.activeCat = catOfVerb(n.verb); recomputeAndRefresh(false);
    };
    $('btn-add-scene-left').onclick = addScene;
    $('btn-add-scene-tl').onclick = addScene;
    $('btn-dup-scene').onclick = () => {
      const sc = activeScene(); if (!sc) return;
      const copy = JSON.parse(JSON.stringify(sc)); copy.id = `S${String(state.project.scenes.length + 1).padStart(2, '0')}`;
      state.project.scenes.splice(state.activeSceneIdx + 1, 0, copy); state.activeSceneIdx++; recomputeAndRefresh(false);
    };
    $('btn-del-scene').onclick = () => {
      if (state.project.scenes.length <= 1) return;
      state.project.scenes.splice(state.activeSceneIdx, 1); state.project.scenes.forEach((s, i) => { s.id = `S${String(i + 1).padStart(2, '0')}`; });
      state.activeSceneIdx = Math.max(0, state.activeSceneIdx - 1); recomputeAndRefresh(false);
    };

    $('btn-play').onclick = togglePlay;
    $('btn-prev-scene').onclick = () => selectScene(state.activeSceneIdx - 1);
    $('btn-next-scene').onclick = () => selectScene(state.activeSceneIdx + 1);
    $('btn-step-back').onclick = () => { state.playheadSec = Math.max(0, state.playheadSec - 1 / 30); drawStage(); };
    $('btn-step-fwd').onclick = () => { state.playheadSec = Math.min(state.project.totalDurationSec, state.playheadSec + 1 / 30); drawStage(); };

    const tlScroll = $('tl-scroll'); let scrubbing = false;
    const seekFromEvent = (e) => {
      const r = tlScroll.getBoundingClientRect();
      state.playheadSec = SP.clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * state.project.totalDurationSec;
      const idx = state.project.scenes.findIndex((s) => state.playheadSec >= s.startSec && state.playheadSec < s.startSec + s.durationSec);
      if (idx !== -1 && idx !== state.activeSceneIdx) { state.activeSceneIdx = idx; state.activeCat = catOfVerb(state.project.scenes[idx].verb); renderInspector(); renderScriptRows(); renderTeleprompter(); }
      drawStage();
    };
    tlScroll.onmousedown = (e) => { scrubbing = true; seekFromEvent(e); };
    window.addEventListener('mousemove', (e) => { if (scrubbing) seekFromEvent(e); });
    window.addEventListener('mouseup', () => { scrubbing = false; });

    $('btn-guide-modal').onclick = () => { $('guide-modal').hidden = false; };
    $('btn-close-guide').onclick = () => { $('guide-modal').hidden = true; };
    $('btn-guide-done').onclick = () => { $('guide-modal').hidden = true; };

    $('btn-share').onclick = async () => {
      const hash = await SP.encodeShareHash(state.project); history.replaceState(null, '', hash);
      await navigator.clipboard.writeText(location.href).catch(() => {});
      const old = $('btn-share').textContent; $('btn-share').textContent = 'Copied'; setTimeout(() => { $('btn-share').textContent = old; }, 1600);
    };

    $('skill-preview').textContent = SP.SKILL_MD;
    $('btn-skill-modal').onclick = () => { $('skill-modal').hidden = false; };
    $('btn-close-skill').onclick = () => { $('skill-modal').hidden = true; };
    $('btn-copy-skill').onclick = () => navigator.clipboard.writeText(SP.SKILL_MD).catch(() => {});
    $('btn-dl-skill').onclick = () => downloadBlob(new Blob([SP.SKILL_MD], { type: 'text/markdown' }), 'SKILL.md');

    $('btn-export').onclick = async () => {
      if (state.playing) togglePlay();
      $('export-modal').hidden = false; $('export-preview').hidden = true; $('export-download').hidden = true; $('export-stats').hidden = true; $('btn-cancel-export').hidden = false;
      $('export-voice-notice').hidden = SP.getAudioState().hasVoiceBuffer;
      state.exportAbort = new AbortController();
      try {
        const res = await SP.exportProjectToMp4(state.project, {
          signal: state.exportAbort.signal,
          onProgress: (p) => { $('export-fill').style.width = `${p.pct}%`; $('export-label').textContent = p.label; },
        });
        const url = URL.createObjectURL(res.blob);
        $('export-preview').src = url; $('export-preview').hidden = false;
        $('export-download').href = url; $('export-download').download = `${state.project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sceneprint'}.mp4`; $('export-download').hidden = false;
        $('btn-cancel-export').hidden = true; $('export-stats').hidden = false;
        $('export-stats').textContent = `${res.stats.width}×${res.stats.height} · ${res.stats.fps}fps locked · ${res.stats.totalFrames} frames · ${res.stats.fileSizeMB} MB · rendered in ${res.stats.elapsedSec}s`;
      } catch (err) { $('export-label').textContent = `EXPORT ERROR: ${err.message}`; }
    };
    $('btn-cancel-export').onclick = () => { if (state.exportAbort) state.exportAbort.abort(); $('export-modal').hidden = true; };
    $('btn-close-export').onclick = () => { if (state.exportAbort) state.exportAbort.abort(); $('export-modal').hidden = true; };

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowLeft') selectScene(state.activeSceneIdx - 1);
      else if (e.code === 'ArrowRight') selectScene(state.activeSceneIdx + 1);
    });
    window.addEventListener('resize', () => renderTimeline());
  }

  SP.API = {
    getState: () => ({ title: state.project.title, aspect: state.project.aspect, flow: state.activeFlow, medium: state.project.style.medium, bgMode: state.project.style.bgMode, transition: state.project.style.transition, textMotion: state.project.style.textMotion, finish: state.project.style.finish, scenes: state.project.scenes.length, duration: state.project.totalDurationSec, audio: SP.getAudioState() }),
    setFlow: (f) => setActiveFlow(f),
    setVoiceSrc: (s) => setVoiceSourceTab(s),
    setMedium: (m) => { const n = SP.normalizeMedium(m); state.project.style = Object.assign({}, SP.DEFAULT_STYLES[n]); recomputeAndRefresh(true); },
    setCombo: (partial) => { Object.assign(state.project.style, partial || {}); recomputeAndRefresh(true); },
    shuffleCombo: (seed) => { state.project.style = SP.shuffleSmartCombo(state.project.style, seed); recomputeAndRefresh(true); },
    applyRecipe: (id) => { const h = SP.STYLE_RECIPES.find((r) => r.id === id); if (h) { state.project.style = Object.assign({}, h.style); recomputeAndRefresh(true); } },
    setSceneTransition: (t) => { const s = activeScene(); if (s) { s.transition = t; drawStage(); syncJsonEditor(); } },
    setAspect: (a) => { state.project.aspect = a; recomputeAndRefresh(true); },
    setSafeZones: (on) => { state.showSafeZones = Boolean(on); drawStage(); },
    selectScene: (i) => selectScene(i),
    seek: (sec) => { state.playheadSec = SP.clamp(sec, 0, state.project.totalDurationSec); drawStage(); },
    loadPreset: (id) => { const h = SP.PRESETS.find((x) => x.id === id); if (h) { $('preset-select').value = id; loadProject(h.project); } },
    attachDnaFromCanvas: (canvasEl) => applyImageForStyleDNA(canvasEl, canvasEl.toDataURL('image/png')),
    getStep1Prompt: () => SP.buildPromptForExternalAI({ topic: $('brief-topic').value, targetSec: Number($('brief-len').value), attachedStyle: state.attachedDnaStyle }),
    exportMp4Base64: async (maxDurationSec) => {
      const res = await SP.exportProjectToMp4(state.project, { maxDurationSec: maxDurationSec || 6 });
      const u8 = new Uint8Array(res.buffer); let bin = '';
      for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return { base64: btoa(bin), stats: res.stats };
    },
  };

  async function boot() {
    wireEvents();
    if (location.hash && (location.hash.startsWith('#z=') || location.hash.startsWith('#v='))) {
      const decoded = await SP.decodeShareHash(location.hash);
      if (decoded && decoded.ok) loadProject(decoded.project);
      else recomputeAndRefresh(false);
    } else {
      recomputeAndRefresh(false);
    }
    state.lastFrameMs = performance.now();
    requestAnimationFrame(tick);
    root.ScenePrintReady = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
