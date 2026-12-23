/* ScenePrint v3.2 — Anti-Robot Voice Studio, Broadcast Mastering Bus, Mic Teleprompter & Procedural Bed
 * Modes: (1) HD Kokoro-82M Neural Voice (real MB/% progress + instant re-stitch), (2) Built-in Mic Recorder,
 * (3) Custom MP3/WAV Upload, (4) Tight-Paced Draft Preview / Foley + Ambient Bed.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  // Verified top-graded voices in kokoro-js@1.2.1 (low-grade F+ voices removed)
  const VOICE_PRESETS = [
    { id: 'af_heart', label: 'Heart · US Female (Warm · Grade A)' },
    { id: 'af_bella', label: 'Bella · US Female (Expressive · A-)' },
    { id: 'af_nicole', label: 'Nicole · US Female (Studio · B)' },
    { id: 'bf_emma', label: 'Emma · UK Female (Documentary · B)' },
    { id: 'am_michael', label: 'Michael · US Male (Clear Tech · B)' },
    { id: 'am_fenrir', label: 'Fenrir · US Male (Deep Narrator · B)' },
    { id: 'am_puck', label: 'Puck · US Male (Upbeat · B)' },
    { id: 'bm_george', label: 'George · UK Male (Classic · B)' },
  ];

  const TONE_PRESETS = [
    { id: 'podcast_warm', label: 'Podcast Warm (Recommended)' },
    { id: 'studio_crisp', label: 'Crisp Studio' },
    { id: 'punchy_short', label: 'Punchy Short / Reels' },
    { id: 'raw', label: 'Flat Raw (Bypass EQ)' },
  ];

  const BED_PRESETS = [
    { id: 'warm_pulse', label: 'Warm Studio Pulse' },
    { id: 'cinema_sub', label: 'Deep Cinema Sub' },
    { id: 'tech_air', label: 'Clean Tech Air' },
    { id: 'none', label: 'None (Voice + Foley Only)' },
  ];

  const MARKER_SWIPE_VERBS = new Set([
    'device_spotlight', 'quote_cutout', 'social_card', 'code_diff', 'desk_collage', 'search_bar_type',
  ]);
  const SOFT_THUD_VERBS = new Set([
    'kinetic_slam', 'counter_hero', 'versus_split', 'balance_scale', 'bento_grid', 'split_slider', 'meter_deplete',
  ]);

  const voiceConfig = {
    voiceId: 'af_heart',
    speed: 1.04,
    breathGapSec: 0.16,
    tonePreset: 'podcast_warm',
    foleyLevel: 0.65,
    bedPreset: 'warm_pulse',
    bedLevel: 0.28,
    draftOsTts: true,
  };

  let masterAudioBuffer = null;
  let cachedMasterMix = null;
  let cachedMixKey = '';
  let audioMode = 'draft'; // 'draft' | 'kokoro' | 'mic' | 'custom'
  let customFileName = null;
  let sceneClipMap = {}; // { sceneIdx: { samples: Float32Array, sr: number } } for instant re-stitch
  let audioSourceNode = null;
  let liveCtx = null;
  let kokoroInstance = null;
  let kokoroDevice = null;
  let liveTtsSpeakingIdx = -1;

  // Mic recorder runtime state
  let micStream = null;
  let micRecorder = null;
  let micChunks = [];
  let micAnalyser = null;
  let micMeterCtx = null;

  if (root.speechSynthesis && typeof root.speechSynthesis.addEventListener === 'function') {
    root.speechSynthesis.addEventListener('voiceschanged', () => { pickBestBrowserVoice(); });
  }

  function invalidateMixCache() {
    cachedMasterMix = null;
    cachedMixKey = '';
  }

  function getVoiceConfig() {
    return Object.assign({}, voiceConfig);
  }

  function setVoiceConfig(partial, project) {
    if (!partial || typeof partial !== 'object') return getVoiceConfig();
    if (partial.voiceId && VOICE_PRESETS.some((v) => v.id === partial.voiceId)) voiceConfig.voiceId = partial.voiceId;
    if (isFinite(Number(partial.speed))) voiceConfig.speed = SP.clamp(Number(partial.speed), 0.85, 1.3);
    if (isFinite(Number(partial.breathGapSec))) voiceConfig.breathGapSec = SP.clamp(Number(partial.breathGapSec), 0.06, 0.5);
    if (partial.tonePreset && TONE_PRESETS.some((t) => t.id === partial.tonePreset)) voiceConfig.tonePreset = partial.tonePreset;
    if (isFinite(Number(partial.foleyLevel))) voiceConfig.foleyLevel = SP.clamp(Number(partial.foleyLevel), 0, 1);
    if (partial.bedPreset && BED_PRESETS.some((b) => b.id === partial.bedPreset)) voiceConfig.bedPreset = partial.bedPreset;
    if (isFinite(Number(partial.bedLevel))) voiceConfig.bedLevel = SP.clamp(Number(partial.bedLevel), 0, 1);
    if (typeof partial.draftOsTts === 'boolean') {
      voiceConfig.draftOsTts = partial.draftOsTts;
      if (!voiceConfig.draftOsTts) stopLiveSpeech();
    }
    invalidateMixCache();
    if (project) {
      if ((audioMode === 'kokoro' || audioMode === 'mic') && Object.keys(sceneClipMap).length > 0) {
        restitchSceneClips(project);
      } else if (!masterAudioBuffer) {
        recomputeEstimatedTimeline(project);
      }
    }
    return getVoiceConfig();
  }

  // Smart speech prosody normalizer so neither Kokoro nor OS TTS chokes on abbreviations/symbols
  function humanizeForSpeech(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    s = s
      .replace(/(\d+(?:\.\d+)?)\s*fps\b/gi, '$1 frames per second')
      .replace(/(\d+(?:\.\d+)?)\s*ms\b/gi, '$1 milliseconds')
      .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent')
      .replace(/(\d+)\s*h\b/g, '$1 hours')
      .replace(/\bvs\.?\b/gi, 'versus')
      .replace(/\bMP4\b/g, 'M P 4')
      .replace(/\bAPI\b/g, 'A P I')
      .replace(/\bJSON\b/g, 'Jason')
      .replace(/\bUI\b/g, 'U I')
      .replace(/\bGPU\b/g, 'G P U')
      .replace(/\bCPU\b/g, 'C P U')
      .replace(/\s*(?:->|→)\s*/g, ', ')
      .replace(/\s+·\s+/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!/[.!?]$/.test(s)) s += '.';
    return s;
  }

  function wordWeight(w) {
    const clean = String(w || '').replace(/[^a-zA-Z0-9]/g, '');
    let weight = Math.max(2, clean.length * 0.72);
    if (/[,.]$/.test(w)) weight += 1.4;
    if (/[?!;:]$/.test(w)) weight += 1.9;
    return weight;
  }

  function assignWordsInsideWindow(words, startSec, durSec, triggerWord) {
    const out = [];
    const weights = words.map(wordWeight);
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    let cursor = startSec;
    const usable = Math.max(0.4, durSec);
    words.forEach((txt, i) => {
      const span = (weights[i] / totalW) * usable;
      out.push({ text: txt, start: cursor, end: cursor + span });
      cursor += span;
    });
    const needle = String(triggerWord || '').toLowerCase().replace(/[^a-z0-9%$]/g, '');
    let trigTime = startSec + usable * 0.45;
    if (needle) {
      const hit = out.find((w) => w.text.toLowerCase().replace(/[^a-z0-9%$]/g, '') === needle) ||
        out.find((w) => w.text.toLowerCase().replace(/[^a-z0-9%$]/g, '').includes(needle));
      if (hit) trigTime = hit.start;
    }
    return { words: out, triggerTimeSec: trigTime };
  }

  // Tight, snappy default timeline estimation (eliminates the old 0.97s dead air per scene)
  function recomputeEstimatedTimeline(project) {
    let cursor = 0;
    const wps = 2.95 * voiceConfig.speed;
    const gap = voiceConfig.breathGapSec;
    project.scenes.forEach((sc) => {
      const words = String(sc.say || '').trim().split(/\s+/).filter(Boolean);
      const speechDur = Math.max(2.1, words.length / wps + 0.18);
      const dur = Number((speechDur + gap).toFixed(2));
      sc.startSec = Number(cursor.toFixed(2));
      sc.durationSec = dur;
      const res = assignWordsInsideWindow(words, cursor + 0.08, Math.max(0.5, speechDur - 0.06), sc.triggerWord);
      sc.words = res.words;
      sc.triggerTimeSec = Number(res.triggerTimeSec.toFixed(2));
      cursor += dur;
    });
    project.totalDurationSec = Number(Math.max(1, cursor).toFixed(2));
    invalidateMixCache();
    return project;
  }

  function pickBestBrowserVoice() {
    try {
      const synth = root.speechSynthesis;
      if (!synth || typeof synth.getVoices !== 'function') return null;
      const voices = synth.getVoices() || [];
      if (!voices.length) return null;
      const enVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ''));
      const pool = enVoices.length ? enVoices : voices;
      const preferred = [
        (v) => /natural/i.test(v.name) && /en-US/i.test(v.lang),
        (v) => /online/i.test(v.name) && /en/i.test(v.lang),
        (v) => /google us english/i.test(v.name),
        (v) => /google uk english/i.test(v.name),
        (v) => /microsoft (aria|guy|jenny)/i.test(v.name),
        (v) => /samantha/i.test(v.name),
        (v) => !/(david|zira)/i.test(v.name) && /en-US/i.test(v.lang),
        (v) => /en-US/i.test(v.lang),
      ];
      for (const test of preferred) {
        const hit = pool.find(test);
        if (hit) return hit;
      }
      return pool[0];
    } catch (_) {
      return null;
    }
  }

  function stopLiveSpeech() {
    liveTtsSpeakingIdx = -1;
    try {
      if (root.speechSynthesis && typeof root.speechSynthesis.cancel === 'function') {
        root.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function speakSceneAtIndex(project, idx) {
    if (!voiceConfig.draftOsTts || masterAudioBuffer) return;
    const synth = root.speechSynthesis;
    if (!synth || typeof root.SpeechSynthesisUtterance !== 'function') return;
    const sc = project && project.scenes && project.scenes[idx];
    if (!sc || !sc.say) return;
    if (liveTtsSpeakingIdx === idx) return;
    try {
      synth.cancel();
      const spoken = humanizeForSpeech(sc.say);
      const utt = new root.SpeechSynthesisUtterance(spoken);
      const voice = pickBestBrowserVoice();
      if (voice) utt.voice = voice;
      utt.lang = (voice && voice.lang) || 'en-US';
      const wordsCount = spoken.split(/\s+/).filter(Boolean).length;
      const targetSec = Math.max(1.6, (sc.durationSec || 3.5) - voiceConfig.breathGapSec - 0.12);
      const neededRate = (wordsCount / 2.65) / targetSec;
      utt.rate = SP.clamp(neededRate * 0.72 + voiceConfig.speed * 0.28, 0.88, 1.24);
      utt.pitch = 1.0;
      utt.volume = 0.94;
      liveTtsSpeakingIdx = idx;
      utt.onend = () => { if (liveTtsSpeakingIdx === idx) liveTtsSpeakingIdx = -1; };
      utt.onerror = () => { if (liveTtsSpeakingIdx === idx) liveTtsSpeakingIdx = -1; };
      synth.speak(utt);
    } catch (_) {
      liveTtsSpeakingIdx = -1;
    }
  }

  function speakSceneLive(project, playheadSec) {
    if (!voiceConfig.draftOsTts || masterAudioBuffer || !project || !project.scenes || !project.scenes.length) return;
    const idx = project.scenes.findIndex((s) => playheadSec >= s.startSec && playheadSec < s.startSec + s.durationSec);
    liveTtsSpeakingIdx = -1;
    speakSceneAtIndex(project, idx >= 0 ? idx : 0);
  }

  function notifyLiveSceneChange(project, sceneIdx) {
    if (!voiceConfig.draftOsTts || masterAudioBuffer) return;
    speakSceneAtIndex(project, sceneIdx);
  }

  function makeNoiseBuffer(ctx, durSec, seed) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    const rng = SP.mulberry32(seed || 777);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = rng() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = SP.clamp((b0 + b1 + b2 + white * 0.25) * 0.9, -1, 1);
    }
    return buf;
  }

  function scheduleFoleyHit(ctx, dest, kind, when, gainLevel) {
    if (when < 0 || gainLevel <= 0.001) return;
    const g = ctx.createGain();
    g.connect(dest);
    if (kind === 'camera_whoosh') {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.26, 301);
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(340, when);
      filt.frequency.exponentialRampToValueAtTime(1380, when + 0.13);
      filt.frequency.exponentialRampToValueAtTime(420, when + 0.24);
      filt.Q.value = 1.4;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gainLevel * 0.62, when + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.25);
      src.connect(filt); filt.connect(g); src.start(when); src.stop(when + 0.26);
    } else if (kind === 'marker_swipe') {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.20, 509);
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(1850, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gainLevel * 0.40, when + 0.028);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.19);
      src.connect(filt); filt.connect(g); src.start(when); src.stop(when + 0.20);
    } else if (kind === 'soft_thud') {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.14, 919);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(280, when);
      filt.frequency.exponentialRampToValueAtTime(70, when + 0.12);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gainLevel * 0.92, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.13);
      src.connect(filt); filt.connect(g); src.start(when); src.stop(when + 0.14);
    } else {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.055, 1181);
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(2100, when);
      filt.Q.value = 1.9;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gainLevel * 0.48, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
      src.connect(filt); filt.connect(g); src.start(when); src.stop(when + 0.055);
    }
  }

  // Broadcast Voice Mastering Chain (reduces robotic metallic resonance & adds warm chest presence)
  function connectVoiceMasteringChain(offCtx, sourceNode, destNode, preset) {
    if (preset === 'raw') {
      sourceNode.connect(destNode);
      return;
    }
    const hpf = offCtx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = preset === 'punchy_short' ? 100 : 85;

    const body = offCtx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = preset === 'punchy_short' ? 210 : 190;
    body.Q.value = 0.9;
    body.gain.value = preset === 'podcast_warm' ? 2.8 : preset === 'punchy_short' ? 2.0 : 0.8;

    const mid = offCtx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = preset === 'studio_crisp' ? 4000 : 3100;
    mid.Q.value = 1.5;
    mid.gain.value = preset === 'podcast_warm' ? -2.2 : preset === 'punchy_short' ? 2.6 : 2.1;

    const air = offCtx.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = 8200;
    air.gain.value = preset === 'podcast_warm' ? 1.6 : 1.0;

    const comp = offCtx.createDynamicsCompressor();
    comp.threshold.value = preset === 'punchy_short' ? -21 : -18;
    comp.knee.value = 12;
    comp.ratio.value = preset === 'punchy_short' ? 4.2 : preset === 'studio_crisp' ? 2.6 : 3.0;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;

    const makeup = offCtx.createGain();
    makeup.gain.value = preset === 'punchy_short' ? 1.24 : 1.16;

    sourceNode.connect(hpf);
    hpf.connect(body);
    body.connect(mid);
    mid.connect(air);
    air.connect(comp);
    comp.connect(makeup);
    makeup.connect(destNode);
  }

  // Deterministic procedural ambient studio bed (fills awkward gaps with subtle warm atmosphere)
  function scheduleAmbientBed(offCtx, destNode, totalDur, preset, level, hasVoice) {
    if (!preset || preset === 'none' || level <= 0.01) return;
    const baseGain = level * (hasVoice ? 0.062 : 0.095);
    const bedGain = offCtx.createGain();
    bedGain.gain.setValueAtTime(0.0001, 0);
    bedGain.gain.linearRampToValueAtTime(baseGain, Math.min(0.6, totalDur * 0.2));
    bedGain.gain.setValueAtTime(baseGain, Math.max(0.6, totalDur - 0.55));
    bedGain.gain.linearRampToValueAtTime(0.0001, totalDur);

    const lpf = offCtx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = preset === 'cinema_sub' ? 180 : preset === 'tech_air' ? 520 : 280;
    lpf.Q.value = 0.7;
    lpf.connect(bedGain);
    bedGain.connect(destNode);

    const chords = preset === 'cinema_sub'
      ? [65.41, 98.00, 130.81]
      : preset === 'tech_air'
        ? [146.83, 220.00, 293.66]
        : [110.00, 164.81, 220.00];

    chords.forEach((freq, idx) => {
      const osc = offCtx.createOscillator();
      osc.type = preset === 'tech_air' ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1) * 4.5;
      const g = offCtx.createGain();
      g.gain.value = idx === 0 ? 0.52 : 0.28;
      if (preset === 'warm_pulse') {
        const lfo = offCtx.createOscillator();
        lfo.frequency.value = 0.25 + idx * 0.07;
        const lfoG = offCtx.createGain();
        lfoG.gain.value = 0.08;
        lfo.connect(lfoG);
        lfoG.connect(g.gain);
        lfo.start(0);
        lfo.stop(totalDur);
      }
      osc.connect(g);
      g.connect(lpf);
      osc.start(0);
      osc.stop(totalDur);
    });
  }

  function computeMixKey(project) {
    const scenesSig = (project.scenes || []).map((s) => `${s.id}:${s.startSec}:${s.triggerTimeSec}:${s.verb}`).join('|');
    return `${audioMode}:${masterAudioBuffer ? masterAudioBuffer.length : 0}:${project.totalDurationSec}:${voiceConfig.tonePreset}:${voiceConfig.foleyLevel}:${voiceConfig.bedPreset}:${voiceConfig.bedLevel}:${scenesSig}`;
  }

  // A film with a voice is lifted to a normal listening level. AAC can overshoot, so peaks stay 1.9 dB under full scale.
  function setLevel(buffer, hasVoice) {
    let peak = 0;
    for (let c = 0; c < buffer.numberOfChannels; c++) for (const v of buffer.getChannelData(c)) if (Math.abs(v) > peak) peak = Math.abs(v);
    if (!peak || (peak <= 0.8 && !hasVoice)) return;
    const gain = Math.min(4, 0.8 / peak);
    for (let c = 0; c < buffer.numberOfChannels; c++) { const ch = buffer.getChannelData(c); for (let i = 0; i < ch.length; i++) ch[i] *= gain; }
  }

  async function renderMasterMix(project, forceRebuild) {
    const key = computeMixKey(project);
    if (!forceRebuild && cachedMasterMix && cachedMixKey === key) return cachedMasterMix;

    const sampleRate = 48000;
    const totalDur = Math.max(1, project.totalDurationSec || 10);
    const totalSamples = Math.ceil(totalDur * sampleRate);
    const offCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

    const masterGain = offCtx.createGain();
    masterGain.gain.value = 0.94;
    masterGain.connect(offCtx.destination);

    if (masterAudioBuffer) {
      const vSrc = offCtx.createBufferSource();
      vSrc.buffer = masterAudioBuffer;
      connectVoiceMasteringChain(offCtx, vSrc, masterGain, voiceConfig.tonePreset);
      vSrc.start(0);
    }

    scheduleAmbientBed(offCtx, masterGain, totalDur, voiceConfig.bedPreset, voiceConfig.bedLevel, Boolean(masterAudioBuffer));

    const foleyBase = (masterAudioBuffer ? 0.16 : 0.34) * voiceConfig.foleyLevel;
    project.scenes.forEach((sc, i) => {
      if (i > 0) scheduleFoleyHit(offCtx, masterGain, 'camera_whoosh', Math.max(0, sc.startSec - 0.05), foleyBase);
      const hitKind = MARKER_SWIPE_VERBS.has(sc.verb)
        ? 'marker_swipe'
        : SOFT_THUD_VERBS.has(sc.verb)
          ? 'soft_thud'
          : 'mechanical_tick';
      scheduleFoleyHit(offCtx, masterGain, hitKind, sc.triggerTimeSec, foleyBase * 1.15);
    });

    const rendered = await offCtx.startRendering();
    setLevel(rendered, Boolean(masterAudioBuffer));
    cachedMasterMix = rendered;
    cachedMixKey = key;
    return rendered;
  }

  function buildWaveformPeaks(project, buckets) {
    const n = Math.max(40, buckets || 260);
    const out = new Float32Array(n);
    const totalDur = Math.max(0.1, project.totalDurationSec || 1);

    if (masterAudioBuffer) {
      const ch = masterAudioBuffer.getChannelData(0);
      const step = ch.length / n;
      for (let i = 0; i < n; i++) {
        const s0 = Math.floor(i * step);
        const s1 = Math.min(ch.length, Math.floor((i + 1) * step));
        let peak = 0;
        const stride = Math.max(1, Math.floor((s1 - s0) / 64));
        for (let j = s0; j < s1; j += stride) {
          const v = Math.abs(ch[j]);
          if (v > peak) peak = v;
        }
        out[i] = peak;
      }
      return out;
    }

    const rng = SP.mulberry32(9901);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * totalDur;
      const sc = project.scenes.find((s) => t >= s.startSec && t < s.startSec + s.durationSec);
      if (!sc || !sc.words || !sc.words.length) { out[i] = 0.04; continue; }
      const word = sc.words.find((w) => t >= w.start && t <= w.end);
      if (word) {
        const u = (t - word.start) / Math.max(0.05, word.end - word.start);
        out[i] = SP.clamp(0.16 + Math.sin(u * Math.PI) * (0.42 + rng() * 0.34), 0.08, 0.92);
      } else {
        out[i] = 0.05 + rng() * 0.04;
      }
    }
    return out;
  }

  // Some graphics cards run Kokoro wrong and return noise. The giveaway is samples far outside ±1, or no numbers at all.
  function isBrokenVoice(samples) {
    let peak = 0;
    for (const v of samples) {
      const a = Math.abs(v);
      if (!(a <= 1.5)) return true;
      if (a > peak) peak = a;
    }
    return peak < 0.01;
  }

  function trimSilenceSamples(samples, sr) {
    const thresh = 0.011;
    let start = 0;
    let end = samples.length - 1;
    while (start < end && Math.abs(samples[start]) < thresh) start++;
    while (end > start && Math.abs(samples[end]) < thresh) end--;
    const pad = Math.floor(sr * 0.025);
    start = Math.max(0, start - pad);
    end = Math.min(samples.length, end + pad);
    return samples.slice(start, end);
  }

  // Re-stitch cached per-scene clips in <25ms whenever breathGapSec changes
  function restitchSceneClips(project) {
    const indices = Object.keys(sceneClipMap).map(Number);
    if (!indices.length) return;
    const sr = sceneClipMap[indices[0]].sr || 24000;
    const gapSec = voiceConfig.breathGapSec;
    const gapSamples = new Float32Array(Math.floor(gapSec * sr));
    const chunks = [];
    let cursor = 0;

    for (let i = 0; i < project.scenes.length; i++) {
      const sc = project.scenes[i];
      const clip = sceneClipMap[i];
      let speechSamples;
      if (clip && clip.samples && clip.samples.length > 0) {
        speechSamples = clip.samples;
      } else {
        const words = String(sc.say || '').trim().split(/\s+/).filter(Boolean);
        const estDur = Math.max(2.0, words.length / (2.95 * voiceConfig.speed) + 0.15);
        speechSamples = new Float32Array(Math.floor(estDur * sr));
      }
      const speechDur = speechSamples.length / sr;
      sc.startSec = Number(cursor.toFixed(3));
      sc.durationSec = Number((speechDur + gapSec).toFixed(3));
      const words = String(sc.say || '').trim().split(/\s+/).filter(Boolean);
      const aligned = assignWordsInsideWindow(words, cursor, Math.max(0.3, speechDur), sc.triggerWord);
      sc.words = aligned.words;
      sc.triggerTimeSec = Number(aligned.triggerTimeSec.toFixed(3));

      chunks.push(speechSamples, gapSamples);
      cursor += speechDur + gapSec;
    }

    const totalLen = chunks.reduce((s, a) => s + a.length, 0);
    const merged = new Float32Array(Math.max(1, totalLen));
    let offset = 0;
    for (const c of chunks) { merged.set(c, offset); offset += c.length; }

    const tempCtx = new OfflineAudioContext(1, merged.length, sr);
    const buf = tempCtx.createBuffer(1, merged.length, sr);
    buf.getChannelData(0).set(merged);
    masterAudioBuffer = buf;
    project.totalDurationSec = Number((merged.length / sr).toFixed(3));
    invalidateMixCache();
  }

  const KOKORO_JS = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js';
  const KOKORO_MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
  const PROCESSOR_KEY = 'sceneprint-voice-on-processor';

  function prefersProcessor() {
    try { return localStorage.getItem(PROCESSOR_KEY) === '1'; } catch (_) { return false; }
  }

  function useProcessorVoice(remember) {
    if (remember) {
      try { localStorage.setItem(PROCESSOR_KEY, '1'); } catch (_) { /* private window: it lasts until the page closes */ }
    }
    kokoroDevice = 'wasm';
    kokoroInstance = null;
  }

  function downloadMeter(emit) {
    const files = {};
    return (info) => {
      if (!info || !(info.total > 10000)) return;
      files[info.file || 'model'] = { loaded: info.loaded || 0, total: info.total };
      let loaded = 0, total = 0;
      Object.values(files).forEach((f) => { loaded += f.loaded; total += f.total; });
      const pct = Math.min(99, Math.max(4, Math.round((loaded / total) * 100)));
      const loadedMB = (loaded / 1048576).toFixed(1), totalMB = (total / 1048576).toFixed(1);
      emit({ phase: 'download', pct, loadedMB, totalMB, label: `Downloading the voice: ${pct}% · ${loadedMB} / ${totalMB} MB` });
    };
  }

  // Runs in a background helper, so the page keeps working while the processor speaks.
  const VOICE_WORKER = `
    import { KokoroTTS } from '${KOKORO_JS}';
    let tts;
    onmessage = async ({ data }) => {
      try {
        if (data.load) {
          tts = await KokoroTTS.from_pretrained('${KOKORO_MODEL}', { dtype: 'q8', device: 'wasm', progress_callback: (info) => postMessage({ info: { file: info.file, loaded: info.loaded, total: info.total } }) });
          postMessage({ ready: true });
        } else {
          const out = await tts.generate(data.text, data.options);
          postMessage({ audio: out.audio, sampling_rate: out.sampling_rate }, [out.audio.buffer]);
        }
      } catch (err) { postMessage({ error: String((err && err.message) || err) }); }
    };`;

  async function startVoiceWorker(meter) {
    const url = URL.createObjectURL(new Blob([VOICE_WORKER], { type: 'text/javascript' }));
    const worker = new Worker(url, { type: 'module' });
    const ask = (message) => new Promise((resolve, reject) => {
      worker.onerror = (e) => reject(new Error(e.message || 'The voice helper could not start'));
      worker.onmessage = ({ data }) => {
        if (data.info) meter(data.info);
        else if (data.error) reject(new Error(data.error));
        else resolve(data);
      };
      worker.postMessage(message);
    });
    try {
      await ask({ load: true });
    } catch (err) {
      worker.terminate();
      throw err;
    } finally {
      URL.revokeObjectURL(url);
    }
    return { generate: (text, options) => ask({ text, options }) };
  }

  async function loadKokoro(emit, clipCount) {
    const meter = downloadMeter(emit);
    const onProcessor = kokoroDevice === 'wasm' || prefersProcessor();
    const adapter = !onProcessor && navigator.gpu && (await navigator.gpu.requestAdapter().catch(() => null));
    kokoroDevice = adapter ? 'webgpu' : 'wasm';
    if (adapter) {
      if (!kokoroInstance) {
        const mod = await import(KOKORO_JS);
        kokoroInstance = [await mod.KokoroTTS.from_pretrained(KOKORO_MODEL, { dtype: 'fp32', device: 'webgpu', progress_callback: meter })];
      }
      return kokoroInstance;
    }
    // The first helper downloads the voice. The others find it saved in the browser.
    if (!kokoroInstance) kokoroInstance = [await startVoiceWorker(meter)];
    const wanted = Math.min(3, clipCount, Math.max(1, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
    while (kokoroInstance.length < wanted) kokoroInstance.push(await startVoiceWorker(() => {}));
    return kokoroInstance;
  }

  // Turns lines into clips, on the graphics card when it works and on the processor when it doesn't.
  async function speakLines(lines, emit) {
    emit({ phase: 'download', pct: 3, label: 'Loading the voice…' });
    let speakers;
    try {
      speakers = await loadKokoro(emit, lines.length);
    } catch (_) {
      if (kokoroDevice === 'webgpu') {
        useProcessorVoice(false);
        return speakLines(lines, emit);
      }
      throw new Error('Could not download the voice (offline or blocked). Use Record Mic or Import File offline.');
    }
    const clips = [];
    let next = 0, done = 0, broken = false;
    const say = () => emit({ phase: 'synth', pct: Math.round((done / lines.length) * 90), label: `Speaking line ${Math.min(done + 1, lines.length)} of ${lines.length}…` });
    say();
    await Promise.all(speakers.map(async (speaker) => {
      while (next < lines.length && !broken) {
        const i = next++;
        const out = await speaker.generate(humanizeForSpeech(lines[i]), { voice: voiceConfig.voiceId, speed: voiceConfig.speed });
        if (isBrokenVoice(out.audio)) { broken = true; return; }
        const sr = out.sampling_rate || 24000;
        clips[i] = { samples: trimSilenceSamples(out.audio, sr), sr };
        done++;
        say();
      }
    }));
    if (!broken) return clips;
    if (kokoroDevice === 'wasm') throw new Error('This browser could not make a clean voice. Use Record Mic or Import File.');
    emit({ phase: 'download', pct: 3, label: 'Your graphics card garbles this voice. Using the processor…' });
    useProcessorVoice(true);
    return speakLines(lines, emit);
  }

  async function auditionKokoroVoice(sampleText, onProgress) {
    const emit = (p) => { if (onProgress) onProgress(p); };
    const [{ samples: trimmed, sr }] = await speakLines([sampleText || 'Compact blueprints render locked thirty frames per second right inside your browser.'], emit);
    const offCtx = new OfflineAudioContext(2, Math.max(1, trimmed.length), sr);
    const rawBuf = offCtx.createBuffer(1, trimmed.length, sr);
    rawBuf.getChannelData(0).set(trimmed);
    const src = offCtx.createBufferSource();
    src.buffer = rawBuf;
    connectVoiceMasteringChain(offCtx, src, offCtx.destination, voiceConfig.tonePreset);
    src.start(0);
    const mastered = await offCtx.startRendering();

    liveCtx = liveCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (liveCtx.state === 'suspended') await liveCtx.resume();
    stopLiveAudioPlayback();
    const playNode = liveCtx.createBufferSource();
    playNode.buffer = mastered;
    playNode.connect(liveCtx.destination);
    playNode.start(0);
    audioSourceNode = playNode;
    emit({ phase: 'ready', pct: 100, label: `Playing ${voiceConfig.voiceId} (${voiceConfig.tonePreset}) sample` });
    return { durationSec: mastered.duration };
  }

  async function synthesizeKokoroVoice(project, voiceId, onProgress) {
    if (voiceId) voiceConfig.voiceId = voiceId;
    const emit = (p) => {
      if (!onProgress) return;
      onProgress(typeof p === 'string' ? { phase: 'synth', pct: 50, label: p } : p);
    };

    sceneClipMap = Object.assign({}, await speakLines(project.scenes.map((sc) => sc.say), emit));

    audioMode = 'kokoro';
    customFileName = null;
    restitchSceneClips(project);
    await renderMasterMix(project, true);
    emit({ phase: 'ready', pct: 100, label: `HD voice ready · ${project.totalDurationSec.toFixed(1)}s` });
    return { durationSec: project.totalDurationSec, device: kokoroDevice };
  }

  // ---- BUILT-IN BROWSER MIC RECORDER (PER-SCENE OR FULL TAKE) ----
  async function startMicRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone recording requires a browser with mic permissions (HTTPS, localhost, or Chrome file://).');
    }
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    micChunks = [];
    micRecorder = new MediaRecorder(micStream);
    micRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) micChunks.push(e.data); };
    micRecorder.start();

    try {
      micMeterCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = micMeterCtx.createMediaStreamSource(micStream);
      micAnalyser = micMeterCtx.createAnalyser();
      micAnalyser.fftSize = 256;
      src.connect(micAnalyser);
    } catch (_) {}
    return true;
  }

  function getMicLevel() {
    if (!micAnalyser) return 0;
    const data = new Uint8Array(micAnalyser.frequencyBinCount);
    micAnalyser.getByteTimeDomainData(data);
    let maxDev = 0;
    for (let i = 0; i < data.length; i++) maxDev = Math.max(maxDev, Math.abs(data[i] - 128) / 128);
    return SP.clamp(maxDev * 2.4, 0, 1);
  }

  async function finalizeMicRecordingBlob() {
    if (!micRecorder) throw new Error('No active recording.');
    const blob = await new Promise((resolve) => {
      micRecorder.onstop = () => resolve(new Blob(micChunks, { type: micRecorder.mimeType || 'audio/webm' }));
      micRecorder.stop();
    });
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (micMeterCtx) { await micMeterCtx.close().catch(() => {}); micMeterCtx = null; micAnalyser = null; }
    micRecorder = null;
    const arr = await blob.arrayBuffer();
    const decCtx = new (window.AudioContext || window.webkitAudioContext)();
    const decoded = await decCtx.decodeAudioData(arr);
    await decCtx.close().catch(() => {});
    return decoded;
  }

  async function stopMicRecordingForScene(project, sceneIdx) {
    const decoded = await finalizeMicRecordingBlob();
    const trimmed = trimSilenceSamples(decoded.getChannelData(0), decoded.sampleRate);
    if (audioMode !== 'mic') sceneClipMap = {};
    sceneClipMap[sceneIdx] = { samples: trimmed, sr: decoded.sampleRate };
    audioMode = 'mic';
    customFileName = null;
    restitchSceneClips(project);
    await renderMasterMix(project, true);
    return { sceneIdx, durationSec: trimmed.length / decoded.sampleRate, recordedCount: Object.keys(sceneClipMap).length };
  }

  async function stopMicRecordingFull(project) {
    const decoded = await finalizeMicRecordingBlob();
    return applyDecodedFullAudioBuffer(decoded, 'Mic Recording', project, 'mic');
  }

  function applyDecodedFullAudioBuffer(decoded, labelName, project, modeName) {
    masterAudioBuffer = decoded;
    sceneClipMap = {};
    audioMode = modeName || 'custom';
    customFileName = labelName || 'Imported audio';

    const totalDur = decoded.duration;
    const weights = project.scenes.map((sc) => Math.max(3, String(sc.say || '').trim().split(/\s+/).length));
    const sumW = weights.reduce((a, b) => a + b, 0);
    let cursor = 0;
    project.scenes.forEach((sc, idx) => {
      const dur = (weights[idx] / sumW) * totalDur;
      sc.startSec = Number(cursor.toFixed(3));
      sc.durationSec = Number(dur.toFixed(3));
      const words = String(sc.say || '').trim().split(/\s+/).filter(Boolean);
      const aligned = assignWordsInsideWindow(words, cursor, Math.max(0.4, dur - 0.08), sc.triggerWord);
      sc.words = aligned.words;
      sc.triggerTimeSec = Number(aligned.triggerTimeSec.toFixed(3));
      cursor += dur;
    });
    project.totalDurationSec = Number(totalDur.toFixed(3));
    invalidateMixCache();
    return { durationSec: totalDur, fileName: customFileName };
  }

  async function loadCustomVoiceFile(file, project) {
    const arr = await file.arrayBuffer();
    const decCtx = new (window.AudioContext || window.webkitAudioContext)();
    const decoded = await decCtx.decodeAudioData(arr);
    await decCtx.close().catch(() => {});
    const res = applyDecodedFullAudioBuffer(decoded, file.name, project, 'custom');
    await renderMasterMix(project, true);
    return res;
  }

  async function loadSyntheticTestVoice(project, durationSec) {
    const sr = 24000;
    const sec = Math.max(2, durationSec || 6);
    const offCtx = new OfflineAudioContext(1, Math.floor(sr * sec), sr);
    const buf = offCtx.createBuffer(1, Math.floor(sr * sec), sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const t = i / sr;
      ch[i] = Math.sin(2 * Math.PI * 195 * t) * 0.22 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 3.5 * t));
    }
    const res = applyDecodedFullAudioBuffer(buf, 'synthetic-test.wav', project, 'custom');
    await renderMasterMix(project, true);
    return res;
  }

  function clearVoiceTrack(project) {
    masterAudioBuffer = null;
    sceneClipMap = {};
    customFileName = null;
    audioMode = 'draft';
    stopLiveSpeech();
    recomputeEstimatedTimeline(project);
  }

  async function startLiveAudioPlayback(project, offsetSec) {
    stopLiveAudioPlayback();
    speakSceneLive(project, offsetSec || 0);
    try {
      liveCtx = liveCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (liveCtx.state === 'suspended') await liveCtx.resume();
      const mix = await renderMasterMix(project, false);
      const src = liveCtx.createBufferSource();
      src.buffer = mix;
      src.connect(liveCtx.destination);
      const startAt = SP.clamp(offsetSec || 0, 0, Math.max(0, mix.duration - 0.05));
      src.start(0, startAt);
      audioSourceNode = src;
    } catch (_) {}
  }

  function stopLiveAudioPlayback() {
    stopLiveSpeech();
    if (audioSourceNode) {
      try { audioSourceNode.stop(); audioSourceNode.disconnect(); } catch (_) {}
      audioSourceNode = null;
    }
  }

  function getAudioState() {
    return {
      mode: audioMode,
      hasVoiceBuffer: Boolean(masterAudioBuffer),
      kokoroDevice,
      customFileName,
      recordedScenes: Object.keys(sceneClipMap).map(Number),
      liveTtsEnabled: voiceConfig.draftOsTts,
      config: getVoiceConfig(),
    };
  }

  SP.VOICE_PRESETS = VOICE_PRESETS;
  SP.TONE_PRESETS = TONE_PRESETS;
  SP.BED_PRESETS = BED_PRESETS;
  SP.humanizeForSpeech = humanizeForSpeech;
  SP.getVoiceConfig = getVoiceConfig;
  SP.setVoiceConfig = setVoiceConfig;
  SP.recomputeEstimatedTimeline = recomputeEstimatedTimeline;
  SP.renderMasterMix = renderMasterMix;
  SP.buildWaveformPeaks = buildWaveformPeaks;
  SP.auditionKokoroVoice = auditionKokoroVoice;
  SP.synthesizeKokoroVoice = synthesizeKokoroVoice;
  SP.useProcessorVoice = useProcessorVoice;
  SP.startMicRecording = startMicRecording;
  SP.getMicLevel = getMicLevel;
  SP.stopMicRecordingForScene = stopMicRecordingForScene;
  SP.stopMicRecordingFull = stopMicRecordingFull;
  SP.loadCustomVoiceFile = loadCustomVoiceFile;
  SP.loadSyntheticTestVoice = loadSyntheticTestVoice;
  SP.clearVoiceTrack = clearVoiceTrack;
  SP.startLiveAudioPlayback = startLiveAudioPlayback;
  SP.stopLiveAudioPlayback = stopLiveAudioPlayback;
  SP.setLiveTtsEnabled = (v) => setVoiceConfig({ draftOsTts: Boolean(v) });
  SP.isLiveTtsEnabled = () => voiceConfig.draftOsTts;
  SP.notifyLiveSceneChange = notifyLiveSceneChange;
  SP.getAudioState = getAudioState;
})(window);
