/* ScenePrint v3 — 48 Built-In Vector Actor Icons & Spatial Connectors
 * Pure Canvas 2D geometry (zero external fetches, crisp at any DPR).
 * Supports clean vector strokes and deterministic rough chalk/ink wobble.
 */
(function (root) {
  'use strict';
  const SP = (root.ScenePrint = root.ScenePrint || {});

  const ACTORS = [
    'plane', 'seat', 'battery', 'snowflake', 'phone', 'laptop', 'browser', 'server',
    'database', 'cloud', 'lock', 'unlock', 'shield', 'key', 'bolt', 'flame',
    'clock', 'dollar', 'coin', 'wallet', 'user', 'users', 'brain', 'chat',
    'document', 'code', 'chart', 'gear', 'check', 'warning', 'cross', 'film',
    'rocket', 'star4', 'magnet', 'megaphone', 'trophy', 'target', 'compass', 'map_pin',
    'wifi', 'cpu', 'git_branch', 'terminal_box', 'eye', 'camera', 'mic', 'heart',
  ];

  function isEmoji(name) {
    return typeof name === 'string' && name.length <= 12 && /\p{Extended_Pictographic}/u.test(name);
  }

  function drawActorIcon(ctx, rawName, cx, cy, size, color, opts) {
    const o = opts || {};
    if (isEmoji(rawName)) {
      ctx.save();
      ctx.translate(cx, cy);
      if (o.rotation) ctx.rotate(o.rotation);
      ctx.font = `${Math.round(size * 0.8)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(rawName, 0, 0);
      ctx.restore();
      return;
    }
    const name = ACTORS.includes(rawName) ? rawName : 'document';
    const r = size * 0.42;
    const lw = Math.max(2.2, size * 0.068);
    const rough = Boolean(o.rough);
    const fillAlpha = o.fillAlpha ?? 0.14;

    ctx.save();
    ctx.translate(cx, cy);
    if (o.rotation) ctx.rotate(o.rotation);
    if (rough && o.boil) {
      const rng = SP.mulberry32((o.seed || 17) + (o.boil || 0) * 13);
      ctx.translate((rng() - 0.5) * 1.4, (rng() - 0.5) * 1.4);
    }

    const rgb = SP.hexToRgb(color);
    const softFill = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${fillAlpha})`;
    ctx.strokeStyle = color;
    ctx.fillStyle = softFill;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const strokeAndFill = (doFill = true) => {
      if (doFill) ctx.fill();
      ctx.stroke();
      if (rough) {
        // Subtle second chalk/ink pass
        ctx.save();
        ctx.globalAlpha *= 0.4;
        ctx.translate(1.4, -0.9);
        ctx.lineWidth = lw * 0.6;
        ctx.stroke();
        ctx.restore();
      }
    };

    const roundBox = (x, y, w, h, rad) => {
      ctx.beginPath();
      SP.pathRoundRect(ctx, x, y, w, h, rad);
      strokeAndFill(true);
    };

    switch (name) {
      case 'plane': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, 0);
        ctx.lineTo(-r * 0.25, -r * 0.14);
        ctx.lineTo(r * 0.12, -r * 0.92);
        ctx.lineTo(r * 0.36, -r * 0.92);
        ctx.lineTo(r * 0.18, -r * 0.14);
        ctx.lineTo(r * 0.78, -r * 0.12);
        ctx.lineTo(r * 0.98, 0);
        ctx.lineTo(r * 0.78, r * 0.12);
        ctx.lineTo(r * 0.18, r * 0.14);
        ctx.lineTo(r * 0.36, r * 0.92);
        ctx.lineTo(r * 0.12, r * 0.92);
        ctx.lineTo(-r * 0.25, r * 0.14);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'seat': {
        roundBox(-r * 0.58, -r * 0.72, r * 1.16, r * 0.92, r * 0.2);
        roundBox(-r * 0.72, r * 0.12, r * 1.44, r * 0.42, r * 0.14);
        ctx.beginPath();
        ctx.moveTo(-r * 0.48, r * 0.54); ctx.lineTo(-r * 0.48, r * 0.82);
        ctx.moveTo(r * 0.48, r * 0.54); ctx.lineTo(r * 0.48, r * 0.82);
        ctx.stroke();
        break;
      }
      case 'battery': {
        roundBox(-r * 0.92, -r * 0.52, r * 1.66, r * 1.04, r * 0.14);
        ctx.fillStyle = color;
        ctx.fillRect(r * 0.76, -r * 0.22, r * 0.22, r * 0.44);
        const level = SP.clamp(o.level ?? 0.35, 0.08, 1);
        ctx.fillRect(-r * 0.74, -r * 0.34, r * 1.3 * level, r * 0.68);
        break;
      }
      case 'snowflake': {
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.92);
          ctx.moveTo(-r * 0.22, -r * 0.56); ctx.lineTo(0, -r * 0.38); ctx.lineTo(r * 0.22, -r * 0.56);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'phone': {
        roundBox(-r * 0.54, -r * 0.92, r * 1.08, r * 1.84, r * 0.18);
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, -r * 0.68); ctx.lineTo(r * 0.2, -r * 0.68);
        ctx.moveTo(-r * 0.18, r * 0.68); ctx.lineTo(r * 0.18, r * 0.68);
        ctx.stroke();
        break;
      }
      case 'laptop': {
        roundBox(-r * 0.78, -r * 0.62, r * 1.56, r * 1.02, r * 0.1);
        ctx.beginPath();
        ctx.moveTo(-r * 1.02, r * 0.54); ctx.lineTo(r * 1.02, r * 0.54);
        ctx.lineTo(r * 0.88, r * 0.72); ctx.lineTo(-r * 0.88, r * 0.72);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'browser': {
        roundBox(-r * 0.95, -r * 0.74, r * 1.9, r * 1.48, r * 0.14);
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, -r * 0.34); ctx.lineTo(r * 0.95, -r * 0.34);
        ctx.stroke();
        ctx.fillStyle = color;
        [-0.7, -0.5, -0.3].forEach((dx) => {
          ctx.beginPath(); ctx.arc(r * dx, -r * 0.54, r * 0.06, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'server': {
        roundBox(-r * 0.82, -r * 0.78, r * 1.64, r * 0.46, r * 0.09);
        roundBox(-r * 0.82, -r * 0.23, r * 1.64, r * 0.46, r * 0.09);
        roundBox(-r * 0.82, r * 0.32, r * 1.64, r * 0.46, r * 0.09);
        ctx.fillStyle = color;
        [-0.55, 0, 0.55].forEach((dy) => {
          ctx.beginPath(); ctx.arc(r * 0.56, r * dy, r * 0.065, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'database': {
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.56, r * 0.72, r * 0.26, 0, 0, Math.PI * 2);
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.56); ctx.lineTo(-r * 0.72, r * 0.56);
        ctx.ellipse(0, r * 0.56, r * 0.72, r * 0.26, 0, Math.PI, 0, true);
        ctx.lineTo(r * 0.72, -r * 0.56);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.72, r * 0.24, 0, 0, Math.PI);
        ctx.stroke();
        break;
      }
      case 'cloud': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.62, r * 0.42);
        ctx.arc(-r * 0.48, r * 0.08, r * 0.36, Math.PI * 0.55, Math.PI * 1.48);
        ctx.arc(0, -r * 0.16, r * 0.46, Math.PI * 1.05, Math.PI * 1.92);
        ctx.arc(r * 0.52, r * 0.08, r * 0.34, Math.PI * 1.45, Math.PI * 0.48);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'lock': {
        roundBox(-r * 0.64, -r * 0.08, r * 1.28, r * 0.92, r * 0.14);
        ctx.beginPath();
        ctx.arc(0, -r * 0.08, r * 0.42, Math.PI, 0, false);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(0, r * 0.36, r * 0.12, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'unlock': {
        roundBox(-r * 0.64, -r * 0.08, r * 1.28, r * 0.92, r * 0.14);
        ctx.beginPath();
        ctx.arc(-r * 0.12, -r * 0.28, r * 0.42, Math.PI, Math.PI * 1.9, false);
        ctx.stroke();
        break;
      }
      case 'shield': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.lineTo(r * 0.74, -r * 0.58);
        ctx.lineTo(r * 0.68, r * 0.1);
        ctx.quadraticCurveTo(r * 0.52, r * 0.66, 0, r * 0.92);
        ctx.quadraticCurveTo(-r * 0.52, r * 0.66, -r * 0.68, r * 0.1);
        ctx.lineTo(-r * 0.74, -r * 0.58);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'key': {
        ctx.beginPath(); ctx.arc(-r * 0.42, 0, r * 0.36, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.06, 0); ctx.lineTo(r * 0.9, 0);
        ctx.moveTo(r * 0.48, 0); ctx.lineTo(r * 0.48, r * 0.3);
        ctx.moveTo(r * 0.78, 0); ctx.lineTo(r * 0.78, r * 0.24);
        ctx.stroke();
        break;
      }
      case 'bolt': {
        ctx.beginPath();
        ctx.moveTo(r * 0.14, -r * 0.92);
        ctx.lineTo(-r * 0.58, r * 0.1);
        ctx.lineTo(-r * 0.02, r * 0.1);
        ctx.lineTo(-r * 0.18, r * 0.92);
        ctx.lineTo(r * 0.58, -r * 0.14);
        ctx.lineTo(r * 0.02, -r * 0.14);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'flame': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.1, r * 0.6, r * 0.5);
        ctx.arc(0, r * 0.35, r * 0.6, 0.2, Math.PI - 0.2, false);
        ctx.quadraticCurveTo(-r * 0.82, -r * 0.1, 0, -r * 0.9);
        strokeAndFill(true);
        break;
      }
      case 'clock': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.5);
        ctx.moveTo(0, 0); ctx.lineTo(r * 0.36, r * 0.22);
        ctx.stroke();
        break;
      }
      case 'dollar': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.54); ctx.lineTo(0, r * 0.54);
        ctx.moveTo(r * 0.28, -r * 0.28);
        ctx.bezierCurveTo(-r * 0.38, -r * 0.42, -r * 0.34, 0, 0, 0);
        ctx.bezierCurveTo(r * 0.34, 0, r * 0.38, r * 0.42, -r * 0.28, r * 0.28);
        ctx.stroke();
        break;
      }
      case 'coin': {
        ctx.beginPath(); ctx.ellipse(0, -r * 0.22, r * 0.72, r * 0.32, 0, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.72, r * 0.32, 0, 0, Math.PI); ctx.stroke();
        break;
      }
      case 'wallet': {
        roundBox(-r * 0.86, -r * 0.56, r * 1.72, r * 1.18, r * 0.14);
        roundBox(r * 0.18, -r * 0.16, r * 0.72, r * 0.38, r * 0.1);
        break;
      }
      case 'user': {
        ctx.beginPath(); ctx.arc(0, -r * 0.36, r * 0.36, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.arc(0, r * 0.78, r * 0.68, Math.PI * 1.12, Math.PI * 1.88, false);
        ctx.stroke();
        break;
      }
      case 'users': {
        ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.34, r * 0.28, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath(); ctx.arc(r * 0.34, -r * 0.24, r * 0.24, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.arc(-r * 0.3, r * 0.68, r * 0.52, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r * 0.34, r * 0.68, r * 0.42, Math.PI * 1.15, Math.PI * 1.88);
        ctx.stroke();
        break;
      }
      case 'brain': {
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.16, r * 0.42, Math.PI * 0.45, Math.PI * 1.78);
        ctx.arc(r * 0.32, -r * 0.16, r * 0.42, Math.PI * 1.22, Math.PI * 0.55);
        ctx.lineTo(0, r * 0.62);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(0, r * 0.56); ctx.stroke();
        break;
      }
      case 'chat': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.84, -r * 0.62);
        ctx.lineTo(r * 0.84, -r * 0.62);
        ctx.lineTo(r * 0.84, r * 0.32);
        ctx.lineTo(-r * 0.18, r * 0.32);
        ctx.lineTo(-r * 0.58, r * 0.72);
        ctx.lineTo(-r * 0.58, r * 0.32);
        ctx.lineTo(-r * 0.84, r * 0.32);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'document': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.62, -r * 0.84);
        ctx.lineTo(r * 0.24, -r * 0.84);
        ctx.lineTo(r * 0.64, -r * 0.44);
        ctx.lineTo(r * 0.64, r * 0.84);
        ctx.lineTo(-r * 0.62, r * 0.84);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.1); ctx.lineTo(r * 0.36, -r * 0.1);
        ctx.moveTo(-r * 0.34, r * 0.22); ctx.lineTo(r * 0.36, r * 0.22);
        ctx.moveTo(-r * 0.34, r * 0.54); ctx.lineTo(r * 0.16, r * 0.54);
        ctx.stroke();
        break;
      }
      case 'code': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, -r * 0.42); ctx.lineTo(-r * 0.82, 0); ctx.lineTo(-r * 0.38, r * 0.42);
        ctx.moveTo(r * 0.38, -r * 0.42); ctx.lineTo(r * 0.82, 0); ctx.lineTo(r * 0.38, r * 0.42);
        ctx.moveTo(r * 0.14, -r * 0.56); ctx.lineTo(-r * 0.14, r * 0.56);
        ctx.stroke();
        break;
      }
      case 'chart': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.84, r * 0.66); ctx.lineTo(r * 0.84, r * 0.66);
        ctx.moveTo(-r * 0.6, r * 0.66); ctx.lineTo(-r * 0.6, r * 0.16);
        ctx.moveTo(-r * 0.1, r * 0.66); ctx.lineTo(-r * 0.1, -r * 0.28);
        ctx.moveTo(r * 0.42, r * 0.66); ctx.lineTo(r * 0.42, -r * 0.66);
        ctx.stroke();
        break;
      }
      case 'gear': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2); strokeAndFill(true);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54);
          ctx.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
          ctx.stroke();
        }
        break;
      }
      case 'check': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, r * 0.02); ctx.lineTo(-r * 0.08, r * 0.34); ctx.lineTo(r * 0.42, -r * 0.28);
        ctx.stroke();
        break;
      }
      case 'warning': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.84);
        ctx.lineTo(r * 0.86, r * 0.7);
        ctx.lineTo(-r * 0.86, r * 0.7);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.22); ctx.lineTo(0, r * 0.24);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(0, r * 0.46, r * 0.08, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'cross': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.34); ctx.lineTo(r * 0.34, r * 0.34);
        ctx.moveTo(r * 0.34, -r * 0.34); ctx.lineTo(-r * 0.34, r * 0.34);
        ctx.stroke();
        break;
      }
      case 'film': {
        roundBox(-r * 0.88, -r * 0.68, r * 1.76, r * 1.36, r * 0.1);
        ctx.beginPath();
        ctx.moveTo(-r * 0.18, -r * 0.28); ctx.lineTo(r * 0.32, 0); ctx.lineTo(-r * 0.18, r * 0.28);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'rocket': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.94);
        ctx.quadraticCurveTo(r * 0.46, -r * 0.32, r * 0.38, r * 0.46);
        ctx.lineTo(-r * 0.38, r * 0.46);
        ctx.quadraticCurveTo(-r * 0.46, -r * 0.32, 0, -r * 0.94);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, r * 0.12); ctx.lineTo(-r * 0.72, r * 0.56); ctx.lineTo(-r * 0.36, r * 0.46);
        ctx.moveTo(r * 0.38, r * 0.12); ctx.lineTo(r * 0.72, r * 0.56); ctx.lineTo(r * 0.36, r * 0.46);
        ctx.moveTo(-r * 0.18, r * 0.66); ctx.lineTo(0, r * 0.94); ctx.lineTo(r * 0.18, r * 0.66);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -r * 0.16, r * 0.16, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case 'star4': {
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.94);
        ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r * 0.94, 0);
        ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r * 0.94);
        ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r * 0.94, 0);
        ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r * 0.94);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
      case 'magnet': {
        ctx.beginPath();
        ctx.arc(0, r * 0.08, r * 0.66, Math.PI, 0, false);
        ctx.lineTo(r * 0.66, -r * 0.76); ctx.lineTo(r * 0.34, -r * 0.76); ctx.lineTo(r * 0.34, r * 0.08);
        ctx.arc(0, r * 0.08, r * 0.34, 0, Math.PI, true);
        ctx.lineTo(-r * 0.34, -r * 0.76); ctx.lineTo(-r * 0.66, -r * 0.76);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.66, -r * 0.42); ctx.lineTo(-r * 0.34, -r * 0.42);
        ctx.moveTo(r * 0.34, -r * 0.42); ctx.lineTo(r * 0.66, -r * 0.42);
        ctx.stroke();
        break;
      }
      case 'megaphone': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.76, -r * 0.22);
        ctx.lineTo(r * 0.62, -r * 0.72);
        ctx.lineTo(r * 0.62, r * 0.56);
        ctx.lineTo(-r * 0.76, r * 0.18);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.46, r * 0.26); ctx.lineTo(-r * 0.34, r * 0.78); ctx.lineTo(-r * 0.08, r * 0.78); ctx.lineTo(-r * 0.2, r * 0.33);
        ctx.moveTo(r * 0.78, -r * 0.26); ctx.lineTo(r * 0.94, -r * 0.4);
        ctx.moveTo(r * 0.8, -r * 0.04); ctx.lineTo(r * 0.96, -r * 0.04);
        ctx.stroke();
        break;
      }
      case 'trophy': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, -r * 0.76); ctx.lineTo(r * 0.52, -r * 0.76);
        ctx.lineTo(r * 0.38, r * 0.06);
        ctx.quadraticCurveTo(0, r * 0.34, -r * 0.38, r * 0.06);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath();
        ctx.arc(-r * 0.54, -r * 0.38, r * 0.24, Math.PI * 0.5, Math.PI * 1.5);
        ctx.moveTo(r * 0.52, -r * 0.62);
        ctx.arc(r * 0.54, -r * 0.38, r * 0.24, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.moveTo(0, r * 0.22); ctx.lineTo(0, r * 0.64);
        ctx.moveTo(-r * 0.44, r * 0.68); ctx.lineTo(r * 0.44, r * 0.68);
        ctx.stroke();
        break;
      }
      case 'target': {
        [0.86, 0.54, 0.24].forEach((f, idx) => {
          ctx.beginPath(); ctx.arc(0, 0, r * f, 0, Math.PI * 2);
          strokeAndFill(idx === 0);
        });
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'compass': {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(r * 0.34, -r * 0.42);
        ctx.lineTo(r * 0.12, r * 0.12);
        ctx.lineTo(-r * 0.34, r * 0.42);
        ctx.lineTo(-r * 0.12, -r * 0.12);
        ctx.closePath();
        ctx.fillStyle = color; ctx.fill(); ctx.stroke();
        break;
      }
      case 'map_pin': {
        ctx.beginPath();
        ctx.moveTo(0, r * 0.9);
        ctx.bezierCurveTo(-r * 0.72, r * 0.18, -r * 0.68, -r * 0.82, 0, -r * 0.82);
        ctx.bezierCurveTo(r * 0.68, -r * 0.82, r * 0.72, r * 0.18, 0, r * 0.9);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.26, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case 'wifi': {
        [0.84, 0.54, 0.26].forEach((f) => {
          ctx.beginPath();
          ctx.arc(0, r * 0.46, r * f * 1.15, Math.PI * 1.24, Math.PI * 1.76);
          ctx.stroke();
        });
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(0, r * 0.58, r * 0.12, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'cpu': {
        roundBox(-r * 0.52, -r * 0.52, r * 1.04, r * 1.04, r * 0.12);
        roundBox(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48, r * 0.06);
        [-0.32, 0, 0.32].forEach((p) => {
          ctx.beginPath();
          ctx.moveTo(r * p, -r * 0.52); ctx.lineTo(r * p, -r * 0.82);
          ctx.moveTo(r * p, r * 0.52); ctx.lineTo(r * p, r * 0.82);
          ctx.moveTo(-r * 0.52, r * p); ctx.lineTo(-r * 0.82, r * p);
          ctx.moveTo(r * 0.52, r * p); ctx.lineTo(r * 0.82, r * p);
          ctx.stroke();
        });
        break;
      }
      case 'git_branch': {
        ctx.beginPath();
        ctx.arc(-r * 0.42, -r * 0.54, r * 0.18, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.arc(-r * 0.42, r * 0.54, r * 0.18, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.arc(r * 0.44, -r * 0.22, r * 0.18, 0, Math.PI * 2); strokeAndFill(true);
        ctx.beginPath();
        ctx.moveTo(-r * 0.42, -r * 0.36); ctx.lineTo(-r * 0.42, r * 0.36);
        ctx.moveTo(-r * 0.42, r * 0.36);
        ctx.bezierCurveTo(-r * 0.42, 0, r * 0.44, r * 0.22, r * 0.44, -r * 0.04);
        ctx.stroke();
        break;
      }
      case 'terminal_box': {
        roundBox(-r * 0.88, -r * 0.68, r * 1.76, r * 1.36, r * 0.14);
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, -r * 0.28); ctx.lineTo(-r * 0.18, 0); ctx.lineTo(-r * 0.52, r * 0.28);
        ctx.moveTo(r * 0.04, r * 0.28); ctx.lineTo(r * 0.5, r * 0.28);
        ctx.stroke();
        break;
      }
      case 'eye': {
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, 0);
        ctx.quadraticCurveTo(0, -r * 0.82, r * 0.92, 0);
        ctx.quadraticCurveTo(0, r * 0.82, -r * 0.92, 0);
        ctx.closePath();
        strokeAndFill(true);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
        break;
      }
      case 'camera': {
        roundBox(-r * 0.86, -r * 0.46, r * 1.72, r * 1.12, r * 0.14);
        ctx.beginPath();
        ctx.moveTo(-r * 0.34, -r * 0.46); ctx.lineTo(-r * 0.2, -r * 0.72);
        ctx.lineTo(r * 0.2, -r * 0.72); ctx.lineTo(r * 0.34, -r * 0.46);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.34, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case 'mic': {
        roundBox(-r * 0.28, -r * 0.82, r * 0.56, r * 0.92, r * 0.28);
        ctx.beginPath();
        ctx.arc(0, -r * 0.1, r * 0.56, 0.15, Math.PI - 0.15, false);
        ctx.moveTo(0, r * 0.46); ctx.lineTo(0, r * 0.82);
        ctx.moveTo(-r * 0.34, r * 0.82); ctx.lineTo(r * 0.34, r * 0.82);
        ctx.stroke();
        break;
      }
      case 'heart': {
        ctx.beginPath();
        ctx.moveTo(0, r * 0.78);
        ctx.bezierCurveTo(-r * 0.96, r * 0.16, -r * 0.94, -r * 0.72, -r * 0.42, -r * 0.72);
        ctx.bezierCurveTo(-r * 0.14, -r * 0.72, 0, -r * 0.46, 0, -r * 0.38);
        ctx.bezierCurveTo(0, -r * 0.46, r * 0.14, -r * 0.72, r * 0.42, -r * 0.72);
        ctx.bezierCurveTo(r * 0.94, -r * 0.72, r * 0.96, r * 0.16, 0, r * 0.78);
        ctx.closePath();
        strokeAndFill(true);
        break;
      }
    }
    ctx.restore();
  }

  function drawCurvedConnector(ctx, x1, y1, x2, y2, color, progress, opts) {
    const o = opts || {};
    const p = SP.clamp(progress ?? 1, 0, 1);
    if (p <= 0.01) return;

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const sag = o.sag ?? (o.thread ? 46 : -28);
    const cx = midX + (o.curveX || 0);
    const cy = midY + sag;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = o.lineWidth || (o.thread ? 3.2 : 3.6);
    ctx.lineCap = 'round';
    if (o.dashed) ctx.setLineDash([12, 10]);

    const steps = 28;
    const end = Math.max(2, Math.floor(steps * p));
    ctx.beginPath();
    let tipX = x1, tipY = y1;
    let prevX = x1, prevY = y1;
    for (let i = 0; i <= end; i++) {
      const u = i / steps;
      const iu = 1 - u;
      const px = iu * iu * x1 + 2 * iu * u * cx + u * u * x2;
      const py = iu * iu * y1 + 2 * iu * u * cy + u * u * y2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      prevX = tipX; prevY = tipY;
      tipX = px; tipY = py;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (o.arrow && p > 0.15) {
      const ang = Math.atan2(tipY - prevY, tipX - prevX);
      ctx.beginPath();
      ctx.moveTo(tipX - Math.cos(ang - 0.5) * 14, tipY - Math.sin(ang - 0.5) * 14);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(tipX - Math.cos(ang + 0.5) * 14, tipY - Math.sin(ang + 0.5) * 14);
      ctx.stroke();
    }

    if (o.thread) {
      // Push-pin heads at both ends
      ctx.fillStyle = color;
      [[x1, y1], [x2, y2]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(px - 2, py - 2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = color;
      });
    }

    if (o.pulse && p > 0.85) {
      const u = o.pulseT ?? 0.5;
      const iu = 1 - u;
      const dx = iu * iu * x1 + 2 * iu * u * cx + u * u * x2;
      const dy = iu * iu * y1 + 2 * iu * u * cy + u * u * y2;
      ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
    }

    if (o.label && p > 0.55) {
      ctx.font = `700 18px ${o.font || 'ui-monospace, monospace'}`;
      const lw = ctx.measureText(o.label).width;
      const lx = (x1 + 2 * cx + x2) / 4;
      const ly = (y1 + 2 * cy + y2) / 4;
      ctx.fillStyle = o.labelBg || '#101217';
      ctx.fillRect(lx - lw / 2 - 8, ly - 15, lw + 16, 26);
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.label, lx, ly - 2);
    }
    ctx.restore();
  }

  SP.ACTORS = ACTORS;
  SP.drawActorIcon = drawActorIcon;
  SP.isEmoji = isEmoji;
  SP.drawCurvedConnector = drawCurvedConnector;
})(window);
