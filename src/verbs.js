/* ScenePrint v3 — 6 Film Grammars, 25 Shot Types, 8 Composited Scene Transitions & 5 Lens Finishes
 * NO universal PowerPoint slide frame! Zero Math.random() calls: 100% deterministic for WebCodecs MP4 export.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  const imageCache = new Map();
  let lastSpotlightBounds = null;
  let lastActorHitboxes = [];

  // Cached offscreen transition canvases (allocated once per resolution, zero per-frame garbage!)
  let transBufA = null;
  let transBufB = null;
  function ensureTransBuffers(w, h) {
    if (!transBufA || transBufA.width !== w || transBufA.height !== h) {
      transBufA = document.createElement('canvas'); transBufA.width = w; transBufA.height = h;
      transBufB = document.createElement('canvas'); transBufB.width = w; transBufB.height = h;
    }
    return [transBufA, transBufB];
  }

  function getCachedImage(dataUrl) {
    if (!dataUrl) return null;
    const hit = imageCache.get(dataUrl);
    if (hit) return hit.complete && hit.naturalWidth > 0 ? hit : null;
    const img = new Image();
    img.src = dataUrl;
    imageCache.set(dataUrl, img);
    return null;
  }

  function primeImage(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl) return resolve(null);
      const hit = imageCache.get(dataUrl);
      if (hit && hit.complete && hit.naturalWidth > 0) return resolve(hit);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
      imageCache.set(dataUrl, img);
    });
  }

  function getStageLayout(width, height) {
    const portrait = height > width;
    if (portrait) {
      return {
        portrait: true, W: width, H: height,
        padX: 68, topY: 122, headlineY: 214,
        headlineMaxW: width - 140,
        contentX: 64, contentY: 298,
        contentW: width - 128, contentH: 1080,
        captionY: height - 340, captionMaxW: width - 160,
      };
    }
    return {
      portrait: false, W: width, H: height,
      padX: 96, topY: 84, headlineY: 176,
      headlineMaxW: width - 220,
      contentX: 96, contentY: 246,
      contentW: width - 192, contentH: 690,
      captionY: height - 74, captionMaxW: width - 320,
    };
  }

  function getFonts(style) {
    return SP.FONT_PAIRS[style.fontPair] || SP.FONT_PAIRS.grotesk_precision;
  }

  function drawBadgeStamp(ctx, cx, cy, text, style, fonts, pop, rotation) {
    if (pop <= 0.02 || !text) return;
    const sc = 0.65 + 0.35 * SP.easeOutSpring(pop);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation ?? (SP.normalizeMedium(style.medium) === 'desk' ? -0.045 : 0));
    ctx.scale(sc, sc);
    ctx.globalAlpha = SP.clamp(pop * 2, 0, 1);
    const label = String(text).toUpperCase();
    ctx.font = `800 28px ${fonts.mono}`;
    const pw = ctx.measureText(label).width + 44;
    const ph = 56;
    const bg = style.accent;
    const fg = SP.relativeLuminance(bg) > 0.34 ? '#101114' : '#f8fafc';
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    const gm = SP.normalizeMedium(style.medium);
    if (gm === 'briefing' || gm === 'desk' || gm === 'cinema') {
      ctx.fillStyle = bg; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    } else {
      SP.pathRoundRect(ctx, -pw / 2, -ph / 2, pw, ph, 10);
      ctx.fillStyle = bg; ctx.fill();
    }
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }

  function drawGrammarTitle(ctx, sc, idx, total, grammar, style, fonts, L, enter, t) {
    if (sc.verb === 'kinetic_slam' || sc.verb === 'versus_split' || sc.verb === 'counter_hero' || sc.verb === 'split_slider' || (sc.verb === 'device_spotlight' && sc.imageDataUrl && sc.data.frame !== 'window')) return;
    const textMode = style.textMotion || 'spring_slam';
    const textProg = SP.clamp(enter * 1.15, 0, 1);

    ctx.save();
    if (grammar === 'desk') {
      const label = (sc.tag ? `${sc.tag} · ` : '') + sc.headline;
      const fSize = SP.fitText(ctx, label, L.headlineMaxW - 60, L.portrait ? 44 : 60, 28, fonts.display, 600, fonts.displayStyle);
      const tw = ctx.measureText(label).width;
      ctx.save();
      ctx.translate(L.padX, L.topY + 4);
      ctx.rotate(-0.012);
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#0e0d0c'; ctx.fillRect(0, 0, tw + 46, fSize + 28);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = style.accent; ctx.fillRect(0, 0, 8, fSize + 28);
      SP.drawKineticText(ctx, label, 24, fSize + 6, `${fonts.displayStyle === 'italic' ? 'italic ' : ''}600 ${fSize}px ${fonts.display}`, '#f6f1e8', textMode, textProg, { t, accent: style.accent, seed: idx + 11 });
      ctx.beginPath(); ctx.arc(tw + 32, 12, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#f0b429'; ctx.fill();
      ctx.restore();
    } else if (grammar === 'whiteboard') {
      const fSize = SP.fitText(ctx, sc.headline, L.headlineMaxW, L.portrait ? 72 : 92, 40, fonts.display, 700, fonts.displayStyle);
      SP.drawKineticText(ctx, sc.headline, L.padX, L.topY + fSize - 8, `700 ${fSize}px ${fonts.display}`, style.stageInk, textMode, textProg, { t, accent: style.accent, seed: idx + 31 });
      const uw = Math.min(ctx.measureText(sc.headline).width * 0.65, 520) * SP.easeOutCubic(enter);
      SP.drawRoughLine(ctx, L.padX, L.topY + fSize + 6, L.padX + uw, L.topY + fSize + 6, style.accent, 4.5, 77 + idx, 0);
    } else if (grammar === 'briefing') {
      ctx.font = `700 26px ${fonts.mono}`;
      ctx.fillStyle = style.accent;
      ctx.fillText(`${String(idx + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`, L.padX, L.topY + 14);
      ctx.fillStyle = style.stageMuted;
      ctx.fillText(`· ${(sc.tag || sc.verb).toUpperCase()}`, L.padX + 98, L.topY + 14);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(L.padX, L.topY + 26, L.contentW, 1.5);
      const fSize = SP.fitText(ctx, sc.headline, L.headlineMaxW, L.portrait ? 56 : 70, 32, fonts.body, 700);
      SP.drawKineticText(ctx, sc.headline, L.padX, L.topY + 26 + fSize + 8, `700 ${fSize}px ${fonts.body}`, style.stageInk, textMode, textProg, { t, accent: style.accent, seed: idx + 53 });
    } else if (grammar === 'saas') {
      if (sc.tag) {
        ctx.font = `700 24px ${fonts.mono}`;
        const tagTxt = sc.tag.toUpperCase();
        const tw = ctx.measureText(tagTxt).width + 36;
        const rgb = SP.hexToRgb(style.accent);
        SP.pathRoundRect(ctx, L.padX, L.topY - 18, tw, 42, 21);
        ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.16)`; ctx.fill();
        ctx.strokeStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.5)`; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = style.accent; ctx.fillText(tagTxt, L.padX + 18, L.topY + 11);
      }
      const fSize = SP.fitText(ctx, sc.headline, L.headlineMaxW, L.portrait ? 64 : 82, 34, fonts.display, 700);
      SP.drawKineticText(ctx, sc.headline, L.padX, L.topY + 34 + fSize - 4, `700 ${fSize}px ${fonts.display}`, style.stageInk, textMode, textProg, { t, accent: style.accent, seed: idx + 71 });
    } else if (grammar === 'cinema') {
      const capPad = style.finish === 'cinema_bars' ? 36 : 0;
      ctx.font = `600 25px ${fonts.mono}`;
      ctx.fillStyle = style.accent;
      ctx.fillText((sc.tag || 'CHAPTER').toUpperCase(), L.padX, L.topY + 14 + capPad);
      const fSize = SP.fitText(ctx, sc.headline, L.headlineMaxW, L.portrait ? 68 : 88, 36, fonts.display, 500, fonts.displayStyle);
      SP.drawKineticText(ctx, sc.headline, L.padX, L.topY + 24 + capPad + fSize, `${fonts.displayStyle === 'italic' ? 'italic ' : ''}500 ${fSize}px ${fonts.display}`, style.stageInk, textMode, textProg, { t, accent: style.accent, seed: idx + 83 });
    } else {
      const fSize = SP.fitText(ctx, sc.headline, L.headlineMaxW, L.portrait ? 66 : 84, 36, fonts.display, 700);
      SP.drawKineticText(ctx, sc.headline, L.padX, L.topY + fSize, `700 ${fSize}px ${fonts.display}`, style.stageInk, textMode, textProg, { t, accent: style.accent, seed: idx + 19 });
    }
    ctx.restore();
  }

  // ---- 1. KINETIC SLAM ----
  function drawKineticSlam(ctx, sc, idx, style, fonts, L, u, trig) {
    const d = sc.data;
    const mode = d.bgMode || 'auto';
    let bg = style.bg;
    let fg = style.stageInk;
    let hiBg = style.accent;
    let hiFg = SP.relativeLuminance(hiBg) > 0.34 ? '#101114' : '#ffffff';

    if (mode === 'accent') {
      bg = style.accent;
      fg = SP.relativeLuminance(bg) > 0.34 ? '#101114' : '#ffffff';
      hiBg = fg;
      hiFg = bg;
    } else if (mode === 'ink') {
      bg = style.ink;
      fg = SP.relativeLuminance(bg) > 0.34 ? '#101114' : '#f5f7fb';
    }

    ctx.save();
    if (mode === 'accent' || mode === 'ink' || mode === 'bg') {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, L.W, L.H);
    }
    ctx.save();
    ctx.globalAlpha = 0.08; ctx.fillStyle = fg;
    ctx.font = `800 ${L.portrait ? 480 : 540}px ${fonts.display}`; ctx.textAlign = 'right';
    ctx.fillText(String(idx + 1).padStart(2, '0'), L.W + 40, L.H * 0.86);
    ctx.restore();

    const lines = Array.isArray(d.lines) && d.lines.length ? d.lines : [sc.headline];
    const longest = lines.reduce((a, b) => (a.length >= b.length ? a : b), '');
    const fSize = SP.fitText(ctx, longest, L.W - 180, L.portrait ? 148 : 192, 64, fonts.display, 800, fonts.displayStyle);
    const lh = fSize * 1.05;
    const cy = L.H * (L.portrait ? 0.43 : 0.48) - ((lines.length - 1) * lh) / 2;
    const needle = String(d.accentWord || '').toLowerCase();

    lines.forEach((ln, i) => {
      const enter = SP.easeOutSpring(SP.clamp((u * 1.4 - i * 0.16), 0, 1));
      const y = cy + i * lh + (1 - enter) * 90;
      ctx.save();
      ctx.translate(L.W / 2, y);
      const scale = 0.86 + 0.14 * enter; ctx.scale(scale, scale);
      ctx.globalAlpha = SP.clamp(enter * 1.8, 0, 1);
      ctx.font = `${fonts.displayStyle === 'italic' ? 'italic ' : ''}800 ${fSize}px ${fonts.display}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      const lower = ln.toLowerCase();
      const idxHit = needle ? ` ${lower.replace(/[^a-z0-9%$ ]/g, ' ')} `.indexOf(` ${needle} `) : -1;
      if (idxHit !== -1 && trig > 0.04) {
        const totalW = ctx.measureText(ln).width;
        const preW = ctx.measureText(ln.slice(0, idxHit)).width;
        const hitW = ctx.measureText(ln.slice(idxHit, idxHit + needle.length)).width;
        const pW = SP.easeOutCubic(trig);
        ctx.fillStyle = hiBg;
        ctx.fillRect(-totalW / 2 + preW - 16, -fSize * 0.54, (hitW + 32) * pW, fSize * 1.06);
        ctx.fillStyle = fg; ctx.fillText(ln, 0, 0);
        ctx.save(); ctx.beginPath(); ctx.rect(-totalW / 2 + preW - 16, -fSize * 0.54, (hitW + 32) * pW, fSize * 1.06); ctx.clip();
        ctx.fillStyle = hiFg; ctx.fillText(ln, 0, 0); ctx.restore();
      } else {
        ctx.fillStyle = fg; ctx.fillText(ln, 0, 0);
      }
      ctx.restore();
    });

    if (d.sub) {
      ctx.save();
      ctx.globalAlpha = SP.easeOutCubic(SP.clamp((u - 0.25) * 2, 0, 1));
      ctx.font = `700 ${L.portrait ? 34 : 30}px ${fonts.mono}`;
      ctx.fillStyle = fg; ctx.textAlign = 'center';
      SP.fitText(ctx, d.sub.toUpperCase(), L.W - 160, L.portrait ? 34 : 38, 22, fonts.mono, 700);
      ctx.fillText(d.sub.toUpperCase(), L.W / 2, cy + lines.length * lh + 26);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---- 2. COUNTER HERO ----
  function drawCounterHero(ctx, sc, style, fonts, L, u, trig) {
    const d = sc.data;
    const k = SP.easeOutCubic(SP.clamp(u * 0.5 + trig * 0.5, 0, 1));
    const current = d.from + (d.value - d.from) * k;
    const text = `${d.prefix || ''}${current.toLocaleString('en-US', { minimumFractionDigits: d.decimals || 0, maximumFractionDigits: d.decimals || 0 })}`;
    ctx.save();
    const spark = Array.isArray(d.sparkline) && d.sparkline.length >= 3 ? d.sparkline : null;
    if (spark) {
      const lo = Math.min(...spark), hi = Math.max(...spark), rgb = SP.hexToRgb(style.accent);
      const pt = (v, i) => [(i / (spark.length - 1)) * L.W, L.H * 0.93 - ((v - lo) / Math.max(0.01, hi - lo)) * L.H * 0.2];
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L.W * k, L.H); ctx.clip();
      ctx.beginPath(); spark.forEach((v, i) => { const [px, py] = pt(v, i); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.strokeStyle = style.accent; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.lineTo(L.W, L.H); ctx.lineTo(0, L.H); ctx.closePath(); ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`; ctx.fill();
      ctx.restore();
    }

    const pulse = trig > 0 && trig < 0.6 ? 1 + Math.sin(trig * Math.PI * 1.6) * 0.055 : 1;
    ctx.save(); ctx.translate(L.W / 2, L.H * 0.38); ctx.scale(pulse, pulse);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const bigSz = SP.fitText(ctx, text, L.W - 180, L.portrait ? 300 : 440, 96, fonts.display, 800, fonts.displayStyle);
    ctx.fillStyle = style.stageInk; ctx.fillText(text, 0, 0);
    ctx.font = `800 ${L.portrait ? 56 : 72}px ${fonts.mono}`; ctx.fillStyle = style.accent;
    ctx.fillText(String(d.unit || '').toUpperCase(), 0, bigSz * 0.6);
    ctx.restore();

    if (d.sub) {
      ctx.fillStyle = style.stageMuted; ctx.textAlign = 'center';
      SP.fitText(ctx, d.sub, L.W - 200, L.portrait ? 40 : 46, 26, fonts.body, 600);
      ctx.fillText(d.sub, L.W / 2, L.H * 0.38 + bigSz * 0.6 + 104);
    }
    ctx.restore();
  }

  // ---- 3. VERSUS SPLIT ----
  function drawVersusSplit(ctx, sc, style, fonts, L, u, trig) {
    const d = sc.data;
    const winLeft = d.winner === 'left';
    const shift = SP.easeOutSpring(trig) * 0.06;
    const splitFrac = winLeft ? 0.5 + shift : 0.5 - shift;
    const leftBg = winLeft ? style.accent : '#14171f';
    const rightBg = winLeft ? '#14171f' : style.accent;
    const leftFg = SP.relativeLuminance(leftBg) > 0.34 ? '#101114' : '#f5f7fb';
    const rightFg = SP.relativeLuminance(rightBg) > 0.34 ? '#101114' : '#f5f7fb';

    ctx.save();
    if (L.portrait) {
      const splitY = L.H * splitFrac;
      ctx.fillStyle = leftBg; ctx.fillRect(0, 0, L.W, splitY);
      ctx.fillStyle = rightBg; ctx.fillRect(0, splitY, L.W, L.H - splitY);
      [{ cy: splitY * 0.5, fg: leftFg, label: d.leftLabel, val: d.leftValue, sub: d.leftSub },
       { cy: splitY + (L.H - splitY) * 0.46, fg: rightFg, label: d.rightLabel, val: d.rightValue, sub: d.rightSub }].forEach((s) => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `700 30px ${fonts.mono}`; ctx.fillStyle = s.fg; ctx.globalAlpha = 0.75;
        ctx.fillText(String(s.label).toUpperCase(), L.W / 2, s.cy - 105);
        ctx.globalAlpha = 1; SP.fitText(ctx, s.val, L.W - 140, 128, 56, fonts.display, 800, fonts.displayStyle);
        ctx.fillText(s.val, L.W / 2, s.cy);
        ctx.font = `600 30px ${fonts.body}`; ctx.globalAlpha = 0.85; ctx.fillText(s.sub || '', L.W / 2, s.cy + 96); ctx.globalAlpha = 1;
      });
      drawBadgeStamp(ctx, L.W / 2, splitY, 'VS', Object.assign({}, style, { accent: '#0d0f13' }), fonts, 1, 0);
    } else {
      const splitX = L.W * splitFrac;
      ctx.fillStyle = leftBg; ctx.fillRect(0, 0, splitX, L.H);
      ctx.fillStyle = rightBg; ctx.fillRect(splitX, 0, L.W - splitX, L.H);
      [{ cx: splitX * 0.5, w: splitX, fg: leftFg, label: d.leftLabel, val: d.leftValue, sub: d.leftSub, win: winLeft },
       { cx: splitX + (L.W - splitX) * 0.5, w: L.W - splitX, fg: rightFg, label: d.rightLabel, val: d.rightValue, sub: d.rightSub, win: !winLeft }].forEach((s) => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `700 28px ${fonts.mono}`; ctx.fillStyle = s.fg; ctx.globalAlpha = 0.78;
        ctx.fillText(String(s.label).toUpperCase(), s.cx, L.H * 0.34);
        ctx.globalAlpha = 1; SP.fitText(ctx, s.val, s.w - 110, 146, 56, fonts.display, 800, fonts.displayStyle);
        ctx.fillText(s.val, s.cx, L.H * 0.50);
        ctx.font = `600 28px ${fonts.body}`; ctx.globalAlpha = 0.86; ctx.fillText(s.sub || '', s.cx, L.H * 0.63); ctx.globalAlpha = 1;
        if (s.win && trig > 0.1) drawBadgeStamp(ctx, s.cx, L.H * 0.74, d.badge || 'Winner', Object.assign({}, style, { accent: '#101114' }), fonts, trig, 0);
      });
      drawBadgeStamp(ctx, splitX, L.H * 0.5, 'VS', Object.assign({}, style, { accent: '#101114' }), fonts, 1, 0);
    }
    ctx.restore();
  }

  // ---- NEW 4. BENTO GRID (Modern asymmetric SaaS feature grid) ----
  function drawBentoGrid(ctx, sc, grammar, style, fonts, L, u, trig) {
    const tiles = Array.isArray(sc.data.tiles) && sc.data.tiles.length ? sc.data.tiles.slice(0, 5) : [];
    const x0 = L.contentX, y0 = L.contentY + (L.portrait ? 48 : 24);
    const W = L.contentW, H = L.portrait ? 960 : 640;
    const gap = 24;
    const rects = [];

    if (L.portrait) {
      const topH = Math.round(H * 0.36);
      rects.push({ x: x0, y: y0, w: W, h: topH });
      const rem = tiles.slice(1);
      const cw = (W - gap) / 2;
      const rh = (H - topH - gap * 2) / Math.max(1, Math.ceil(rem.length / 2));
      rem.forEach((_, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        rects.push({ x: x0 + col * (cw + gap), y: y0 + topH + gap + row * (rh + gap), w: cw, h: rh });
      });
    } else {
      const leftW = Math.round(W * 0.42);
      rects.push({ x: x0, y: y0, w: leftW, h: H });
      const rightX = x0 + leftW + gap, rightW = W - leftW - gap;
      const rem = tiles.slice(1);
      if (rem.length === 3) {
        const halfH = (H - gap) / 2;
        const halfW = (W - leftW - gap * 2) / 2;
        rects.push({ x: rightX, y: y0, w: halfW, h: halfH });
        rects.push({ x: rightX + halfW + gap, y: y0, w: halfW, h: halfH });
        rects.push({ x: rightX, y: y0 + halfH + gap, w: rightW, h: halfH });
      } else {
        const cols = rem.length <= 2 ? 1 : 2;
        const rows = Math.ceil(rem.length / cols);
        const cw = (rightW - gap * (cols - 1)) / cols;
        const rh = (H - gap * (rows - 1)) / Math.max(1, rows);
        rem.forEach((_, i) => {
          const col = i % cols, row = Math.floor(i / cols);
          rects.push({ x: rightX + col * (cw + gap), y: y0 + row * (rh + gap), w: cw, h: rh });
        });
      }
    }

    tiles.forEach((tile, i) => {
      const r = rects[i]; if (!r) return;
      const enter = SP.easeOutSpring(SP.clamp((u * 1.45 - i * 0.14), 0, 1));
      if (enter <= 0.02) return;
      const isHero = i === 0;
      const hi = Boolean(tile.highlight) && trig > 0.1;
      const rgb = SP.hexToRgb(style.accent);

      ctx.save();
      ctx.globalAlpha = SP.clamp(enter * 1.7, 0, 1);
      ctx.translate(0, (1 - enter) * 28);
      SP.drawMediumCard(ctx, r.x, r.y, r.w, r.h, style, 100 + i * 7, 0, {
        stroke: hi ? style.accent : undefined,
        fill: hi && isHero ? `rgba(${rgb.r},${rgb.g},${rgb.b},0.14)` : style.surface,
        noTape: true,
      });

      const iconSz = isHero ? 64 : 44;
      const iconBg = hi ? style.accent : (SP.relativeLuminance(style.surface) > 0.45 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)');
      const iconFg = hi ? (SP.relativeLuminance(style.accent) > 0.34 ? '#101114' : '#ffffff') : style.accent;
      SP.pathRoundRect(ctx, r.x + 32, r.y + 30, iconSz, iconSz, 14);
      ctx.fillStyle = iconBg; ctx.fill();
      SP.drawActorIcon(ctx, tile.icon || 'bolt', r.x + 32 + iconSz / 2, r.y + 30 + iconSz / 2, iconSz * 0.62, iconFg, { seed: i + 3 });

      const fg = style.ink;
      const mg = style.muted;

      const vSize = SP.fitText(ctx, tile.value, r.w - 64, isHero ? 150 : 88, 38, fonts.display, 800, fonts.displayStyle);
      ctx.fillStyle = hi ? style.accent : fg;
      ctx.fillText(tile.value, r.x + 32, r.y + r.h - 78);
      const titleSize = SP.fitText(ctx, tile.title || '', r.w - 64, isHero ? 38 : 30, 20, fonts.body, 700);
      ctx.fillStyle = fg; ctx.fillText(tile.title || '', r.x + 32, r.y + r.h - 78 - vSize - titleSize * 0.3);

      if (tile.sub) {
        SP.fitText(ctx, tile.sub, r.w - 64, isHero ? 32 : 26, 18, fonts.body, 500);
        ctx.fillStyle = mg;
        ctx.fillText(tile.sub, r.x + 32, r.y + r.h - 28);
      }
      ctx.restore();
    });
  }

  // ---- NEW 5. CODE DIFF (Git-style animated +/- diff viewer) ----
  function drawCodeDiff(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const lines = Array.isArray(d.lines) ? d.lines : [];
    const cw = L.portrait ? L.contentW : Math.min(L.contentW * 0.92, 1520);
    const ch = L.portrait ? 720 : 520;
    const cx = L.W / 2 - cw / 2;
    const cy = L.contentY + (L.contentH - ch) / 2 + 12;
    const hdrH = 50;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20;
    SP.pathRoundRect(ctx, cx, cy, cw, ch, 14);
    ctx.fillStyle = '#0d1117'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.stroke();

    // Header bar
    ctx.fillStyle = '#161b22'; ctx.fillRect(cx + 1, cy + 1, cw - 2, hdrH);
    ['#ef4444', '#f59e0b', '#10b981'].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(cx + 26 + i * 20, cy + hdrH / 2, 6, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    });
    ctx.font = `600 18px ${fonts.mono}`; ctx.fillStyle = '#9aa4b5';
    ctx.fillText(d.file || 'diff.ts', cx + 96, cy + hdrH / 2 + 6);
    ctx.textAlign = 'right'; ctx.fillStyle = style.accent;
    ctx.fillText((d.lang || 'diff').toUpperCase(), cx + cw - 28, cy + hdrH / 2 + 6);
    ctx.textAlign = 'left';

    const rowH = Math.min(54, (ch - hdrH - 36) / Math.max(1, lines.length));
    const startY = cy + hdrH + 22;
    lines.forEach((ln, i) => {
      const enter = SP.easeOutCubic(SP.clamp((u * 1.45 - i * 0.1), 0, 1));
      if (enter <= 0.02) return;
      const y = startY + i * rowH;
      const isAdd = ln.type === 'add', isDel = ln.type === 'del';
      ctx.save();
      ctx.globalAlpha = enter;
      if (isAdd) { ctx.fillStyle = `rgba(16, 185, 129, ${trig > 0.1 ? 0.22 : 0.14})`; ctx.fillRect(cx + 2, y, cw - 4, rowH - 2); }
      if (isDel) { ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fillRect(cx + 2, y, cw - 4, rowH - 2); }

      // Left gutter marker
      ctx.font = `700 ${L.portrait ? 20 : 21}px ${fonts.mono}`;
      ctx.fillStyle = '#4b5563'; ctx.fillText(String(i + 1).padStart(2, '0'), cx + 22, y + rowH * 0.64);
      ctx.fillStyle = isAdd ? '#10b981' : isDel ? '#ef4444' : '#4b5563';
      ctx.fillText(isAdd ? '+' : isDel ? '-' : ' ', cx + 62, y + rowH * 0.64);
      ctx.fillStyle = isAdd ? '#a7f3d0' : isDel ? '#fca5a5' : '#cbd5e1';
      const fSize = SP.fitText(ctx, ln.text, cw - 116, L.portrait ? 20 : 22, 13, fonts.mono, isAdd ? 600 : 500);
      ctx.fillText(ln.text, cx + 88, y + rowH * 0.64);
      if (isDel && trig > 0.15) {
        ctx.strokeStyle = 'rgba(239,68,68,0.6)'; ctx.lineWidth = 2;
        const tw = Math.min(cw - 116, ctx.measureText(ln.text).width);
        ctx.beginPath(); ctx.moveTo(cx + 88, y + rowH * 0.54); ctx.lineTo(cx + 88 + tw * SP.easeOutCubic(trig), y + rowH * 0.54); ctx.stroke();
      }
      ctx.restore();
    });
    drawBadgeStamp(ctx, cx + cw - 140, cy + hdrH + 4, d.badge, style, fonts, trig, 0);
    ctx.restore();
  }

  // ---- NEW 6. SEARCH BAR TYPE (Animated typing search + staggered results) ----
  function drawSearchBarType(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const barW = L.portrait ? L.contentW : Math.min(L.contentW * 0.82, 1280);
    const barX = L.W / 2 - barW / 2;
    const barY = L.contentY + (L.portrait ? 96 : 64);
    const barH = 92;

    ctx.save();
    SP.drawMediumCard(ctx, barX, barY, barW, barH, style, 211, 0, { radius: 46, stroke: style.accent, noTape: true });
    // Search magnifier icon
    ctx.strokeStyle = style.accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(barX + 52, barY + barH / 2 - 2, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(barX + 63, barY + barH / 2 + 9); ctx.lineTo(barX + 74, barY + barH / 2 + 20); ctx.stroke();

    const q = String(d.query || '');
    const fSize = SP.fitText(ctx, q, barW - 180, L.portrait ? 34 : 36, 20, fonts.body, 600);
    const typeP = SP.clamp(u * 1.4, 0, 1);
    SP.drawKineticText(ctx, q, barX + 102, barY + barH / 2 + fSize * 0.34, `600 ${fSize}px ${fonts.body}`, style.ink, 'typewriter_caret', typeP, { accent: style.accent, keepCaret: true, t: u * 4 });

    // Staggered autocomplete result cards
    const results = Array.isArray(d.results) ? d.results.slice(0, 3) : [];
    let ry = barY + barH + 34;
    results.forEach((res, i) => {
      const enter = SP.easeOutSpring(SP.clamp((u * 1.25 - 0.35 - i * 0.14) + trig * 0.25, 0, 1));
      if (enter <= 0.02) return;
      const rh = 114;
      ctx.save();
      ctx.globalAlpha = SP.clamp(enter * 1.6, 0, 1);
      ctx.translate(0, (1 - enter) * 24);
      const isHi = i === 1 && trig > 0.15;
      SP.drawMediumCard(ctx, barX, ry, barW, rh, style, 220 + i, 0, {
        radius: 14, stroke: isHi ? style.accent : undefined, noTape: true,
      });
      ctx.font = `700 16px ${fonts.mono}`; ctx.fillStyle = isHi ? style.accent : style.muted;
      ctx.fillText(res.url || 'docs.local', barX + 34, ry + 34);
      ctx.font = `700 ${L.portrait ? 26 : 28}px ${fonts.body}`; ctx.fillStyle = style.ink;
      ctx.fillText(res.title || '', barX + 34, ry + 70);
      ctx.font = `500 19px ${fonts.body}`; ctx.fillStyle = style.muted;
      ctx.fillText(res.meta || '', barX + 34, ry + 98);
      ctx.restore();
      ry += rh + 18;
    });
    ctx.restore();
  }

  // ---- NEW 7. CARD STACK 3D (Layered swinging card deck!) ----
  function drawCardStack3D(ctx, sc, grammar, style, fonts, L, u, trig) {
    const cards = Array.isArray(sc.data.cards) && sc.data.cards.length ? sc.data.cards.slice(0, 4) : [];
    const cw = L.portrait ? L.contentW * 0.86 : 860;
    const ch = L.portrait ? 520 : 410;
    const cx = L.W / 2;
    const cy = L.contentY + L.contentH * 0.52;
    const n = cards.length;
    const peel = SP.easeOutSpring(trig);

    for (let i = n - 1; i >= 0; i--) {
      const c = cards[i];
      const depth = i; // 0 is front hero card
      const isTop = i === 0;
      const offsetX = isTop ? -peel * (L.portrait ? 120 : 210) : depth * (L.portrait ? 28 : 42) - peel * 18;
      const offsetY = isTop ? -peel * 24 : depth * 18;
      const rot = isTop ? -0.02 - peel * 0.08 : depth * 0.032 - 0.015;
      const scFactor = 1 - depth * 0.055;

      ctx.save();
      ctx.translate(cx + offsetX, cy + offsetY + (1 - SP.easeOutSpring(SP.clamp(u * 1.4 - i * 0.1, 0, 1))) * 90);
      ctx.rotate(rot);
      ctx.scale(scFactor, scFactor);
      const isFocus = (isTop && trig < 0.25) || (i === 1 && trig >= 0.25);
      SP.drawMediumCard(ctx, -cw / 2, -ch / 2, cw, ch, style, 310 + i, 0, {
        stroke: isFocus ? style.accent : undefined,
        noTape: true,
      });

      ctx.font = `700 18px ${fonts.mono}`; ctx.fillStyle = style.accent;
      ctx.fillText(String(c.kicker || '').toUpperCase(), -cw / 2 + 46, -ch / 2 + 56);
      SP.drawActorIcon(ctx, c.icon || 'star4', cw / 2 - 70, -ch / 2 + 64, 52, style.accent, { seed: i + 1 });

      SP.fitText(ctx, c.title, cw - 110, 56, 30, fonts.display, 800, fonts.displayStyle);
      ctx.fillStyle = style.ink; ctx.fillText(c.title, -cw / 2 + 46, -ch / 2 + 168);

      ctx.font = `500 26px ${fonts.body}`; ctx.fillStyle = style.muted;
      SP.wrapLines(ctx, c.body, cw - 96, 3).forEach((ln, li) => ctx.fillText(ln, -cw / 2 + 46, -ch / 2 + 230 + li * 36));

      if (c.stat) {
        ctx.font = `800 32px ${fonts.mono}`; ctx.fillStyle = style.accent;
        ctx.fillText(c.stat, -cw / 2 + 46, ch / 2 - 44);
      }
      ctx.restore();
    }
  }

  // ---- 8. LINE CHART ----
  function drawLineChart(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const series = Array.isArray(d.series) && d.series.length >= 2 ? d.series : [{ label: '0', value: 10 }, { label: '1', value: 50 }];
    const vals = series.map((p) => Number(p.value) || 0);
    const minV = Math.min(0, ...vals), maxV = Math.max(10, ...vals) * 1.16;
    const plotX = L.contentX + 110, plotY = L.contentY + (L.portrait ? 90 : 68);
    const plotW = L.contentW - 170, plotH = L.portrait ? 660 : 420;
    const isCardless = grammar === 'whiteboard' || grammar === 'kinetic';
    const textCol = isCardless ? style.stageInk : style.ink;
    const muteCol = isCardless ? style.stageMuted : style.muted;
    const bgSurf = isCardless ? style.bg : style.surface;

    ctx.save();
    if (!isCardless) SP.drawMediumCard(ctx, L.contentX, L.contentY + 18, L.contentW, plotH + 140, style, 23, 0, { noTape: grammar === 'desk' });
    ctx.font = `700 32px ${fonts.mono}`; ctx.fillStyle = muteCol;
    ctx.fillText(String(d.unit || '').toUpperCase(), plotX, plotY - 22);
    const gridCol = SP.relativeLuminance(bgSurf) > 0.45 ? 'rgba(20,20,20,0.14)' : 'rgba(255,255,255,0.12)';
    for (let i = 0; i <= 4; i++) {
      const fy = plotY + (plotH * i) / 4;
      ctx.strokeStyle = gridCol; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(plotX, fy); ctx.lineTo(plotX + plotW, fy); ctx.stroke();
      ctx.fillStyle = muteCol; ctx.font = `600 28px ${fonts.mono}`; ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(maxV - ((maxV - minV) * i) / 4)), plotX - 16, fy + 6);
    }
    const pts = series.map((p, i) => ({ x: plotX + (i / (series.length - 1)) * plotW, y: plotY + plotH - ((p.value - minV) / (maxV - minV)) * plotH, label: p.label, value: p.value }));
    const drawFrac = SP.easeOutCubic(SP.clamp(u * 0.9 + trig * 0.2, 0, 1));
    const maxSeg = drawFrac * (pts.length - 1), fullCount = Math.floor(maxSeg), part = maxSeg - fullCount;
    const livePts = [];
    for (let i = 0; i <= fullCount && i < pts.length; i++) livePts.push(pts[i]);
    if (fullCount < pts.length - 1) livePts.push({ x: pts[fullCount].x + (pts[fullCount + 1].x - pts[fullCount].x) * part, y: pts[fullCount].y + (pts[fullCount + 1].y - pts[fullCount].y) * part });

    if (livePts.length >= 2) {
      const rgb = SP.hexToRgb(style.accent);
      const areaG = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
      areaG.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`);
      areaG.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.02)`);
      ctx.beginPath(); ctx.moveTo(livePts[0].x, plotY + plotH); livePts.forEach((p) => ctx.lineTo(p.x, p.y)); ctx.lineTo(livePts[livePts.length - 1].x, plotY + plotH); ctx.closePath();
      ctx.fillStyle = areaG; ctx.fill();
      ctx.beginPath(); livePts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = style.accent; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke();
      const head = livePts[livePts.length - 1]; ctx.beginPath(); ctx.arc(head.x, head.y, 9, 0, Math.PI * 2); ctx.fillStyle = style.accent; ctx.fill();
    }
    ctx.textAlign = 'center'; ctx.font = `700 32px ${fonts.mono}`; ctx.fillStyle = textCol;
    pts.forEach((p) => ctx.fillText(p.label, p.x, plotY + plotH + 44));
    const pi = SP.clamp(d.pinIndex ?? Math.floor(pts.length / 2), 0, pts.length - 1);
    if (trig > 0.08 && pts[pi]) {
      const pp = pts[pi];
      ctx.save(); ctx.setLineDash([7, 7]); ctx.strokeStyle = textCol; ctx.globalAlpha = 0.4; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pp.x, pp.y); ctx.lineTo(pp.x, plotY + plotH); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      ctx.beginPath(); ctx.arc(pp.x, pp.y, 12, 0, Math.PI * 2); ctx.fillStyle = bgSurf; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = style.accent; ctx.stroke();
      drawBadgeStamp(ctx, pp.x, Math.max(plotY + 26, pp.y - 44), d.pinText || `${pp.value}`, style, fonts, trig, 0);
    }
    if (d.source) { ctx.textAlign = 'left'; ctx.font = `500 26px ${fonts.mono}`; ctx.fillStyle = muteCol; ctx.fillText(d.source, plotX, plotY + plotH + 84); }
    ctx.restore();
  }

  // ---- 9. BAR RACE ----
  function drawBarRace(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const series = Array.isArray(d.series) && d.series.length ? d.series : [{ label: 'Item A', value: 40 }, { label: 'Item B', value: 90, highlight: true }];
    const maxV = Math.max(1, ...series.map((s) => Number(s.value) || 0));
    const isCardless = grammar === 'whiteboard' || grammar === 'kinetic';
    const textCol = isCardless ? style.stageInk : style.ink;
    const muteCol = isCardless ? style.stageMuted : style.muted;
    const x0 = L.contentX + 36, y0 = L.contentY + (L.portrait ? 90 : 68);
    const areaW = L.contentW - 72, areaH = L.portrait ? 700 : 420;
    const n = series.length, rowH = Math.min(L.portrait ? 132 : 106, areaH / n);
    const cardH = L.portrait ? n * rowH + 140 : areaH + 130;
    const labelW = L.portrait ? 240 : 380, trackW = areaW - labelW - 150;

    ctx.save();
    if (!isCardless) SP.drawMediumCard(ctx, L.contentX, L.contentY + 20, L.contentW, cardH, style, 37, 0);
    ctx.font = `700 30px ${fonts.mono}`; ctx.fillStyle = muteCol;
    ctx.fillText(String(d.unit || 'RANKING').toUpperCase(), x0, y0 - 16);
    series.forEach((item, i) => {
      const k = SP.easeOutCubic(SP.clamp((u * 1.15 - i * 0.1) + trig * 0.25, 0, 1));
      const ry = y0 + i * rowH + 16, bh = Math.max(26, rowH - 36);
      const val = Number(item.value) || 0, bw = Math.max(14, (val / maxV) * trackW * k);
      const hi = Boolean(item.highlight);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${L.portrait ? 28 : 38}px ${fonts.body}`; ctx.fillStyle = hi ? textCol : muteCol;
      ctx.fillText(item.label, x0, ry + bh / 2);
      ctx.fillStyle = hi ? style.accent : SP.mixHex(muteCol, textCol, 0.25);
      if (grammar === 'desk' || grammar === 'briefing') ctx.fillRect(x0 + labelW, ry, bw, bh);
      else { SP.pathRoundRect(ctx, x0 + labelW, ry, bw, bh, 8); ctx.fill(); }
      ctx.font = `800 38px ${fonts.mono}`; ctx.fillStyle = hi ? style.accent : textCol;
      ctx.fillText(`${Math.round(val * k)}`, x0 + labelW + bw + 18, ry + bh / 2);
    });
    ctx.restore();
  }

  // ---- 10. DONUT SPLIT ----
  function drawDonutSplit(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const segs = Array.isArray(d.segments) && d.segments.length ? d.segments : [{ label: 'Main', value: 64, highlight: true }, { label: 'Other', value: 36 }];
    const total = segs.reduce((s, g) => s + Math.max(0.1, Number(g.value) || 0), 0);
    const isCardless = grammar === 'whiteboard' || grammar === 'kinetic';
    const textCol = isCardless ? style.stageInk : style.ink;
    const muteCol = isCardless ? style.stageMuted : style.muted;
    const cx = L.portrait ? L.W / 2 : L.contentX + L.contentW * 0.34;
    const cy = L.portrait ? L.contentY + 340 : L.contentY + L.contentH * 0.52;
    const rad = L.portrait ? 230 : 210, thick = L.portrait ? 58 : 60;
    const sweepTotal = Math.PI * 2 * SP.easeOutCubic(SP.clamp(u * 0.9 + trig * 0.25, 0, 1));
    const palette = [style.accent, SP.mixHex(textCol, muteCol, 0.35), SP.mixHex(style.bg, textCol, 0.28), '#10b981', '#f59e0b'];

    ctx.save();
    let ang = -Math.PI / 2, used = 0;
    segs.forEach((seg, i) => {
      const slice = (Math.max(0.1, seg.value) / total) * Math.PI * 2;
      const drawAng = Math.min(slice - 0.04, Math.max(0, sweepTotal - used));
      if (drawAng > 0.01) {
        ctx.beginPath(); ctx.arc(cx, cy, rad + (seg.highlight && trig > 0.2 ? 8 * SP.easeOutSpring(trig) : 0), ang, ang + drawAng);
        ctx.strokeStyle = seg.highlight ? style.accent : palette[(i + 1) % palette.length]; ctx.lineWidth = thick; ctx.lineCap = 'butt'; ctx.stroke();
      }
      ang += slice; used += slice;
    });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    SP.fitText(ctx, d.centerBig, rad * 1.2, 92, 42, fonts.display, 800, fonts.displayStyle);
    ctx.fillStyle = textCol; ctx.fillText(d.centerBig, cx, cy - 12);
    ctx.font = `700 22px ${fonts.mono}`; ctx.fillStyle = style.accent;
    ctx.fillText(String(d.centerSub || '').toUpperCase(), cx, cy + 48);
    const lx = L.portrait ? L.contentX + 40 : L.contentX + L.contentW * 0.61;
    const ly0 = L.portrait ? cy + rad + 110 : cy - (segs.length * 76) / 2;
    segs.forEach((seg, i) => {
      const y = ly0 + i * 76;
      ctx.fillStyle = seg.highlight ? style.accent : palette[(i + 1) % palette.length];
      ctx.fillRect(lx, y - 10, 22, 22);
      ctx.textAlign = 'left'; ctx.font = `700 30px ${fonts.body}`; ctx.fillStyle = seg.highlight ? textCol : muteCol;
      ctx.fillText(`${seg.label}  ·  ${Math.round((seg.value / total) * 100)}%`, lx + 38, y + 6);
    });
    ctx.restore();
  }

  // ---- NEW 11. FUNNEL CONVERSION (Modern tapered SaaS conversion steps) ----
  function drawFunnelConversion(ctx, sc, grammar, style, fonts, L, u, trig) {
    const steps = Array.isArray(sc.data.steps) && sc.data.steps.length ? sc.data.steps.slice(0, 5) : [];
    const maxV = Math.max(1, ...steps.map((s) => Number(s.value) || 0));
    const maxW = L.portrait ? L.contentW - 40 : Math.min(L.contentW * 0.84, 1340);
    const areaH = L.portrait ? 700 : 480;
    const y0 = L.contentY + (L.portrait ? 84 : 62);
    const stepH = Math.floor(areaH / Math.max(1, steps.length));
    const cx = L.W / 2;

    steps.forEach((st, i) => {
      const k = SP.easeOutCubic(SP.clamp(u * 1.2 - i * 0.14, 0, 1));
      const wTop = Math.max(220, ((Number(st.value) || 0) / maxV) * maxW) * k;
      const nextVal = i < steps.length - 1 ? Number(steps[i + 1].value) || 0 : Math.max(st.value * 0.72, 1);
      const wBot = Math.max(180, (nextVal / maxV) * maxW) * k;
      const y = y0 + i * stepH;
      const h = stepH - 12;
      const hi = Boolean(st.highlight) && trig > 0.08;
      const rgb = SP.hexToRgb(style.accent);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - wTop / 2, y);
      ctx.lineTo(cx + wTop / 2, y);
      ctx.lineTo(cx + wBot / 2, y + h);
      ctx.lineTo(cx - wBot / 2, y + h);
      ctx.closePath();
      ctx.fillStyle = hi ? style.accent : `rgba(${rgb.r},${rgb.g},${rgb.b},${0.45 - i * 0.07})`;
      ctx.fill();
      ctx.strokeStyle = hi ? '#ffffff' : 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.6; ctx.stroke();

      const fg = hi && SP.relativeLuminance(style.accent) > 0.34 ? '#101114' : '#f8fafc';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${L.portrait ? 26 : 26}px ${fonts.body}`;
      ctx.fillStyle = fg;
      ctx.fillText(`${st.label} · ${Number(st.value).toLocaleString()}`, cx, y + h / 2 - 2);
      if (st.pct) {
        ctx.textAlign = 'left'; ctx.font = `800 22px ${fonts.mono}`;
        ctx.fillStyle = hi ? style.accent : style.stageMuted;
        ctx.fillText(st.pct, cx + Math.max(wTop, wBot) / 2 + 24, y + h / 2);
      }
      ctx.restore();
    });
  }

  // ---- NEW 12. HEATMAP MATRIX (Deterministic waffle/contribution signal grid) ----
  function drawHeatmapMatrix(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const rows = d.rows || 5, cols = d.cols || 12;
    const gap = 12;
    const availW = L.portrait ? L.contentW - 40 : Math.min(L.contentW * 0.88, 1400);
    const availH = L.portrait ? 560 : 420;
    const cell = Math.floor(Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows));
    const gridW = cols * cell + (cols - 1) * gap;
    const gridH = rows * cell + (rows - 1) * gap;
    const x0 = L.W / 2 - gridW / 2;
    const y0 = L.contentY + (L.contentH - gridH) / 2 + 20;
    const rng = SP.mulberry32(d.seed || 42);
    const rgb = SP.hexToRgb(style.accent);

    ctx.save();
    SP.drawMediumCard(ctx, x0 - 34, y0 - 66, gridW + 68, gridH + 110, style, 412, 0, { noTape: true });
    ctx.font = `700 18px ${fonts.mono}`; ctx.fillStyle = style.muted;
    ctx.fillText(String(d.label || 'SIGNAL DENSITY').toUpperCase(), x0, y0 - 28);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = rng();
        const isPeak = v > (1 - (d.highPct || 78) / 100) && (c >= Math.floor(cols * 0.45));
        const reveal = SP.clamp((u * 1.6 - (c / cols) * 0.65), 0, 1);
        if (reveal <= 0.02) continue;
        const cx = x0 + c * (cell + gap), cy = y0 + r * (cell + gap);
        ctx.save();
        ctx.globalAlpha = reveal;
        let fill = 'rgba(255,255,255,0.08)';
        if (isPeak && trig > 0.05) fill = `rgba(${rgb.r},${rgb.g},${rgb.b},${0.45 + v * 0.55})`;
        else if (v > 0.45) fill = `rgba(${rgb.r},${rgb.g},${rgb.b},${0.16 + v * 0.2})`;
        SP.pathRoundRect(ctx, cx, cy, cell, cell, 8);
        ctx.fillStyle = fill; ctx.fill();
        ctx.restore();
      }
    }
    drawBadgeStamp(ctx, x0 + gridW - 108, y0 - 32, d.badge, style, fonts, trig, 0);
    ctx.restore();
  }

  // ---- 13. CHAT EXCHANGE ----
  function drawChatExchange(ctx, sc, grammar, style, fonts, L, u, trig) {
    const msgs = Array.isArray(sc.data.messages) ? sc.data.messages : [];
    const maxW = L.portrait ? L.contentW : Math.min(L.contentW * 0.78, 1180);
    const startX = L.contentX + (L.contentW - maxW) / 2;
    let y = L.contentY + (L.portrait ? 70 : 44);
    msgs.forEach((m, i) => {
      const enter = SP.easeOutSpring(SP.clamp((u * 1.4 - i * 0.25) + (i === msgs.length - 1 ? trig * 0.5 : 0), 0, 1));
      if (enter <= 0.02) return;
      const isUser = m.from === 'user', bw = maxW * 0.76, bx = isUser ? startX + maxW - bw : startX;
      ctx.save(); ctx.globalAlpha = SP.clamp(enter * 1.8, 0, 1); ctx.translate(0, (1 - enter) * 28);
      SP.drawMediumCard(ctx, bx, y, bw, 144, style, 50 + i, 0, { fill: i === msgs.length - 1 && trig > 0.2 ? style.accent : style.surface, noTape: true });
      const fg = i === msgs.length - 1 && trig > 0.2 ? (SP.relativeLuminance(style.accent) > 0.34 ? '#101114' : '#ffffff') : style.ink;
      ctx.font = `700 18px ${fonts.mono}`; ctx.fillStyle = fg; ctx.globalAlpha *= 0.72;
      ctx.fillText(String(m.name || '').toUpperCase(), bx + 32, y + 40);
      ctx.globalAlpha = SP.clamp(enter * 1.8, 0, 1); ctx.font = `600 ${L.portrait ? 28 : 30}px ${fonts.body}`; ctx.fillStyle = fg;
      SP.wrapLines(ctx, m.text, bw - 64, 2).forEach((ln, li) => ctx.fillText(ln, bx + 32, y + 84 + li * 36));
      ctx.restore(); y += 170;
    });
  }

  // ---- 14. QUOTE CUTOUT ----
  function drawQuoteCutout(ctx, sc, grammar, style, fonts, L, u, trig, boil) {
    const d = sc.data;
    const cardW = L.portrait ? L.contentW : Math.min(L.contentW * 0.84, 1320);
    const cardH = L.portrait ? 580 : 430;
    const x = -cardW / 2, y = -cardH / 2;
    ctx.save();
    ctx.translate(L.W / 2, L.contentY + L.contentH * 0.48 + (1 - SP.easeOutSpring(u)) * 36);
    if (grammar === 'desk') ctx.rotate(-0.018);
    if (grammar !== 'whiteboard') SP.drawMediumCard(ctx, x, y, cardW, cardH, style, 61, boil);
    const fg = grammar === 'whiteboard' ? style.stageInk : style.ink;
    const mg = grammar === 'whiteboard' ? style.stageMuted : style.muted;
    ctx.fillStyle = style.accent; ctx.font = `800 132px ${fonts.display}`; ctx.fillText('“', x + 46, y + 124);
    const qSz = L.portrait ? 46 : 50;
    ctx.font = `${fonts.displayStyle === 'italic' ? 'italic ' : ''}600 ${qSz}px ${fonts.display}`;
    const lines = SP.wrapLines(ctx, d.quote || sc.say, cardW - 140, 4);
    const lh = qSz * 1.3, sy = y + cardH * 0.44 - ((lines.length - 1) * lh) / 2;
    const needle = String(d.highlight || '').toLowerCase();
    lines.forEach((ln, i) => {
      const ly = sy + i * lh;
      if (needle && ln.toLowerCase().includes(needle) && trig > 0.02) {
        const hit = ln.toLowerCase().indexOf(needle);
        SP.drawHighlighterSwipe(ctx, x + 76 + ctx.measureText(ln.slice(0, hit)).width, ly - qSz * 0.8, ctx.measureText(ln.slice(hit, hit + needle.length)).width + 8, qSz * 1.02, style.accent, trig);
      }
      ctx.fillStyle = fg; ctx.fillText(ln, x + 76, ly);
    });
    ctx.font = `700 20px ${fonts.mono}`; ctx.fillStyle = mg;
    ctx.fillText(`— ${String(d.source || '').toUpperCase()} · ${String(d.role || '').toUpperCase()}`, x + 76, y + cardH - 52);
    ctx.restore();
  }

  function drawPhoto(ctx, sc, img, style, fonts, L, u, trig) {
    const [fx, fy] = sc.data.focusRect || [0.3, 0.3, 0.4, 0.4], fw = (sc.data.focusRect || [])[2] ?? 0.4, fh = (sc.data.focusRect || [])[3] ?? 0.4;
    const cover = Math.max(L.W / img.naturalWidth, L.H / img.naturalHeight), z = 1.04 + 0.1 * u + 0.04 * SP.easeOutCubic(trig);
    const w = img.naturalWidth * cover * z, h = img.naturalHeight * cover * z;
    const x = SP.clamp(L.W / 2 - (fx + fw / 2) * w, L.W - w, 0), y = SP.clamp(L.H * 0.44 - (fy + fh / 2) * h, L.H - h, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(img, x, y, w, h);
    const g = ctx.createLinearGradient(0, L.H * 0.4, 0, L.H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.88)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, L.W, L.H);
    const size = SP.fitText(ctx, sc.headline, L.W - 220, L.portrait ? 84 : 124, 40, fonts.display, 700, fonts.displayStyle);
    const by = L.captionY - (L.portrait ? 130 : 96) - (!L.portrait && style.finish === 'cinema_bars' ? 72 : 0), p = SP.easeOutCubic(SP.clamp(u * 1.6, 0, 1));
    ctx.fillStyle = style.accent; ctx.fillRect(L.padX, by - size - 24, 120 * p, 8);
    ctx.save(); ctx.beginPath(); ctx.rect(0, by - size - 10, L.W, size * 1.4); ctx.clip();
    ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'left'; ctx.fillText(sc.headline, L.padX, by + (1 - p) * size); ctx.restore();
    if (sc.data.credit) { ctx.font = `500 24px ${fonts.body}`; ctx.fillStyle = 'rgba(248,250,252,0.8)'; ctx.textAlign = 'right'; ctx.fillText(sc.data.credit, L.W - 60, 64 + (!L.portrait && style.finish === 'cinema_bars' ? 80 : 0)); }
    ctx.restore();
    lastSpotlightBounds = { sceneId: sc.id, x, y, w, h };
  }

  // ---- 15. DEVICE SPOTLIGHT ----
  function drawDeviceSpotlight(ctx, sc, grammar, style, fonts, L, u, trig, boil) {
    const d = sc.data;
    const photo = d.frame !== 'window' && getCachedImage(sc.imageDataUrl);
    if (photo) { drawPhoto(ctx, sc, photo, style, fonts, L, u, trig); return; }
    const cardW = L.portrait ? L.contentW : Math.min(L.contentW * 0.98, 1660);
    const cardH = L.portrait ? 720 : 640;
    const cardX = L.W / 2 - cardW / 2, cardY = L.contentY + (L.contentH - cardH) / 2 + (1 - SP.easeOutSpring(u)) * 30;
    const chromeH = 44;
    const img = getCachedImage(sc.imageDataUrl);
    lastSpotlightBounds = { sceneId: sc.id, x: cardX, y: cardY + chromeH, w: cardW, h: cardH - chromeH };
    const fx = (d.focusRect && d.focusRect[0]) ?? 0.05, fy = (d.focusRect && d.focusRect[1]) ?? 0.36;
    const fw = (d.focusRect && d.focusRect[2]) ?? 0.9, fh = (d.focusRect && d.focusRect[3]) ?? 0.24;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 22;
    SP.pathRoundRect(ctx, cardX, cardY, cardW, cardH, 16); ctx.fillStyle = style.surface; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = SP.relativeLuminance(style.surface) > 0.45 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(cardX + 1, cardY + 1, cardW - 2, chromeH);
    ['#ef4444', '#f59e0b', '#10b981'].forEach((c, i) => { ctx.beginPath(); ctx.arc(cardX + 24 + i * 20, cardY + chromeH / 2, 6, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); });
    ctx.font = `600 16px ${fonts.mono}`; ctx.fillStyle = style.muted; ctx.textAlign = 'center';
    ctx.fillText(d.url || 'evidence.local', cardX + cardW / 2, cardY + chromeH / 2 + 5); ctx.textAlign = 'left';

    const innerX = cardX + 24, innerY = cardY + chromeH + 18, innerW = cardW - 48, innerH = cardH - chromeH - 36;
    let exactRowBox = null;
    if (img) {
      const r = Math.min(innerW / img.naturalWidth, innerH / img.naturalHeight);
      const dw = img.naturalWidth * r, dh = img.naturalHeight * r, dx = innerX + (innerW - dw) / 2, dy = innerY + (innerH - dh) / 2;
      lastSpotlightBounds = { sceneId: sc.id, x: dx, y: dy, w: dw, h: dh };
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      ctx.font = `700 18px ${fonts.mono}`; ctx.fillStyle = style.muted; ctx.fillText(String(d.docTitle || '').toUpperCase(), innerX + 14, innerY + 32);
      ctx.font = `500 20px ${fonts.body}`; ctx.fillText(d.docSubtitle || '', innerX + 14, innerY + 62);
      const lines = d.docLines || [], rowAreaY = innerY + 94, rowStep = Math.min(118, (innerH - 104) / Math.max(1, lines.length));
      lines.forEach((line, idx) => {
        const ly = rowAreaY + idx * rowStep, rowH = rowStep - 14, isHi = idx === (d.highlightLine ?? 1);
        if (isHi) exactRowBox = { x: innerX + 8, y: ly, w: innerW - 16, h: rowH };
        ctx.font = `700 20px ${fonts.mono}`; ctx.fillStyle = isHi ? style.accent : style.muted; ctx.fillText(String(idx + 1).padStart(2, '0'), innerX + 22, ly + rowH * 0.56);
        ctx.font = `${isHi ? 700 : 500} ${L.portrait ? 26 : 38}px ${fonts.body}`;
        const wrap = SP.wrapLines(ctx, line, innerW - 96, 2);
        ctx.fillStyle = isHi ? style.ink : style.muted;
        wrap.forEach((wl, wi) => ctx.fillText(wl, innerX + 70, ly + (wrap.length === 1 ? rowH * 0.56 : 34 + wi * 34)));
      });
    }
    const b = lastSpotlightBounds;
    const rx = exactRowBox ? exactRowBox.x : b.x + fx * b.w, ry = exactRowBox ? exactRowBox.y : b.y + fy * b.h;
    const rw = exactRowBox ? exactRowBox.w : fw * b.w, rh = exactRowBox ? exactRowBox.h : fh * b.h;
    if (trig > 0.02) {
      ctx.fillStyle = `rgba(5, 7, 10, ${0.5 * SP.easeOutCubic(trig)})`;
      ctx.beginPath(); ctx.rect(cardX, cardY + chromeH, cardW, cardH - chromeH); ctx.rect(rx, ry, rw, rh); ctx.fill('evenodd');
      const rgb = SP.hexToRgb(style.accent);
      if (d.callout === 'circle') SP.drawRoughCircle(ctx, rx + rw / 2, ry + rh / 2, rw * 0.52, rh * 0.62, style.accent, 6, trig, 55, boil);
      else { ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`; ctx.fillRect(rx, ry, rw * SP.easeOutCubic(trig), rh); ctx.strokeStyle = style.accent; ctx.lineWidth = 3; ctx.strokeRect(rx, ry, rw * SP.easeOutCubic(trig), rh); }
      drawBadgeStamp(ctx, cardX + cardW - 125, cardY + chromeH + 28, d.badge || 'Key line', style, fonts, trig, 0);
    }
    ctx.restore();
  }

  // ---- 16. DESK COLLAGE ----
  function drawDeskCollage(ctx, sc, grammar, style, fonts, L, u, trig, boil) {
    const items = Array.isArray(sc.data.items) && sc.data.items.length ? sc.data.items : [{ title: 'Exhibit A', text: 'Source statement highlighted on cue.', highlight: 'Source statement' }];
    const poses = L.portrait ? [{ dx: -18, dy: 200, rot: -0.04 }, { dx: 18, dy: 580, rot: 0.035 }] : [{ dx: -250, dy: 280, rot: -0.045 }, { dx: 270, dy: 340, rot: 0.04 }, { dx: 0, dy: 240, rot: -0.01 }];
    const cw = L.portrait ? L.contentW * 0.88 : 660, ch = L.portrait ? 310 : 320;
    items.slice(0, 3).forEach((it, i) => {
      const enter = SP.easeOutSpring(SP.clamp((u * 1.45 - i * 0.24), 0, 1)); if (enter <= 0.02) return;
      const pose = poses[i] || poses[0];
      ctx.save(); ctx.translate(L.W / 2 + pose.dx, L.contentY + pose.dy + (1 - enter) * -120); ctx.rotate(pose.rot * enter); ctx.globalAlpha = SP.clamp(enter * 1.6, 0, 1);
      SP.drawMediumCard(ctx, -cw / 2, -ch / 2, cw, ch, Object.assign({}, style, { medium: 'desk' }), 41 + i * 7, boil);
      ctx.beginPath(); ctx.arc(cw / 2 - 42, -ch / 2 + 34, 10, 0, Math.PI * 2); ctx.fillStyle = style.accent; ctx.fill();
      ctx.font = `700 20px ${fonts.mono}`; ctx.fillStyle = style.accent; ctx.fillText(String(it.title || '').toUpperCase(), -cw / 2 + 40, -ch / 2 + 54);
      ctx.font = `600 34px ${fonts.display}`;
      const lines = SP.wrapLines(ctx, it.text, cw - 80, 4), needle = String(it.highlight || '').toLowerCase();
      lines.forEach((ln, li) => {
        const ly = -ch / 2 + 118 + li * 43;
        if (needle && ln.toLowerCase().includes(needle) && trig > 0.05) {
          const hit = ln.toLowerCase().indexOf(needle);
          SP.drawHighlighterSwipe(ctx, -cw / 2 + 40 + ctx.measureText(ln.slice(0, hit)).width, ly - 27, ctx.measureText(ln.slice(hit, hit + needle.length)).width + 8, 34, style.accent, trig);
        }
        ctx.fillStyle = SP.relativeLuminance(style.surface) > 0.45 ? '#181512' : (needle && ln.toLowerCase().includes(needle) && trig > 0.4 ? '#ffffff' : style.ink); ctx.fillText(ln, -cw / 2 + 40, ly);
      });
      ctx.restore();
    });
  }

  // ---- NEW 17. SOCIAL CARD (Verified-style post card with highlighter) ----
  function drawSocialCard(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const cw = L.portrait ? L.contentW : Math.min(L.contentW * 0.72, 1140);
    const ch = L.portrait ? 540 : 410;
    const x = L.W / 2 - cw / 2, y = L.contentY + (L.contentH - ch) / 2 + (1 - SP.easeOutSpring(u)) * 34;

    ctx.save();
    SP.drawMediumCard(ctx, x, y, cw, ch, style, 511, 0, { radius: 22, noTape: true });
    // Avatar circle with initials
    const avX = x + 64, avY = y + 66;
    ctx.beginPath(); ctx.arc(avX, avY, 32, 0, Math.PI * 2); ctx.fillStyle = style.accent; ctx.fill();
    ctx.fillStyle = SP.relativeLuminance(style.accent) > 0.34 ? '#101114' : '#ffffff';
    ctx.font = `800 24px ${fonts.display}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const initials = String(d.author || 'A').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    ctx.fillText(initials, avX, avY + 1);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    ctx.font = `700 26px ${fonts.body}`; ctx.fillStyle = style.ink;
    ctx.fillText(d.author || 'Alex Rivera', x + 112, y + 60);
    ctx.font = `500 20px ${fonts.mono}`; ctx.fillStyle = style.muted;
    ctx.fillText(`${d.handle || '@user'} · ${d.time || '2h ago'}`, x + 112, y + 88);

    // Body copy with highlight swipe
    const bSz = L.portrait ? 38 : 38;
    ctx.font = `500 ${bSz}px ${fonts.body}`;
    const lines = SP.wrapLines(ctx, d.text || sc.say, cw - 92, 4);
    const needle = String(d.highlight || '').toLowerCase();
    lines.forEach((ln, i) => {
      const ly = y + 168 + i * (bSz * 1.35);
      if (needle && ln.toLowerCase().includes(needle) && trig > 0.04) {
        const hit = ln.toLowerCase().indexOf(needle);
        SP.drawHighlighterSwipe(ctx, x + 46 + ctx.measureText(ln.slice(0, hit)).width, ly - bSz * 0.8, ctx.measureText(ln.slice(hit, hit + needle.length)).width + 8, bSz * 1.05, style.accent, trig);
      }
      ctx.fillStyle = style.ink; ctx.fillText(ln, x + 46, ly);
    });

    // Footer divider & metrics
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 46, y + ch - 76); ctx.lineTo(x + cw - 46, y + ch - 76); ctx.stroke();
    ctx.font = `700 18px ${fonts.mono}`; ctx.fillStyle = style.muted;
    ctx.fillText(String(d.metrics || '').toUpperCase(), x + 46, y + ch - 36);
    ctx.textAlign = 'right'; ctx.fillStyle = style.accent;
    ctx.fillText(String(d.platform || 'POST').toUpperCase(), x + cw - 46, y + ch - 36);
    ctx.restore();
  }

  // ---- NEW 18. SPLIT SLIDER (Before/After vertical wipe with handle) ----
  function drawSplitSlider(ctx, sc, grammar, style, fonts, L, u, trig) {
    const d = sc.data;
    const sweep = 0.82 - SP.easeInOutCubic(SP.clamp(u * 0.7 + trig * 0.3, 0, 1)) * 0.64;
    const splitX = L.W * sweep;
    const beforeBg = '#151821', afterBg = style.accent;
    const afterFg = SP.relativeLuminance(afterBg) > 0.34 ? '#101114' : '#ffffff';

    ctx.save();
    // Draw AFTER layer full screen
    ctx.fillStyle = afterBg; ctx.fillRect(0, 0, L.W, L.H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 26px ${fonts.mono}`; ctx.fillStyle = afterFg; ctx.globalAlpha = 0.8;
    ctx.fillText(String(d.afterLabel || 'AFTER').toUpperCase(), L.W / 2, L.H * 0.33);
    ctx.globalAlpha = 1;
    SP.fitText(ctx, d.afterBig, L.W - 180, L.portrait ? 180 : 210, 72, fonts.display, 800, fonts.displayStyle);
    ctx.fillText(d.afterBig || '18 ms', L.W / 2, L.H * 0.5);
    ctx.font = `600 32px ${fonts.body}`; ctx.fillText(d.afterSub || '', L.W / 2, L.H * 0.64);

    // Clip and draw BEFORE layer on left of slider
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, splitX, L.H); ctx.clip();
    ctx.fillStyle = beforeBg; ctx.fillRect(0, 0, L.W, L.H);
    ctx.font = `700 26px ${fonts.mono}`; ctx.fillStyle = '#9aa4b6';
    ctx.fillText(String(d.beforeLabel || 'BEFORE').toUpperCase(), L.W / 2, L.H * 0.33);
    SP.fitText(ctx, d.beforeBig, L.W - 180, L.portrait ? 180 : 210, 72, fonts.display, 800, fonts.displayStyle);
    ctx.fillStyle = '#f5f7fb'; ctx.fillText(d.beforeBig || '148 ms', L.W / 2, L.H * 0.5);
    ctx.font = `600 32px ${fonts.body}`; ctx.fillStyle = '#9aa4b6'; ctx.fillText(d.beforeSub || '', L.W / 2, L.H * 0.64);
    ctx.restore();

    // Glowing vertical handle bar
    ctx.fillStyle = '#ffffff'; ctx.fillRect(splitX - 3, 0, 6, L.H);
    ctx.beginPath(); ctx.arc(splitX, L.H * 0.5, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#101114'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `800 22px ${fonts.mono}`;
    ctx.fillText('‹ ›', splitX, L.H * 0.5 + 1);
    drawBadgeStamp(ctx, L.W * 0.78, L.H * 0.74, d.badge, Object.assign({}, style, { accent: '#101114' }), fonts, trig, 0);
    ctx.restore();
  }

  // ---- 19. CUSTOM STAGE (48 Vector Icons + drag on canvas) ----
  function drawCustomStage(ctx, sc, grammar, style, fonts, L, u, trig, t, boil) {
    const d = sc.data;
    const actors = Array.isArray(d.actors) ? d.actors : [];
    const links = Array.isArray(d.links) ? d.links : [];
    const boxX = L.contentX, boxY = L.contentY + (L.portrait ? 40 : 28);
    const boxW = L.contentW, boxH = L.portrait ? 780 : 540;
    const byId = {}; lastActorHitboxes = [];
    const pxOf = (pct) => boxX + (pct / 100) * boxW, pyOf = (pct) => boxY + (SP.clamp(pct, 14, 80) / 100) * boxH;
    const grow = new Map(actors.map((a) => [a.id, L.portrait ? 1.2 : 1.9]));
    actors.forEach((a, i) => actors.slice(i + 1).forEach((b) => {
      const dx = Math.abs(pxOf(a.x) - pxOf(b.x)), dy = Math.abs(pyOf(a.y) - pyOf(b.y)), room = (a.size + b.size) * 0.56;
      if (dx >= room * 1.9 || dy >= room * 1.9 + 60) return;
      const fit = Math.max(1, Math.max(dx, dy - 60) / room);
      [a, b].forEach((k) => grow.set(k.id, Math.min(grow.get(k.id), fit)));
    }));
    actors.forEach((a) => { byId[a.id] = { a, cx: pxOf(a.x), cy: pyOf(a.y) }; });

    links.forEach((lk, i) => {
      const f = byId[lk.from], to = byId[lk.to]; if (!f || !to) return;
      const dx = to.cx - f.cx, dy = to.cy - f.cy, dist = Math.hypot(dx, dy) || 1;
      const padF = (f.a.size || 96) * grow.get(f.a.id) * 0.56, padT = (to.a.size || 96) * grow.get(to.a.id) * 0.6;
      const sx = dist > padF + padT + 16 ? f.cx + (dx / dist) * padF : f.cx;
      const sy = dist > padF + padT + 16 ? f.cy + (dy / dist) * padF : f.cy;
      const ex = dist > padF + padT + 16 ? to.cx - (dx / dist) * padT : to.cx;
      const ey = dist > padF + padT + 16 ? to.cy - (dy / dist) * padT : to.cy;
      SP.drawCurvedConnector(ctx, sx, sy, ex, ey, style.accent, SP.easeOutCubic(SP.clamp((u * 1.4 - i * 0.14), 0, 1)), {
        dashed: lk.dashed || grammar === 'whiteboard', thread: grammar === 'desk', arrow: grammar !== 'desk',
        pulse: true, pulseT: (t * 0.9 + i * 0.3) % 1, label: dist > 320 ? lk.label : '', labelBg: style.bg, font: fonts.mono,
      });
    });

    actors.forEach((a, i) => {
      const delay = Math.min(0.45, i * (0.42 / Math.max(1, actors.length)));
      const enter = SP.easeOutSpring(SP.clamp((u * 1.45 - delay), 0, 1)); if (enter <= 0.01) return;
      let cx = pxOf(a.x), cy = pyOf(a.y), scale = enter;
      if (a.enter === 'drop') cy -= (1 - enter) * 90;
      if (trig > 0.05) {
        if (a.onTrigger === 'pulse') scale *= 1 + Math.sin(trig * Math.PI * 2) * 0.12;
        if (a.onTrigger === 'shake') cx += Math.sin(t * 28 + i) * 7 * (1 - trig * 0.3);
        if (a.onTrigger === 'glow') scale *= 1 + 0.06 * SP.easeOutSpring(trig);
      }
      const color = a.tone === 'accent' ? style.accent : a.tone === 'ok' ? '#10b981' : a.tone === 'muted' ? style.stageMuted : style.stageInk;
      ctx.save();
      if (a.onTrigger === 'dim' && trig > 0.15) ctx.globalAlpha = 1 - 0.5 * trig;
      const sz = a.size * grow.get(a.id) * scale;
      SP.drawActorIcon(ctx, a.icon, cx, cy, sz, color, { rough: grammar === 'whiteboard', boil, seed: 100 + i * 11 });
      if (a.label) { ctx.font = `700 ${L.portrait ? 26 : 34}px ${fonts.body}`; ctx.fillStyle = color; ctx.textAlign = 'center'; const step = boxW / Math.max(2, actors.length) - 24; SP.wrapLines(ctx, a.label, Math.max(200, step), 2).forEach((ln, li) => ctx.fillText(ln, cx, cy + sz * 0.56 + (L.portrait ? 26 : 34) + li * (L.portrait ? 30 : 40))); }
      ctx.restore();
      lastActorHitboxes.push({ sceneId: sc.id, actorId: a.id, cx, cy, r: Math.max(40, (a.size || 88) * 0.62), boxX, boxY, boxW, boxH });
    });
    if (d.caption) { ctx.save(); ctx.fillStyle = style.stageMuted; ctx.textAlign = 'center'; SP.fitText(ctx, d.caption, L.W - 200, L.portrait ? 32 : 38, 24, fonts.body, 500); ctx.fillText(d.caption, L.W / 2, boxY + boxH + 14); ctx.restore(); }
  }

  // ---- 20. SPATIAL MAP ----
  function drawSpatialMap(ctx, sc, grammar, style, fonts, L, u, trig, t, boil) {
    const nodes = Array.isArray(sc.data.nodes) && sc.data.nodes.length ? sc.data.nodes : ['Start', 'Process', 'Result'];
    const n = nodes.length, isCardless = grammar === 'whiteboard';
    const x0 = L.contentX + 170, x1 = L.contentX + L.contentW - 170, yMid = L.contentY + L.contentH * 0.48;
    const pts = nodes.map((label, i) => ({ label, x: L.portrait ? L.W / 2 : x0 + (i / Math.max(1, n - 1)) * (x1 - x0), y: L.portrait ? L.contentY + 120 + (i / Math.max(1, n - 1)) * 660 : yMid + Math.sin(i * 1.4) * 72 }));
    const edgePt = (a, b, padExtra) => {
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      if (isCardless) {
        const rx = (L.portrait ? 124 : 176) + padExtra, ry = (L.portrait ? 58 : 84) + padExtra;
        return { x: a.x + ca * rx, y: a.y + sa * ry };
      }
      const hw = (L.portrait ? 134 : 174) + padExtra, hh = (L.portrait ? 56 : 78) + padExtra;
      const dist = Math.min(hw / Math.max(0.001, Math.abs(ca)), hh / Math.max(0.001, Math.abs(sa)));
      return { x: a.x + ca * dist, y: a.y + sa * dist };
    };
    pts.forEach((p, i) => {
      if (i < pts.length - 1) {
        const q = pts[i + 1];
        const s = edgePt(p, q, 0);
        const e = edgePt(q, p, 6);
        SP.drawCurvedConnector(ctx, s.x, s.y, e.x, e.y, style.accent, SP.easeOutCubic(SP.clamp(u * 1.4 - i * 0.2, 0, 1)), { dashed: isCardless, arrow: true, pulse: true, pulseT: (t * 0.8 + i * 0.25) % 1, sag: i % 2 ? 28 : -28 });
      }
    });
    pts.forEach((p, i) => {
      const lit = i <= Math.floor(SP.clamp(u * 0.8 + trig * 0.3, 0, 1) * n);
      ctx.save();
      if (isCardless) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, L.portrait ? 114 : 166, L.portrait ? 50 : 76, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = style.bg;
        ctx.fill();
        ctx.restore();
        SP.drawRoughCircle(ctx, p.x, p.y, L.portrait ? 118 : 170, L.portrait ? 54 : 80, lit ? style.accent : style.stageInk, 3.8, 1, 80 + i, boil);
        ctx.fillStyle = lit ? style.accent : style.stageInk;
      } else {
        SP.drawMediumCard(ctx, p.x - (L.portrait ? 130 : 170), p.y - (L.portrait ? 52 : 74), L.portrait ? 260 : 340, L.portrait ? 104 : 148, style, 80 + i, boil, { stroke: lit ? style.accent : undefined, noTape: true });
        ctx.fillStyle = style.ink;
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; SP.fitText(ctx, p.label, L.portrait ? 226 : 300, L.portrait ? 30 : 44, 22, fonts.display, 700, fonts.displayStyle); ctx.fillText(p.label, p.x, p.y + 2);
      ctx.restore();
    });
    drawBadgeStamp(ctx, L.W / 2, L.contentY + L.contentH - 60, sc.data.badge, style, fonts, trig, 0);
  }

  // ---- 21. FUNNEL BOTTLENECK ----
  function drawFunnelBottleneck(ctx, sc, grammar, style, fonts, L, u, trig, t, boil) {
    const d = sc.data, isCardless = grammar === 'whiteboard';
    const x = L.contentX, w = L.contentW, h = L.portrait ? 600 : 560, y = L.contentY + (L.contentH - h) / 2;
    const midY = y + h * 0.52, gateX = x + w * 0.52, funnelTop = midY - 48, funnelBot = midY + 48;
    ctx.save();
    if (!isCardless) SP.drawMediumCard(ctx, x, y, w, h, style, 62, boil);
    const railCol = isCardless ? style.stageInk : style.muted;
    ctx.strokeStyle = railCol; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 48, y + 96); ctx.lineTo(gateX - 18, funnelTop); ctx.moveTo(x + 48, y + h - 86); ctx.lineTo(gateX - 18, funnelBot); ctx.moveTo(gateX + 18, funnelTop); ctx.lineTo(x + w - 48, y + 96); ctx.moveTo(gateX + 18, funnelBot); ctx.lineTo(x + w - 48, y + h - 86); ctx.stroke();
    ctx.fillStyle = trig > 0.1 ? style.accent : railCol; ctx.fillRect(gateX - 11, y + 82, 22, funnelTop - (y + 82)); ctx.fillRect(gateX - 11, funnelBot, 22, (y + h - 72) - funnelBot);
    const rng = SP.mulberry32(2049);
    for (let i = 0; i < 20; i++) {
      const lane = (rng() - 0.5) * 1.4, cycle = ((t * (0.28 + rng() * 0.2)) + rng()) % 1;
      let px, py, col;
      if (i < 15) {
        const colIdx = i % 5, rowIdx = Math.floor(i / 5), jam = SP.easeOutCubic(SP.clamp(u * 0.9 + trig * 0.25, 0, 1));
        px = x + 88 + ((gateX - 50 - colIdx * 48) - (x + 88)) * jam + Math.sin(t * 5 + i) * 2.5 * trig;
        py = SP.clamp(midY + (rowIdx - 1.5) * 34 + lane * 4, midY - 60, midY + 60);
        col = colIdx <= 1 && trig > 0.2 ? style.accent : (isCardless ? style.stageInk : style.ink);
      } else { px = gateX + 42 + cycle * (x + w - 92 - (gateX + 42)); py = midY + lane * 14; col = isCardless ? style.stageMuted : style.muted; }
      ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    }
    ctx.font = `700 34px ${fonts.mono}`; ctx.fillStyle = isCardless ? style.stageMuted : style.muted; ctx.textAlign = 'left'; ctx.fillText(String(d.sourceLabel || 'Input').toUpperCase(), x + 48, y + 54);
    ctx.textAlign = 'center'; ctx.fillStyle = style.accent; ctx.fillText(String(d.gateLabel || 'Limit').toUpperCase(), gateX, y + 54);
    ctx.textAlign = 'right'; ctx.fillStyle = isCardless ? style.stageMuted : style.muted; ctx.fillText(String(d.outLabel || 'Out').toUpperCase(), x + w - 48, y + 54);
    drawBadgeStamp(ctx, gateX, y + h - 42, d.badge, style, fonts, trig, 0); ctx.restore();
  }

  // ---- 22. BALANCE SCALE ----
  function drawBalanceScale(ctx, sc, grammar, style, fonts, L, u, trig, t, boil) {
    const d = sc.data, cx = L.W / 2, cy = L.contentY + L.contentH * (L.portrait ? 0.5 : 0.66), beamLen = L.portrait ? L.contentW * 0.78 : Math.min(L.contentW * 0.72, 1080);
    const dir = d.tilt === 1 ? 1 : -1, ang = dir * 0.165 * SP.easeOutSpring(trig) + Math.sin(t * 1.3) * 0.008;
    ctx.save(); ctx.fillStyle = style.stageMuted; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 54, cy + 100); ctx.lineTo(cx + 54, cy + 100); ctx.closePath(); ctx.fill(); ctx.fillRect(cx - 110, cy + 96, 220, 16);
    ctx.translate(cx, cy); ctx.rotate(ang); ctx.fillStyle = style.stageInk; SP.pathRoundRect(ctx, -beamLen / 2, -10, beamLen, 20, 10); ctx.fill();
    [{ ox: -beamLen / 2 + 44, label: d.leftLabel, w: d.leftWeight, heavy: dir < 0, seed: 11 }, { ox: beamLen / 2 - 44, label: d.rightLabel, w: d.rightWeight, heavy: dir > 0, seed: 22 }].forEach((p) => {
      ctx.save(); ctx.translate(p.ox, 0); ctx.rotate(-ang); ctx.strokeStyle = style.stageMuted; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -148); ctx.stroke();
      const pw = L.portrait ? 340 : 400, ph = 172;
      SP.drawMediumCard(ctx, -pw / 2, -148 - ph, pw, ph, style, p.seed, boil, { stroke: p.heavy && trig > 0.2 ? style.accent : undefined });
      ctx.textAlign = 'center'; ctx.fillStyle = p.heavy ? style.accent : style.muted; ctx.font = `700 30px ${fonts.mono}`; ctx.fillText(String(p.label).toUpperCase(), 0, -148 - ph + 52);
      SP.fitText(ctx, p.w, pw - 48, 64, 32, fonts.display, 700, fonts.displayStyle); ctx.fillStyle = style.ink; ctx.fillText(p.w, 0, -148 - 52); ctx.restore();
    });
    ctx.restore(); drawBadgeStamp(ctx, cx, cy + (L.portrait ? 206 : 128), d.badge, style, fonts, trig, 0);
  }

  function drawLamps(ctx, sc, style, fonts, L, u, trig) {
    const d = sc.data, n = d.total, cols = L.portrait ? Math.min(4, n) : (n > 6 ? Math.ceil(n / 2) : n), rows = Math.ceil(n / cols);
    const cell = Math.min(L.contentW / cols, (L.contentH - 150) / rows, 300), r = cell * 0.31, rgb = SP.hexToRgb(style.accent);
    const x0 = L.W / 2 - ((cols - 1) * cell) / 2, y0 = L.contentY + 60 + cell / 2;
    const gone = (n - d.left) * SP.clamp(u * 1.05, 0, 1);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const order = n - 1 - i, off = SP.clamp(gone - order, 0, 1), flick = off > 0 && off < 0.7 ? (Math.floor(off * 10) % 2 ? 0.25 : 0.9) : 1 - off;
      const x = x0 + (i % cols) * cell, y = y0 + Math.floor(i / cols) * cell, on = off <= 0 ? 1 : (off >= 1 ? 0 : flick);
      if (on > 0) {
        const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * (1.9 + 0.35 * trig));
        halo.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.55 * on})`); halo.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
        ctx.fillStyle = halo; ctx.fillRect(x - cell, y - cell, cell * 2, cell * 2);
      }
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
      body.addColorStop(0, on > 0.5 ? '#fff6df' : '#3a3f4b'); body.addColorStop(0.55, on > 0.5 ? style.accent : '#20242d'); body.addColorStop(1, on > 0.5 ? style.accent : '#14171e');
      ctx.fillStyle = body; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = on > 0.5 ? '#fff6df' : 'rgba(255,255,255,0.16)'; ctx.stroke();
    }
    const left = n - Math.floor(gone + 0.001), text = `${left} ${d.unit || ''} ${d.label || ''}`.trim();
    ctx.textAlign = 'center'; ctx.fillStyle = style.stageInk;
    SP.fitText(ctx, text, L.W - 220, L.portrait ? 52 : 64, 30, fonts.display, 700, fonts.displayStyle);
    ctx.fillText(text, L.W / 2, Math.min(L.captionY - 74, y0 + rows * cell - cell / 2 + 66));
    ctx.restore();
  }

  // ---- 23. METER DEPLETE ----
  function drawMeterDeplete(ctx, sc, grammar, style, fonts, L, u, trig) {
    if (sc.data.total >= 2) { drawLamps(ctx, sc, style, fonts, L, u, trig); return; }
    const d = sc.data, k = SP.easeOutCubic(SP.clamp(u * 0.65 + trig * 0.35, 0, 1)), pct = d.startPct + (d.endPct - d.startPct) * k;
    const cx = L.W / 2, cy = L.contentY + L.contentH * 0.48, rad = L.portrait ? 235 : 215;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI * 0.78, Math.PI * 2.22); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI * 0.78, Math.PI * 0.78 + (Math.PI * 1.44) * SP.clamp(pct / 100, 0.02, 1));
    ctx.strokeStyle = pct <= 22 ? style.accent : style.stageInk; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = pct <= 22 ? style.accent : style.stageInk; ctx.font = `800 ${L.portrait ? 120 : 136}px ${fonts.display}`;
    ctx.fillText(`${Math.round(pct)}%`, cx, cy - 10); ctx.font = `700 22px ${fonts.mono}`; ctx.fillStyle = style.stageMuted; ctx.fillText(String(d.label || '').toUpperCase(), cx, cy + 72);
    drawBadgeStamp(ctx, cx, cy + rad - 10, d.badge, style, fonts, trig, 0); ctx.restore();
  }

  // ---- NEW 24. TIMELINE SCROLL (Animated horizontal / vertical milestone track) ----
  function drawTimelineScroll(ctx, sc, grammar, style, fonts, L, u, trig) {
    const events = Array.isArray(sc.data.events) && sc.data.events.length ? sc.data.events.slice(0, 5) : [];
    const n = events.length;
    const drawP = SP.easeOutCubic(SP.clamp(u * 1.15 + trig * 0.25, 0, 1));

    ctx.save();
    if (L.portrait) {
      const spineX = L.contentX + 40;
      const y0 = L.contentY + 90, y1 = L.contentY + 860;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(spineX, y0); ctx.lineTo(spineX, y1); ctx.stroke();
      ctx.strokeStyle = style.accent;
      ctx.beginPath(); ctx.moveTo(spineX, y0); ctx.lineTo(spineX, y0 + (y1 - y0) * drawP); ctx.stroke();

      events.forEach((ev, i) => {
        const y = y0 + (i / Math.max(1, n - 1)) * (y1 - y0);
        const lit = drawP >= i / Math.max(1, n - 1) - 0.05;
        ctx.beginPath(); ctx.arc(spineX, y, ev.highlight && lit ? 18 : 13, 0, Math.PI * 2);
        ctx.fillStyle = lit ? style.accent : style.surface; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = style.stageInk; ctx.stroke();
        ctx.textAlign = 'left'; ctx.font = `800 34px ${fonts.display}`; ctx.fillStyle = ev.highlight ? style.accent : style.stageMuted;
        ctx.fillText(ev.date || '', spineX + 42, y - 48);
        ctx.textAlign = 'left'; ctx.font = `700 42px ${fonts.display}`; ctx.fillStyle = style.stageInk;
        ctx.fillText(ev.label || '', spineX + 42, y - 2);
        ctx.font = `500 28px ${fonts.body}`; ctx.fillStyle = style.stageMuted;
        SP.wrapLines(ctx, ev.sub, L.W - spineX - 110, 2).forEach((ln, li) => ctx.fillText(ln, spineX + 42, y + 38 + li * 36));
      });
    } else {
      const spineY = L.contentY + L.contentH * 0.48;
      const x0 = L.contentX + 90, x1 = L.contentX + L.contentW - 90;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x0, spineY); ctx.lineTo(x1, spineY); ctx.stroke();
      ctx.strokeStyle = style.accent;
      ctx.beginPath(); ctx.moveTo(x0, spineY); ctx.lineTo(x0 + (x1 - x0) * drawP, spineY); ctx.stroke();

      events.forEach((ev, i) => {
        const x = x0 + (i / Math.max(1, n - 1)) * (x1 - x0);
        const lit = drawP >= i / Math.max(1, n - 1) - 0.05;
        const above = i % 2 === 0;
        ctx.beginPath(); ctx.arc(x, spineY, ev.highlight && lit ? 20 : 13, 0, Math.PI * 2);
        ctx.fillStyle = lit ? style.accent : style.surface; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = style.stageInk; ctx.stroke();

        const colW = Math.min(480, (x1 - x0) / Math.max(1, n - 1) * (n > 2 ? 1.26 : 1)), edge = i === 0 ? 'left' : (i === n - 1 ? 'right' : 'center');
        const tx = edge === 'left' ? x - 20 : (edge === 'right' ? x + 20 : x);
        const show = SP.easeOutCubic(SP.clamp((drawP - i / Math.max(1, n - 1)) * 6 + 0.4, 0, 1));
        ctx.save(); ctx.globalAlpha *= show; ctx.translate(0, (above ? 1 : -1) * (1 - show) * 24);
        ctx.textAlign = edge; ctx.font = `400 34px ${fonts.body}`;
        const subs = SP.wrapLines(ctx, ev.sub, colW, 3), top = above ? spineY - 62 - subs.length * 42 - 108 : spineY + 66;
        ctx.fillStyle = ev.highlight ? style.accent : style.stageMuted; SP.fitText(ctx, ev.date || '', colW, 58, 30, fonts.display, 800, fonts.displayStyle); ctx.fillText(ev.date || '', tx, top + 44);
        ctx.fillStyle = style.stageInk; SP.fitText(ctx, ev.label, colW, 44, 28, fonts.display, 700, fonts.displayStyle); ctx.fillText(ev.label || '', tx, top + 98);
        ctx.font = `400 34px ${fonts.body}`; ctx.fillStyle = style.stageMuted;
        subs.forEach((ln, li) => ctx.fillText(ln, tx, top + 144 + li * 42));
        ctx.restore();
      });
    }
    ctx.restore();
  }

  // ---- NEW 25. RADAR MAP (Concentric radar sweep + global edge node arcs!) ----
  function drawRadarMap(ctx, sc, grammar, style, fonts, L, u, trig, t) {
    const d = sc.data;
    const nodes = Array.isArray(d.nodes) ? d.nodes : [];
    const boxX = L.contentX, boxY = L.contentY + (L.portrait ? 48 : 32);
    const boxW = L.contentW, boxH = L.portrait ? 740 : 520;
    const cx = boxX + boxW * 0.5, cy = boxY + boxH * 0.5;
    const maxR = Math.min(boxW, boxH) * 0.48;
    const rgb = SP.hexToRgb(style.accent);

    ctx.save();
    // Concentric radar rings & crosshairs
    [0.32, 0.64, 0.96].forEach((f) => {
      ctx.beginPath(); ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.22)`; ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.strokeStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},0.14)`;
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy); ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR); ctx.lineTo(cx, cy + maxR);
    ctx.stroke();

    // Rotating radar sweep wedge
    const sweepAng = (t * 1.15) % (Math.PI * 2);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(sweepAng);
    const sg = ctx.createRadialGradient(0, 0, 10, 0, 0, maxR);
    sg.addColorStop(0, `rgba(${rgb.r},${rgb.g},${rgb.b},0.05)`);
    sg.addColorStop(1, `rgba(${rgb.r},${rgb.g},${rgb.b},0.26)`);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, maxR, -0.55, 0); ctx.closePath();
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = style.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(maxR, 0); ctx.stroke();
    ctx.restore();

    // Center hub beacon
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fillStyle = style.accent; ctx.fill();
    ctx.font = `700 25px ${fonts.mono}`; ctx.fillStyle = style.stageInk; ctx.textAlign = 'center';
    ctx.fillText(String(d.hubLabel || 'ORIGIN').toUpperCase(), cx, cy + 46);

    // Curved data arcs & node latency pills
    nodes.forEach((n, i) => {
      const nx = boxX + (n.x / 100) * boxW, ny = boxY + (n.y / 100) * boxH;
      const prog = SP.easeOutCubic(SP.clamp((u * 1.3 - i * 0.12), 0, 1));
      SP.drawCurvedConnector(ctx, cx, cy, nx, ny, style.accent, prog, {
        dashed: !n.active, arrow: false, pulse: true, pulseT: (t * 0.9 + i * 0.21) % 1, sag: -38, lineWidth: n.active ? 3 : 2,
      });
      if (prog > 0.4) {
        ctx.beginPath(); ctx.arc(nx, ny, n.active && trig > 0.1 ? 12 : 9, 0, Math.PI * 2);
        ctx.fillStyle = n.active ? style.accent : style.stageInk; ctx.fill();
        const tag = n.ms ? `${n.label} · ${n.ms}` : n.label;
        ctx.font = `700 25px ${fonts.mono}`;
        const tw = ctx.measureText(tag).width + 20;
        SP.pathRoundRect(ctx, nx - tw / 2, ny - 56, tw, 40, 8);
        ctx.fillStyle = 'rgba(10,12,16,0.9)'; ctx.fill();
        ctx.strokeStyle = n.active ? style.accent : 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = n.active ? style.accent : '#f5f7fb'; ctx.textAlign = 'center'; ctx.fillText(tag, nx, ny - 27);
      }
    });
    drawBadgeStamp(ctx, L.W / 2, boxY + boxH + 14, d.badge, style, fonts, trig, 0);
    ctx.restore();
  }

  const FULL = { kinetic_slam: 0, counter_hero: 0, versus_split: 0, split_slider: 0 };
  const PORTRAIT_DROP = { ...FULL, quote_cutout: 200, chat_exchange: 260, search_bar_type: 220, bar_race: 240, line_chart: 200, bento_grid: 120, donut_split: 150, funnel_conversion: 220, spatial_map: 60, timeline_scroll: 100, meter_deplete: 90 };
  const GROW = { quote_cutout: 1.27, chat_exchange: 1.12, code_diff: 1.12, search_bar_type: 1.12, card_stack_3d: 1.14, donut_split: 1.28, funnel_conversion: 1.12, heatmap_matrix: 1.18, desk_collage: 1.28, social_card: 1.42, meter_deplete: 1.24, radar_map: 1.14 };

  function dispatchShot(ctx, sc, idx, total, grammar, style, fonts, L, u, trig, t, boil) {
    switch (sc.verb) {
      case 'kinetic_slam': drawKineticSlam(ctx, sc, idx, style, fonts, L, u, trig); break;
      case 'counter_hero': drawCounterHero(ctx, sc, style, fonts, L, u, trig); break;
      case 'versus_split': drawVersusSplit(ctx, sc, style, fonts, L, u, trig); break;
      case 'bento_grid': drawBentoGrid(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'code_diff': drawCodeDiff(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'search_bar_type': drawSearchBarType(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'card_stack_3d': drawCardStack3D(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'line_chart': drawLineChart(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'bar_race': drawBarRace(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'donut_split': drawDonutSplit(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'funnel_conversion': drawFunnelConversion(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'heatmap_matrix': drawHeatmapMatrix(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'chat_exchange': drawChatExchange(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'quote_cutout': drawQuoteCutout(ctx, sc, grammar, style, fonts, L, u, trig, boil); break;
      case 'device_spotlight': drawDeviceSpotlight(ctx, sc, grammar, style, fonts, L, u, trig, boil); break;
      case 'desk_collage': drawDeskCollage(ctx, sc, grammar, style, fonts, L, u, trig, boil); break;
      case 'social_card': drawSocialCard(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'split_slider': drawSplitSlider(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'custom_stage': drawCustomStage(ctx, sc, grammar, style, fonts, L, u, trig, t, boil); break;
      case 'spatial_map': drawSpatialMap(ctx, sc, grammar, style, fonts, L, u, trig, t, boil); break;
      case 'funnel_bottleneck': drawFunnelBottleneck(ctx, sc, grammar, style, fonts, L, u, trig, t, boil); break;
      case 'balance_scale': drawBalanceScale(ctx, sc, grammar, style, fonts, L, u, trig, t, boil); break;
      case 'meter_deplete': drawMeterDeplete(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'timeline_scroll': drawTimelineScroll(ctx, sc, grammar, style, fonts, L, u, trig); break;
      case 'radar_map': drawRadarMap(ctx, sc, grammar, style, fonts, L, u, trig, t); break;
      default: drawKineticSlam(ctx, sc, idx, style, fonts, L, u, trig); break;
    }
  }

  function renderSingleSceneLayer(ctx, project, scenes, activeIdx, tClamped, width, height) {
    const style = project.style || SP.DEFAULT_STYLES.kinetic;
    const grammar = SP.normalizeMedium(style.medium);
    const t = style.fpsFeel === 'stepped12' ? Math.floor(tClamped * 12) / 12 : tClamped;
    const boil = style.fpsFeel === 'stepped12' ? Math.floor(tClamped * 8) : Math.floor(tClamped * 3);
    const sc = scenes[activeIdx];
    const startSec = sc.startSec || 0, durSec = sc.durationSec || 5;
    const localT = Math.max(0, t - startSec);
    const u = SP.clamp(localT / Math.max(0.35, durSec * 0.65), 0, 1);
    const trigStart = sc.triggerTimeSec ?? (startSec + durSec * 0.45);
    const trig = SP.clamp((t - trigStart + 0.08) / 0.58, 0, 1);
    const L = getStageLayout(width, height), fonts = getFonts(style);

    if (sc.verb !== 'custom_stage') lastActorHitboxes = [];
    const camX = activeIdx * width * 0.42;
    const camY = Math.sin(t * 0.72) * 6;
    SP.drawStageBackground(ctx, style, t, width, height, camX, camY);

    if (grammar === 'desk' && activeIdx > 0) {
      SP.drawCurvedConnector(ctx, -40, height * 0.24, width * 0.12, height * 0.22, style.accent, 1, { thread: true, sag: 42, lineWidth: 3.5 });
    }

    const enterAlpha = SP.clamp((tClamped - startSec + 0.12) / 0.34, 0, 1);
    ctx.save();
    const breath = 1 + Math.sin(t * 0.85) * 0.005;
    ctx.translate(width / 2, height / 2 + camY * 0.3);
    ctx.scale(breath, breath);
    ctx.translate(-width / 2, -height / 2);
    drawGrammarTitle(ctx, sc, activeIdx, scenes.length, grammar, style, fonts, L, enterAlpha, t);
    const grow = L.portrait || (sc.verb === 'meter_deplete' && sc.data.total >= 2) ? 1 : (GROW[sc.verb] || 1);
    if (grow !== 1) { const my = L.contentY + L.contentH * 0.5; ctx.translate(width / 2, my + 14); ctx.scale(grow, grow); ctx.translate(-width / 2, -my); }
    if (L.portrait) ctx.translate(0, PORTRAIT_DROP[sc.verb] ?? 130);
    dispatchShot(ctx, sc, activeIdx, scenes.length, grammar, style, fonts, L, u, trig, t, boil);
    ctx.restore();
  }

  // ---- 8 TRUE 2-SCENE COMPOSITED TRANSITIONS ----
  function compositeTransition(ctx, bufA, bufB, width, height, transType, p, accent) {
    const e = SP.easeInOutCubic(p);
    ctx.save();
    if (transType === 'camera_glide') {
      ctx.drawImage(bufA, -width * e, 0);
      ctx.drawImage(bufB, width * (1 - e), 0);
    } else if (transType === 'zoom_through') {
      ctx.globalAlpha = 1 - e;
      const sA = 1 + e * 0.28;
      ctx.save(); ctx.translate(width / 2, height / 2); ctx.scale(sA, sA); ctx.drawImage(bufA, -width / 2, -height / 2); ctx.restore();
      ctx.globalAlpha = e;
      const sB = 0.86 + e * 0.14;
      ctx.save(); ctx.translate(width / 2, height / 2); ctx.scale(sB, sB); ctx.drawImage(bufB, -width / 2, -height / 2); ctx.restore();
    } else if (transType === 'shutter_slices') {
      const slices = 6, sw = width / slices;
      ctx.drawImage(bufA, 0, 0);
      for (let i = 0; i < slices; i++) {
        const sp = SP.easeOutCubic(SP.clamp((p * 1.4 - i * 0.08), 0, 1));
        if (sp <= 0.01) continue;
        const sh = height * sp;
        ctx.save(); ctx.beginPath(); ctx.rect(i * sw, i % 2 === 0 ? 0 : height - sh, sw + 1, sh); ctx.clip();
        ctx.drawImage(bufB, 0, 0); ctx.restore();
      }
    } else if (transType === 'iris_circle') {
      ctx.drawImage(bufA, 0, 0);
      const maxR = Math.hypot(width, height) * 0.62;
      ctx.save(); ctx.beginPath(); ctx.arc(width / 2, height / 2, Math.max(1, maxR * e), 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(bufB, 0, 0); ctx.restore();
      ctx.beginPath(); ctx.arc(width / 2, height / 2, Math.max(1, maxR * e), 0, Math.PI * 2);
      ctx.strokeStyle = accent; ctx.lineWidth = 8; ctx.stroke();
    } else if (transType === 'flip_3d') {
      if (e < 0.5) {
        const sx = Math.max(0.02, 1 - e * 2);
        ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, width, height);
        ctx.save(); ctx.translate(width / 2, height / 2); ctx.scale(sx, 1 - e * 0.14); ctx.drawImage(bufA, -width / 2, -height / 2); ctx.restore();
      } else {
        const sx = Math.max(0.02, (e - 0.5) * 2);
        ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, width, height);
        ctx.save(); ctx.translate(width / 2, height / 2); ctx.scale(sx, 1 - (1 - e) * 0.14); ctx.drawImage(bufB, -width / 2, -height / 2); ctx.restore();
      }
    } else if (transType === 'glitch_cut') {
      const bands = 10, bh = height / bands;
      const rng = SP.mulberry32(Math.floor(p * 30) * 19 + 7);
      ctx.drawImage(e < 0.5 ? bufA : bufB, 0, 0);
      for (let i = 0; i < bands; i++) {
        const useB = rng() < p;
        const shift = (rng() - 0.5) * (1 - Math.abs(p - 0.5) * 2) * 160;
        ctx.save(); ctx.beginPath(); ctx.rect(0, i * bh, width, bh + 1); ctx.clip();
        ctx.drawImage(useB ? bufB : bufA, shift, 0);
        if (rng() > 0.7) { ctx.fillStyle = accent; ctx.globalAlpha = 0.22; ctx.fillRect(0, i * bh, width, bh * 0.4); }
        ctx.restore();
      }
    } else {
      // ribbon_wipe (diagonal color block sweeping A -> B)
      const sk = height * 0.32;
      const edge = -sk - 120 + (width + sk * 2 + 240) * e;
      ctx.drawImage(bufA, 0, 0);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(edge, 0); ctx.lineTo(edge - sk, height); ctx.lineTo(0, height); ctx.closePath(); ctx.clip();
      ctx.drawImage(bufB, 0, 0); ctx.restore();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(edge - 46, 0); ctx.lineTo(edge + 46, 0); ctx.lineTo(edge - sk + 46, height); ctx.lineTo(edge - sk - 46, height); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawKineticCaptions(ctx, activeScene, t, style, fonts, L) {
    if (!activeScene || !Array.isArray(activeScene.words) || !activeScene.words.length) return;
    const words = activeScene.words;
    let wIdx = 0;
    for (let i = 0; i < words.length; i++) if (t >= words[i].start) wIdx = i;
    const chunkSize = L.portrait ? 4 : 7, cStart = Math.floor(wIdx / chunkSize) * chunkSize, chunk = words.slice(cStart, cStart + chunkSize);
    ctx.save();
    const fSize = L.portrait ? 46 : 40;
    ctx.font = `700 ${fSize}px ${fonts.body}`;
    const gap = ctx.measureText(' ').width, widths = chunk.map((w) => ctx.measureText(w.text).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chunk.length - 1);
    const pillW = Math.min(L.captionMaxW, totalW + 44), pillH = fSize + 22, cx = L.W / 2;
    ctx.fillStyle = 'rgba(10, 11, 14, 0.86)';
    SP.pathRoundRect(ctx, cx - pillW / 2, L.captionY - pillH / 2, pillW, pillH, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.4; ctx.stroke();
    let tx = cx - totalW / 2; ctx.textBaseline = 'middle';
    const trigClean = String(activeScene.triggerWord || '').toLowerCase().replace(/[^a-z0-9%$]/g, '');
    chunk.forEach((w, i) => {
      const hi = (t >= w.start && t <= w.end + 0.14) || (trigClean && w.text.toLowerCase().replace(/[^a-z0-9%$]/g, '') === trigClean);
      ctx.fillStyle = hi ? style.accent : '#f2f4f8'; ctx.fillText(w.text, tx, L.captionY + 1); tx += widths[i] + gap;
    });
    ctx.restore();
  }

  function renderStageFrame(ctx, project, rawT, width, height, opts) {
    const style = project.style || SP.DEFAULT_STYLES.kinetic;
    const scenes = project.scenes || [];
    if (!scenes.length) return;
    const totalDur = Math.max(0.1, project.totalDurationSec || scenes.reduce((s, x) => s + (x.durationSec || 5), 0));
    const tClamped = SP.clamp(rawT, 0, totalDur);
    const boil = style.fpsFeel === 'stepped12' ? Math.floor(tClamped * 8) : Math.floor(tClamped * 3);

    let activeIdx = 0;
    for (let i = 0; i < scenes.length; i++) if (tClamped >= (scenes[i].startSec || 0)) activeIdx = i;
    const sc = scenes[activeIdx];
    const startSec = sc.startSec || 0;
    const localCutT = tClamped - startSec;
    const cutMode = (sc.transition && sc.transition !== 'auto') ? sc.transition : (style.transition || 'ribbon_wipe');
    const transDur = cutMode === 'hard_cut' ? 0 : 0.38;

    if (activeIdx > 0 && transDur > 0 && localCutT >= 0 && localCutT < transDur) {
      const [bufA, bufB] = ensureTransBuffers(width, height);
      const ctxA = bufA.getContext('2d'), ctxB = bufB.getContext('2d');
      renderSingleSceneLayer(ctxA, project, scenes, activeIdx - 1, Math.max(0, startSec - 0.02), width, height);
      renderSingleSceneLayer(ctxB, project, scenes, activeIdx, tClamped, width, height);
      compositeTransition(ctx, bufA, bufB, width, height, cutMode, localCutT / transDur, style.accent);
    } else {
      renderSingleSceneLayer(ctx, project, scenes, activeIdx, tClamped, width, height);
    }

    const L = getStageLayout(width, height), fonts = getFonts(style);
    if (project.captions !== false) {
      const capL = style.finish === 'cinema_bars'
        ? Object.assign({}, L, { captionY: L.portrait ? height - 160 : height - 134 })
        : L;
      drawKineticCaptions(ctx, sc, tClamped, style, fonts, capL);
    }

    // Apply selected lens finish (baked into MP4!)
    SP.applyLensFinish(ctx, width, height, style.finish || 'clean', style, tClamped, boil);

    if (opts && opts.showSafeZones) {
      ctx.save(); ctx.strokeStyle = 'rgba(255, 90, 31, 0.58)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
      if (L.portrait) {
        ctx.fillStyle = 'rgba(255, 90, 31, 0.11)';
        ctx.fillRect(0, height - 290, width, 290); ctx.fillRect(width - 135, height * 0.42, 135, height * 0.44);
        ctx.strokeRect(56, 100, width - 190, height - 390);
        ctx.setLineDash([]); ctx.fillStyle = '#ff5a1f'; ctx.font = '700 22px ui-monospace, monospace'; ctx.fillText('SHORTS / TIKTOK UI SAFE ZONE', 74, height - 245);
      } else { ctx.strokeRect(width * 0.05, height * 0.05, width * 0.9, height * 0.9); }
      ctx.restore();
    }
  }

  function getLastSpotlightBounds() { return lastSpotlightBounds; }
  function getCustomStageHitAt(stageX, stageY) {
    for (let i = lastActorHitboxes.length - 1; i >= 0; i--) {
      const h = lastActorHitboxes[i];
      if (Math.hypot(stageX - h.cx, stageY - h.cy) <= h.r) return h;
    }
    return null;
  }

  SP.renderStageFrame = renderStageFrame;
  SP.getStageLayout = getStageLayout;
  SP.primeImage = primeImage;
  SP.getLastSpotlightBounds = getLastSpotlightBounds;
  SP.getCustomStageHitAt = getCustomStageHitAt;
})(window);
