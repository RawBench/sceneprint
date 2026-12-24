/* ScenePrint — Drop-One-Image Style DNA Engine
 * Extracts harmonious, WCAG-compliant palettes locally in < 25ms via k-means (fixed seed).
 * Automatically shifts oversaturated blue-violet accents toward warm high-contrast tones.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  function rgbToHex(r, g, b) {
    const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h * 360, s, l };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      const hue = (t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      r = hue(h + 1 / 3);
      g = hue(h);
      b = hue(h - 1 / 3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }

  function mixHex(a, b, t) {
    const ca = SP.hexToRgb(a);
    const cb = SP.hexToRgb(b);
    return rgbToHex(
      ca.r + (cb.r - ca.r) * t,
      ca.g + (cb.g - ca.g) * t,
      ca.b + (cb.b - ca.b) * t
    );
  }

  function isOversaturatedViolet(hex) {
    const { r, g, b } = SP.hexToRgb(hex);
    const { h, s } = rgbToHsl(r, g, b);
    return s > 0.35 && h >= 235 && h <= 300;
  }

  function ensureContrast(fgHex, bgHex, minRatio) {
    let fg = fgHex;
    if (SP.contrastRatio(fg, bgHex) >= minRatio) return fg;
    const bgLum = SP.relativeLuminance(bgHex);
    const target = bgLum > 0.42 ? '#111216' : '#f4f6fa';
    for (let t = 0.15; t <= 1.0; t += 0.12) {
      const candidate = mixHex(fgHex, target, t);
      if (SP.contrastRatio(candidate, bgHex) >= minRatio) return candidate;
    }
    return target;
  }

  function kMeansRgb(samples, k, iterations) {
    // Deterministic spread initialization sorted by luminance
    const sorted = samples.slice().sort((a, b) => (a.r * 0.3 + a.g * 0.59 + a.b * 0.11) - (b.r * 0.3 + b.g * 0.59 + b.b * 0.11));
    const centers = [];
    for (let i = 0; i < k; i++) {
      const p = sorted[Math.floor(((i + 0.5) / k) * (sorted.length - 1))];
      centers.push({ r: p.r, g: p.g, b: p.b });
    }
    const counts = new Array(k).fill(0);
    for (let it = 0; it < iterations; it++) {
      const sums = centers.map(() => ({ r: 0, g: 0, b: 0, n: 0 }));
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        let best = 0;
        let bestD = Infinity;
        for (let c = 0; c < k; c++) {
          const dr = s.r - centers[c].r;
          const dg = s.g - centers[c].g;
          const db = s.b - centers[c].b;
          const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
          if (d < bestD) { bestD = d; best = c; }
        }
        sums[best].r += s.r;
        sums[best].g += s.g;
        sums[best].b += s.b;
        sums[best].n++;
      }
      for (let c = 0; c < k; c++) {
        if (sums[c].n > 0) {
          centers[c].r = sums[c].r / sums[c].n;
          centers[c].g = sums[c].g / sums[c].n;
          centers[c].b = sums[c].b / sums[c].n;
        }
        counts[c] = sums[c].n;
      }
    }
    return centers.map((c, idx) => {
      const hex = rgbToHex(c.r, c.g, c.b);
      const hsl = rgbToHsl(c.r, c.g, c.b);
      return {
        hex,
        r: Math.round(c.r),
        g: Math.round(c.g),
        b: Math.round(c.b),
        lum: SP.relativeLuminance(hex),
        sat: hsl.s,
        hue: hsl.h,
        count: counts[idx],
      };
    });
  }

  function extractStyleDNAFromImage(imageEl, options) {
    const t0 = performance.now();
    const allowNeonPurple = Boolean(options && options.allowNeonPurple);
    const size = 80;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imageEl, 0, 0, size, size);
    const pixels = ctx.getImageData(0, 0, size, size).data;

    const samples = [];
    for (let i = 0; i < pixels.length; i += 4) {
      const a = pixels[i + 3];
      if (a < 180) continue;
      samples.push({ r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] });
    }
    if (samples.length < 24) {
      return { ok: false, error: 'Image has too few opaque pixels.' };
    }

    const clusters = kMeansRgb(samples, 6, 12);
    const byLum = clusters.slice().sort((a, b) => a.lum - b.lum);
    const darkest = byLum[0];
    const lightest = byLum[byLum.length - 1];

    // Weighted average luminance to infer dark vs light image
    const avgLum = clusters.reduce((acc, c) => acc + c.lum * c.count, 0) / samples.length;
    const isWarm = clusters.some((c) => c.hue >= 18 && c.hue <= 56 && c.sat > 0.12 && c.count > samples.length * 0.1);

    // Choose accent: highest vibrancy cluster not too close to pure black/white
    const accentCandidates = clusters
      .slice()
      .filter((c) => c.lum > 0.06 && c.lum < 0.88)
      .sort((a, b) => (b.sat * (1 - Math.abs(b.lum - 0.5))) - (a.sat * (1 - Math.abs(a.lum - 0.5))));
    let accent = (accentCandidates[0] || { hex: '#ff5a1f' }).hex;
    let guardTriggered = false;
    if (!allowNeonPurple && isOversaturatedViolet(accent)) {
      // Shift oversaturated violet/indigo toward warm vermilion for dark-studio legibility
      const shifted = hslToRgb(22, 0.82, 0.56);
      accent = rgbToHex(shifted.r, shifted.g, shifted.b);
      guardTriggered = true;
    }
    // Ensure accent has punch
    const aRgb = SP.hexToRgb(accent);
    const aHsl = rgbToHsl(aRgb.r, aRgb.g, aRgb.b);
    if (aHsl.s < 0.42) {
      const boosted = hslToRgb(aHsl.h || 20, 0.72, 0.52);
      accent = rgbToHex(boosted.r, boosted.g, boosted.b);
    }

    let bg, surface, ink, muted, stageInk, stageMuted, medium, fontPair, fpsFeel;
    if (avgLum > 0.48 && isWarm) {
      // Paper/editorial vibe -> dark warm desk framing crisp light paper surface
      bg = mixHex(darkest.hex, '#151210', 0.65);
      surface = mixHex(lightest.hex, '#f6f1e7', 0.45);
      ink = ensureContrast(darkest.hex, surface, 7.0);
      muted = ensureContrast(mixHex(ink, surface, 0.42), surface, 4.5);
      stageInk = ensureContrast('#f5f1ea', bg, 7.0);
      stageMuted = ensureContrast('#b1a89a', bg, 4.2);
      medium = 'desk';
      fontPair = 'editorial_serif';
      fpsFeel = 'smooth30';
    } else if (avgLum > 0.52) {
      // Crisp bright UI/brand -> light keynote card over clean deep tinted slate
      bg = mixHex(darkest.hex, '#0b0e14', 0.68);
      surface = mixHex(lightest.hex, '#f8fafc', 0.55);
      ink = ensureContrast(darkest.hex, surface, 7.0);
      muted = ensureContrast(mixHex(ink, surface, 0.44), surface, 4.5);
      stageInk = ensureContrast('#f2f5fa', bg, 7.0);
      stageMuted = ensureContrast('#9aa4b5', bg, 4.2);
      medium = 'kinetic';
      fontPair = 'grotesk_precision';
      fpsFeel = 'smooth30';
    } else {
      // Dark / moody reference -> deep studio canvas matching image hue
      bg = mixHex(darkest.hex, '#080a0d', 0.58);
      surface = mixHex(bg, '#1d2430', 0.42);
      ink = ensureContrast(lightest.hex, surface, 7.0);
      muted = ensureContrast(mixHex(ink, surface, 0.42), surface, 4.5);
      stageInk = ensureContrast(ink, bg, 7.0);
      stageMuted = ensureContrast(muted, bg, 4.0);
      const isGreenish = clusters.some((c) => c.hue >= 115 && c.hue <= 175 && c.sat > 0.25 && c.count > samples.length * 0.08);
      medium = isGreenish ? 'briefing' : (isWarm ? 'whiteboard' : 'kinetic');
      fontPair = medium === 'briefing' ? 'mono_cad' : (medium === 'whiteboard' ? 'hand_marker' : 'grotesk_precision');
      fpsFeel = medium === 'whiteboard' ? 'stepped12' : 'smooth30';
    }

    accent = ensureContrast(accent, surface, 3.2);
    const ratio = SP.contrastRatio(surface, ink);
    const style = SP.normalizeStyle({
      medium,
      bg,
      surface,
      ink,
      muted,
      accent,
      stageInk,
      stageMuted,
      fontPair,
      fpsFeel,
      camera: medium === 'briefing' ? 'snappy' : 'spring',
      grain: medium === 'desk' ? 0.44 : (medium === 'whiteboard' ? 0.48 : 0.16),
    });

    return {
      ok: true,
      style,
      contrastRatio: ratio,
      guardTriggered,
      elapsedMs: Number((performance.now() - t0).toFixed(1)),
      swatches: clusters.slice(0, 5).map((c) => c.hex),
    };
  }

  function exportStyleCartridge(style, name) {
    return JSON.stringify(
      {
        schema: 'sceneprint-style/v1',
        name: name || 'Custom Style Cartridge',
        medium: style.medium,
        bg: style.bg,
        surface: style.surface,
        ink: style.ink,
        muted: style.muted,
        accent: style.accent,
        stageInk: style.stageInk,
        stageMuted: style.stageMuted,
        fontPair: style.fontPair,
        camera: style.camera,
        fpsFeel: style.fpsFeel,
        grain: style.grain,
        bgMode: style.bgMode,
        transition: style.transition,
        textMotion: style.textMotion,
        finish: style.finish,
      },
      null,
      2
    );
  }

  function parseStyleCartridge(text) {
    try {
      const obj = JSON.parse(text);
      return { ok: true, style: SP.normalizeStyle(obj), name: obj.name || 'Imported style' };
    } catch (err) {
      return { ok: false, error: 'Invalid .style.json file: ' + err.message };
    }
  }

  SP.extractStyleDNAFromImage = extractStyleDNAFromImage;
  SP.exportStyleCartridge = exportStyleCartridge;
  SP.parseStyleCartridge = parseStyleCartridge;
  SP.ensureContrast = ensureContrast;
  SP.mixHex = mixHex;
  SP.isOversaturatedViolet = isOversaturatedViolet;
})(window);
