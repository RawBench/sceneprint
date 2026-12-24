/* ScenePrint v3 — Deterministic PRNG, 8 Living Background Worlds, 6 Text Choreographies & 5 Lens Finishes
 * Zero Math.random() calls: frame N is 100% reproducible for WebCodecs MP4 export.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Easing helpers
  const easeOutCubic = (x) => 1 - Math.pow(1 - SP.clamp(x, 0, 1), 3);
  const easeOutQuint = (x) => 1 - Math.pow(1 - SP.clamp(x, 0, 1), 5);
  const easeInOutCubic = (x) => {
    const t = SP.clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  function easeOutSpring(x) {
    const t = SP.clamp(x, 0, 1);
    if (t === 0 || t === 1) return t;
    return 1 - Math.exp(-7.5 * t) * Math.cos(10.5 * t);
  }
  function easeOutBack(x) {
    const t = SP.clamp(x, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeForCamera(x, mode) {
    if (mode === 'snappy') return easeOutQuint(x);
    if (mode === 'drift') return easeInOutCubic(x);
    return easeOutSpring(x);
  }

  // Cached offscreen grain tiles (generated once per medium polarity -> blazing fast)
  const grainCache = {};
  function getGrainPattern(ctx, kind) {
    if (!grainCache[kind]) {
      const tile = document.createElement('canvas');
      tile.width = 160;
      tile.height = 160;
      const g = tile.getContext('2d');
      const rng = mulberry32(kind === 'paper' ? 4109 : kind === 'chalk' ? 8821 : 1337);
      const img = g.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = rng();
        if (kind === 'paper') {
          const lum = v > 0.5 ? 245 : 22;
          img.data[i] = lum;
          img.data[i + 1] = lum - 6;
          img.data[i + 2] = lum - 16;
          img.data[i + 3] = Math.round((Math.abs(v - 0.5) * 2) * 26);
        } else if (kind === 'chalk') {
          const lum = 225 + Math.round(v * 30);
          img.data[i] = lum;
          img.data[i + 1] = lum;
          img.data[i + 2] = lum - 8;
          img.data[i + 3] = v > 0.72 ? Math.round((v - 0.72) * 68) : 0;
        } else {
          const lum = v > 0.5 ? 255 : 0;
          img.data[i] = lum;
          img.data[i + 1] = lum;
          img.data[i + 2] = lum;
          img.data[i + 3] = Math.round(v * 18);
        }
      }
      g.putImageData(img, 0, 0);
      grainCache[kind] = tile;
    }
    return ctx.createPattern(grainCache[kind], 'repeat');
  }

  function pathRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function pathTornRect(ctx, x, y, w, h, seed, amp) {
    const rng = mulberry32(seed);
    const step = 22;
    const jitter = amp || 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let px = x + step; px < x + w; px += step) ctx.lineTo(px, y + (rng() - 0.5) * jitter);
    ctx.lineTo(x + w, y);
    for (let py = y + step; py < y + h; py += step) ctx.lineTo(x + w + (rng() - 0.5) * jitter, py);
    ctx.lineTo(x + w, y + h);
    for (let px = x + w - step; px > x; px -= step) ctx.lineTo(px, y + h + (rng() - 0.5) * jitter);
    ctx.lineTo(x, y + h);
    for (let py = y + h - step; py > y; py -= step) ctx.lineTo(x + (rng() - 0.5) * jitter, py);
    ctx.closePath();
  }

  function drawRoughLine(ctx, x1, y1, x2, y2, color, lineWidth, seed, boil) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(4, Math.min(28, Math.round(dist / 24)));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      const rng = mulberry32((seed || 7) + pass * 101 + (boil || 0) * 19);
      ctx.lineWidth = pass === 0 ? lineWidth : lineWidth * 0.65;
      ctx.globalAlpha *= pass === 0 ? 1 : 0.45;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const j = i === 0 || i === steps ? 1.2 : 2.8;
        const px = x1 + (x2 - x1) * u + (rng() - 0.5) * j;
        const py = y1 + (y2 - y1) * u + (rng() - 0.5) * j;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRoughRect(ctx, x, y, w, h, color, lineWidth, seed, boil) {
    drawRoughLine(ctx, x, y, x + w, y, color, lineWidth, seed + 1, boil);
    drawRoughLine(ctx, x + w, y, x + w, y + h, color, lineWidth, seed + 2, boil);
    drawRoughLine(ctx, x + w, y + h, x, y + h, color, lineWidth, seed + 3, boil);
    drawRoughLine(ctx, x, y + h, x, y, color, lineWidth, seed + 4, boil);
  }

  function drawRoughCircle(ctx, cx, cy, rx, ry, color, lineWidth, progress, seed, boil) {
    const p = SP.clamp(progress, 0, 1);
    if (p <= 0.01) return;
    const rng = mulberry32((seed || 33) + (boil || 0) * 29);
    const totalSegs = 40;
    const drawSegs = Math.max(2, Math.floor(totalSegs * p));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= drawSegs; i++) {
      const ang = -Math.PI * 0.65 + (i / totalSegs) * Math.PI * 2.12;
      const wob = 1 + (rng() - 0.5) * 0.065;
      const px = cx + Math.cos(ang) * rx * wob;
      const py = cy + Math.sin(ang) * ry * wob;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function fitText(ctx, text, maxWidth, maxSize, minSize, family, weight, style) {
    let size = maxSize;
    const str = String(text || '');
    const st = style ? `${style} ` : '';
    while (size > minSize) {
      ctx.font = `${st}${weight || 700} ${Math.round(size)}px ${family}`;
      if (ctx.measureText(str).width <= maxWidth) break;
      size -= 2;
    }
    ctx.font = `${st}${weight || 700} ${Math.round(size)}px ${family}`;
    return Math.round(size);
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) cur = test;
      else {
        lines.push(cur);
        cur = words[i];
        if (maxLines && lines.length >= maxLines - 1) {
          const rest = words.slice(i);
          let last = rest.join(' ');
          while (rest.length > 1 && ctx.measureText(last).width > maxWidth) { rest.pop(); last = rest.join(' ').replace(/[,;:]$/, '') + '…'; }
          lines.push(last);
          return lines;
        }
      }
    }
    lines.push(cur);
    return lines;
  }

  function drawHalftoneOverlay(ctx, x, y, w, h, dotColor, spacing) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = dotColor;
    const sp = spacing || 10;
    for (let py = y; py < y + h; py += sp) {
      for (let px = x + ((Math.round(py / sp) % 2) * sp) / 2; px < x + w; px += sp) {
        ctx.beginPath();
        ctx.arc(px, py, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---- 6 DETERMINISTIC KINETIC TEXT CHOREOGRAPHIES ----
  const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%+*';
  function drawKineticText(ctx, text, x, y, fontStr, color, mode, progress, opts) {
    const o = opts || {};
    const p = SP.clamp(progress ?? 1, 0, 1);
    const str = String(text || '');
    if (!str) return 0;

    ctx.save();
    ctx.font = fontStr;
    ctx.textBaseline = o.baseline || 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = color;
    const totalW = ctx.measureText(str).width;

    if (mode === 'typewriter_caret') {
      const count = Math.ceil(str.length * easeOutCubic(p));
      const shown = str.slice(0, count);
      ctx.fillText(shown, x, y);
      const sw = ctx.measureText(shown).width;
      if (p < 0.99 || (Math.floor((o.t || 0) * 3) % 2 === 0 && o.keepCaret)) {
        const fs = parseInt((fontStr.match(/(\d+)px/) || [0, 32])[1], 10);
        ctx.fillStyle = o.accent || color;
        ctx.fillRect(x + sw + 4, y - fs * 0.82, Math.max(4, fs * 0.14), fs * 0.96);
      }
    } else if (mode === 'scramble_decode') {
      let out = '';
      const seed = (o.seed || 17) + Math.floor(p * 14) * 7;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === ' ') { out += ' '; continue; }
        const threshold = (i / Math.max(1, str.length)) * 0.82;
        if (p >= threshold + 0.18 || p >= 0.98) out += ch;
        else {
          const gi = Math.abs((seed + i * 31) % SCRAMBLE_GLYPHS.length);
          out += SCRAMBLE_GLYPHS[gi];
        }
      }
      ctx.fillText(out, x, y);
    } else if (mode === 'word_stagger' || mode === 'elastic_pop') {
      const words = str.split(/\s+/);
      const gap = ctx.measureText(' ').width;
      let cx = x;
      words.forEach((w, i) => {
        const delay = (i / Math.max(1, words.length)) * 0.45;
        const wp = SP.clamp((p - delay) / 0.55, 0, 1);
        const ww = ctx.measureText(w).width;
        if (wp > 0.01) {
          ctx.save();
          if (mode === 'elastic_pop') {
            const sc = 0.6 + 0.4 * easeOutBack(wp);
            ctx.translate(cx + ww / 2, y);
            ctx.scale(sc, sc);
            ctx.globalAlpha = SP.clamp(wp * 2, 0, 1);
            ctx.fillText(w, -ww / 2, 0);
          } else {
            ctx.globalAlpha = SP.clamp(wp * 1.6, 0, 1);
            ctx.fillText(w, cx, y + (1 - easeOutCubic(wp)) * 22);
          }
          ctx.restore();
        }
        cx += ww + gap;
      });
    } else if (mode === 'glide_minimal') {
      const e = easeOutQuint(p);
      ctx.globalAlpha = SP.clamp(e * 1.2, 0, 1);
      ctx.fillText(str, x + (1 - e) * 28, y);
    } else {
      // spring_slam
      const e = easeOutSpring(p);
      const sc = 0.92 + 0.08 * e;
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.globalAlpha = SP.clamp(p * 2.2, 0, 1);
      ctx.fillText(str, 0, (1 - e) * 14);
    }

    ctx.restore();
    return totalW;
  }

  // ---- 8 LIVING BACKGROUND WORLDS ----
  function drawStageBackground(ctx, style, t, width, height, camOffsetX, camOffsetY) {
    const m = SP.normalizeMedium ? SP.normalizeMedium(style.medium) : style.medium;
    const bgMode = style.bgMode || (
      m === 'saas' ? 'aurora_mesh' :
      m === 'desk' ? 'archival_mat' :
      m === 'briefing' ? 'blueprint_cad' :
      m === 'whiteboard' ? 'clean_solid' :
      m === 'cinema' ? 'topo_contours' : 'dot_matrix'
    );

    ctx.save();
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, width, height);
    const accentRgb = SP.hexToRgb(style.accent);

    if (bgMode === 'studio_radial') {
      const cx = width * (0.5 + Math.sin(t * 0.25) * 0.09);
      const cy = height * (0.42 + Math.cos(t * 0.2) * 0.07);
      const g = ctx.createRadialGradient(cx, cy, width * 0.03, cx, cy, width * 0.72);
      g.addColorStop(0, `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.19)`);
      g.addColorStop(0.55, 'rgba(255,255,255,0.025)');
      g.addColorStop(1, 'rgba(0,0,0,0.48)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
    } else if (bgMode === 'aurora_mesh') {
      // Modern dark mesh using accent + clean cool-teal or warm-amber complement (balanced teal or warm-amber complement)
      const isWarm = accentRgb.r > accentRgb.b + 40;
      const comp = isWarm ? { r: 16, g: 185, b: 129 } : { r: 245, g: 158, b: 11 };
      const orbs = [
        { x: width * (0.24 + Math.sin(t * 0.28) * 0.08), y: height * (0.28 + Math.cos(t * 0.24) * 0.06), r: width * 0.44, rgb: accentRgb, a: 0.22 },
        { x: width * (0.78 + Math.cos(t * 0.22) * 0.07), y: height * (0.72 + Math.sin(t * 0.2) * 0.08), r: width * 0.42, rgb: comp, a: 0.12 },
        { x: width * (0.56 + Math.sin(t * 0.18 + 1.4) * 0.06), y: height * (0.16 + Math.cos(t * 0.26) * 0.05), r: width * 0.34, rgb: accentRgb, a: 0.12 },
      ];
      orbs.forEach((o) => {
        const g = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
        g.addColorStop(0, `rgba(${o.rgb.r}, ${o.rgb.g}, ${o.rgb.b}, ${o.a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
      });
      // Faint architectural grid overlay
      ctx.strokeStyle = 'rgba(255,255,255,0.032)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += 80) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = 0; y < height; y += 80) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
    } else if (bgMode === 'iso_grid') {
      // Moving 3D perspective receding synth floor grid + horizon sheen
      const horizonY = height * 0.44;
      const hg = ctx.createLinearGradient(0, horizonY - 120, 0, horizonY + 180);
      hg.addColorStop(0, 'rgba(0,0,0,0)');
      hg.addColorStop(0.5, `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.18)`);
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, horizonY - 120, width, 300);

      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.22)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      const vanishX = width * 0.5;
      for (let i = -14; i <= 14; i++) {
        const bx = vanishX + i * width * 0.16;
        ctx.moveTo(vanishX + i * 24, horizonY);
        ctx.lineTo(bx, height);
      }
      const speed = (t * 0.45) % 1;
      for (let j = 0; j < 14; j++) {
        const u = (j + speed) / 14;
        const y = horizonY + Math.pow(u, 2.2) * (height - horizonY);
        ctx.moveTo(0, y); ctx.lineTo(width, y);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.4)`;
      ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(width, horizonY); ctx.stroke();
    } else if (bgMode === 'topo_contours') {
      // Deterministic organic topographic contour elevation rings
      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16)`;
      ctx.lineWidth = 1.6;
      const cx = width * 0.55, cy = height * 0.5;
      for (let ring = 1; ring <= 12; ring++) {
        const baseR = ring * Math.min(width, height) * 0.068;
        ctx.beginPath();
        const segs = 72;
        for (let i = 0; i <= segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          const wob = Math.sin(ang * 3 + ring * 0.55 + t * 0.25) * 28 + Math.cos(ang * 5 - ring * 0.35) * 16;
          const px = cx + Math.cos(ang) * (baseR + wob) * 1.28;
          const py = cy + Math.sin(ang) * (baseR + wob) * 0.84;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.globalAlpha = 0.25 + (1 - ring / 13) * 0.55;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (bgMode === 'dot_matrix') {
      const cx = width * 0.5, cy = height * 0.45;
      const g = ctx.createRadialGradient(cx, cy, width * 0.05, cx, cy, width * 0.7);
      g.addColorStop(0, `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.14)`);
      g.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);

      const step = 54;
      const ox = ((-camOffsetX * 0.22) % step + step) % step;
      const oy = ((-camOffsetY * 0.22) % step + step) % step;
      for (let y = oy; y < height; y += step) {
        for (let x = ox; x < width; x += step) {
          const wave = 0.5 + 0.5 * Math.sin(x * 0.008 + y * 0.006 - t * 1.4);
          ctx.fillStyle = wave > 0.78
            ? `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.28)`
            : 'rgba(255,255,255,0.055)';
          ctx.beginPath();
          ctx.arc(x, y, wave > 0.78 ? 2.8 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (bgMode === 'archival_mat') {
      const g = ctx.createRadialGradient(width * 0.35, height * 0.25, 60, width * 0.5, height * 0.5, width * 0.88);
      g.addColorStop(0, 'rgba(255, 240, 212, 0.09)');
      g.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);

      const step = 96;
      const ox = ((-camOffsetX * 0.65) % step + step) % step;
      const oy = ((-camOffsetY * 0.65) % step + step) % step;
      ctx.strokeStyle = 'rgba(243, 237, 225, 0.068)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = ox; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = oy; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(243, 237, 225, 0.025)';
      ctx.beginPath();
      for (let x = (ox + step / 2) % step; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = (oy + step / 2) % step; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
    } else if (bgMode === 'blueprint_cad') {
      const step = 48;
      const ox = ((-camOffsetX * 0.3) % step + step) % step;
      const oy = ((-camOffsetY * 0.3) % step + step) % step;
      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.09)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = ox; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = oy; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();

      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.28)`;
      for (let x = ox; x < width; x += step * 4) {
        for (let y = oy; y < height; y += step * 4) {
          ctx.beginPath();
          ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y);
          ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7);
          ctx.stroke();
        }
      }
      const scanY = ((t * 95) % (height + 160)) - 80;
      const sg = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(0.5, `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.065)`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg; ctx.fillRect(0, scanY - 50, width, 100);
    } else {
      // clean_solid (matte chalkboard / minimalist studio)
      const g = ctx.createRadialGradient(width * 0.5, height * 0.44, 90, width * 0.5, height * 0.5, width * 0.72);
      g.addColorStop(0, 'rgba(243, 239, 227, 0.065)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0.40)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
      if (m === 'whiteboard') {
        const step = 62;
        const oy = ((-camOffsetY * 0.2) % step + step) % step;
        ctx.strokeStyle = 'rgba(243, 239, 227, 0.036)'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let y = oy; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
        ctx.stroke();
      }
    }

    // Baked grain texture overlay
    if (style.grain > 0.02) {
      const kind = m === 'desk' ? 'paper' : (m === 'whiteboard' ? 'chalk' : 'film');
      const pat = getGrainPattern(ctx, kind);
      if (pat) {
        ctx.globalAlpha = style.grain * (m === 'desk' ? 0.54 : 0.68);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }
    }

    const vig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.36, width / 2, height / 2, Math.max(width, height) * 0.8);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.40)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // ---- 5 LENS FINISHES ----
  function applyLensFinish(ctx, width, height, finish, style, t, boil) {
    if (!finish || finish === 'clean') return;
    ctx.save();
    if (finish === 'cinema_bars') {
      const barH = height > width ? 110 : 88;
      ctx.fillStyle = '#040405';
      ctx.fillRect(0, 0, width, barH);
      ctx.fillRect(0, height - barH, width, barH);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, barH + 0.5); ctx.lineTo(width, barH + 0.5);
      ctx.moveTo(0, height - barH - 0.5); ctx.lineTo(width, height - barH - 0.5);
      ctx.stroke();
    } else if (finish === 'crt_scanlines') {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let y = 0; y < height; y += 6) ctx.fillRect(0, y, width, 2);
      const vg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.34, width / 2, height / 2, Math.max(width, height) * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, width, height);
    } else if (finish === 'halftone_print') {
      drawHalftoneOverlay(ctx, 0, 0, width, 86, 'rgba(255,255,255,0.045)', 12);
      drawHalftoneOverlay(ctx, 0, height - 86, width, 86, 'rgba(0,0,0,0.12)', 12);
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, width - 40, height - 40);
    } else if (finish === 'film_grain') {
      const pat = getGrainPattern(ctx, 'film');
      if (pat) {
        const ox = ((boil || 0) * 37) % 160;
        const oy = ((boil || 0) * 53) % 160;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = pat;
        ctx.fillRect(-ox, -oy, width + ox, height + oy);
        ctx.restore();
      }
      const vg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.32, width / 2, height / 2, Math.max(width, height) * 0.74);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.48)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  function drawMediumCard(ctx, x, y, w, h, style, seed, boil, opts) {
    const m = SP.normalizeMedium ? SP.normalizeMedium(style.medium) : style.medium;
    const o = opts || {};
    const fill = o.fill || style.surface;
    const stroke = o.stroke || (m === 'desk' ? 'rgba(23,21,18,0.16)' : (m === 'briefing' ? style.accent : 'rgba(255,255,255,0.13)'));
    const accentRgb = SP.hexToRgb(style.accent);

    ctx.save();
    if (m === 'saas') {
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      pathRoundRect(ctx, x, y, w, h, o.radius ?? 20);
      ctx.fillStyle = fill;
      ctx.globalAlpha = o.soft ? 0.84 : 0.94;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.14)';
      ctx.stroke();
      // Subtle top glass edge highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(x + 20, y + 1);
      ctx.lineTo(x + w - 20, y + 1);
      ctx.stroke();
    } else if (m === 'cinema') {
      ctx.shadowColor = 'rgba(0,0,0,0.62)';
      ctx.shadowBlur = 44;
      ctx.shadowOffsetY = 20;
      pathRoundRect(ctx, x, y, w, h, o.radius ?? 6);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = o.stroke || 'rgba(244,238,228,0.18)';
      ctx.stroke();
    } else if (m === 'kinetic') {
      ctx.shadowColor = 'rgba(0,0,0,0.52)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 20;
      pathRoundRect(ctx, x, y, w, h, o.radius ?? 22);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (m === 'desk') {
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 38;
      ctx.shadowOffsetY = 18;
      pathTornRect(ctx, x, y, w, h, seed || 19, 3.8);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(23,21,18,0.22)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.save();
      pathTornRect(ctx, x, y, w, h, seed || 19, 3.8);
      ctx.clip();
      const pat = getGrainPattern(ctx, 'paper');
      if (pat) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = pat;
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
      if (!o.noTape) {
        ctx.save();
        ctx.translate(x + w * 0.5, y - 6);
        ctx.rotate(-0.025);
        ctx.fillStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.85)`;
        ctx.fillRect(-54, -12, 108, 24);
        ctx.restore();
      }
    } else if (m === 'whiteboard') {
      ctx.fillStyle = fill;
      ctx.globalAlpha = o.soft ? 0.55 : 0.88;
      pathRoundRect(ctx, x, y, w, h, 14);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawRoughRect(ctx, x, y, w, h, o.stroke || SP.mixHex(style.ink, style.muted, 0.25), 3.2, seed || 27, boil);
    } else if (m === 'briefing') {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.42)`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = style.accent;
      ctx.fillRect(x, y, w, 4);
      const bl = 16;
      ctx.strokeStyle = style.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x - 1, y + bl); ctx.lineTo(x - 1, y - 1); ctx.lineTo(x + bl, y - 1);
      ctx.moveTo(x + w - bl, y - 1); ctx.lineTo(x + w + 1, y - 1); ctx.lineTo(x + w + 1, y + bl);
      ctx.moveTo(x - 1, y + h - bl); ctx.lineTo(x - 1, y + h + 1); ctx.lineTo(x + bl, y + h + 1);
      ctx.moveTo(x + w - bl, y + h + 1); ctx.lineTo(x + w + 1, y + h + 1); ctx.lineTo(x + w + 1, y + h - bl);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHighlighterSwipe(ctx, x, y, w, h, color, progress) {
    const p = easeOutCubic(progress);
    if (p <= 0.01) return;
    ctx.save();
    const rgb = SP.hexToRgb(color);
    ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.30)`;
    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x + w * p, y);
    ctx.lineTo(x + w * p - 6, y + h);
    ctx.lineTo(x - 4, y + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPointerCursor(ctx, x, y, pressed, accent) {
    ctx.save();
    ctx.translate(x, y);
    if (pressed > 0.05) {
      ctx.beginPath();
      ctx.arc(0, 0, 12 + pressed * 28, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = Math.max(0, 1 - pressed);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.scale(1.15 - pressed * 0.14, 1.15 - pressed * 0.14);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 32);
    ctx.lineTo(8, 25);
    ctx.lineTo(15, 38);
    ctx.lineTo(20, 35);
    ctx.lineTo(13, 22);
    ctx.lineTo(24, 22);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#101217';
    ctx.stroke();
    ctx.restore();
  }

  SP.mulberry32 = mulberry32;
  SP.easeOutCubic = easeOutCubic;
  SP.easeOutQuint = easeOutQuint;
  SP.easeInOutCubic = easeInOutCubic;
  SP.easeOutSpring = easeOutSpring;
  SP.easeOutBack = easeOutBack;
  SP.easeForCamera = easeForCamera;
  SP.pathRoundRect = pathRoundRect;
  SP.pathTornRect = pathTornRect;
  SP.drawRoughLine = drawRoughLine;
  SP.drawRoughRect = drawRoughRect;
  SP.drawRoughCircle = drawRoughCircle;
  SP.fitText = fitText;
  SP.wrapLines = wrapLines;
  SP.drawHalftoneOverlay = drawHalftoneOverlay;
  SP.drawKineticText = drawKineticText;
  SP.drawStageBackground = drawStageBackground;
  SP.applyLensFinish = applyLensFinish;
  SP.drawMediumCard = drawMediumCard;
  SP.drawHighlighterSwipe = drawHighlighterSwipe;
  SP.drawPointerCursor = drawPointerCursor;
})(window);
