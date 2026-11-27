// Episode Cast Sheet for "He Waited 13 Years For A Haircut" (Stage 4 — Part A1/A2/A8 Fix)
// Lives strictly inside episodes/waited-13-years-haircut/cast/sheets/ — templates/vector2d_characters/ untouched.
// Loaded automatically by film.js when film.json specifies:
//   "puppet_pkg": ["cast", "../../templates/vector2d_characters/code"]
//   "cast": { "guy": { "puppet": "cast:haircut/guy_short", ... }, ... }
//
// Rules followed:
//   - Browser CACHE ES module safety: relative imports ONLY ('../char2d.mjs', '../hair_lib.mjs', '../grips.mjs').
//   - CAST_PERSONALITY.md exact outfits, body sizes, hair styles, and ONE fixed signature detail per character.
//   - ZERO sheet props from newdad/chef/scientist/soccermom/knitgran/backpack/jumprope.
//   - ZERO text-drawing meme faces: every spec defaults to `face: 'standard'` (calm kit face).
//   - ONE RED (#cf2e2e) strictly on the intact braid's elastic ties ONLY:
//       * red pens (#cf3434) in bartender/workShirt replaced with navy #263b66
//       * pink ties (#e8668a) in Kid B's pigtails replaced with bright yellow #f2c83b
//       * zero red clothing, hats, brooches, or accessories on any character.

import { INK, shade, tint, brush } from '../char2d.mjs';
import { withHair, headEdge } from '../hair_lib.mjs';
import { wrapFist } from '../grips.mjs';

export const TITLE = 'He Waited 13 Years For A Haircut — Episode Cast';

export const GUY_HAIR_COL = '#2a222b';
export const GUY_OUTFIT = 'hoodieZip';
export const GUY_OUTFIT_PAL = { a: '#257c7a', b: '#f4f2ec', c: '#2e3440' };
export const BRAID_TIE_RED = '#cf2e2e';   // The ONE RED hero accent (LOOK_BIBLE.md sec 2)

const f = v => (+v).toFixed(1);
let UID = 0;
const nid = p => p + '_hc_' + (UID++);

// Replace any default crimson/pink accent from library outfits/hair with safe non-red colour
const scrubRed = (arr, repl = '#263b66') =>
  (arr || []).map(s => String(s).replace(/#cf3434|#c23b2f|#d8473c|#e8668a|#c8475a/gi, repl));

// =====================================================================================
// 1. APPROVED GUY HAIR GEOMETRY (7 stages, verbatim from hair_sheet_v3.png PASS)
// =====================================================================================
function crownEdge(a, top = 18, side = 12, p = 1.4, shape = 'rick') {
  const [x, y] = headEdge(a, shape);
  const l = Math.hypot(x, y) || 1;
  const t = Math.max(0, -Math.sin(a));
  const vol = side + (top - side) * Math.pow(t, p);
  return [x + (x / l) * vol, y + (y / l) * vol];
}

function makeHairTones(col) {
  return {
    top: tint(col, 0.28),
    mid: col,
    bot: shade(col, 0.78, 1),
    rim: tint(col, 0.38),
    lt:  tint(col, 0.48),
    lt2: tint(col, 0.34),
    ref: tint(col, 0.76),
    dk:  shade(col, 0.56, 1),
  };
}

function gradDef(id, y0, y1, T) {
  return (
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="${f(y1)}">` +
    `<stop offset="0" stop-color="${T.top}"/>` +
    `<stop offset="0.34" stop-color="${T.mid}"/>` +
    `<stop offset="1" stop-color="${T.bot}"/>` +
    `</linearGradient>`
  );
}

function buildLockHem(xR, xL, yBot, lockSpec, depthScale = 1) {
  const segs = [];
  const notches = [];
  const W = xR - xL;
  let curX = xR;
  let curY = yBot - 18 * depthScale;
  for (let i = 0; i < lockSpec.length; i++) {
    const lk = lockSpec[i];
    const tipX = xR - lk.tipU * W;
    const tipY = yBot + lk.tipDy * depthScale;
    const nextX = i < lockSpec.length - 1 ? (xR - lk.endU * W) : xL;
    const nextY = i < lockSpec.length - 1 ? (yBot - lk.notch * depthScale) : (yBot - 18 * depthScale);
    const c1x = curX + (tipX - curX) * 0.42 + (lk.curl || 0) * depthScale;
    const c1y = curY + (tipY - curY) * 0.65;
    const c2x = tipX + (nextX - tipX) * 0.52 - (lk.curl || 0) * 0.6 * depthScale;
    const c2y = tipY + (nextY - tipY) * 0.35;
    segs.push(`Q${f(c1x)},${f(c1y)} ${f(tipX)},${f(tipY)} Q${f(c2x)},${f(c2y)} ${f(nextX)},${f(nextY)}`);
    if (i < lockSpec.length - 1) notches.push({ x: nextX, y: nextY, u: lk.endU, deep: lk.notch });
    curX = nextX;
    curY = nextY;
  }
  return { hemD: segs.join(' '), notches };
}

const BACK_CONFIGS = {
  ears: {
    top: 20, side: 14, byBot: 404, wMid: 108, wBot: 96, depth: 1.0,
    locks: [
      { tipU: 0.08, tipDy: -4, endU: 0.19, notch: 18, curl: -4 },
      { tipU: 0.28, tipDy: 5,  endU: 0.40, notch: 14, curl: -2 },
      { tipU: 0.50, tipDy: 8,  endU: 0.61, notch: 14, curl:  0 },
      { tipU: 0.72, tipDy: 5,  endU: 0.82, notch: 16, curl:  2 },
      { tipU: 0.92, tipDy: -5, endU: 1.00, notch: 18, curl:  4 },
    ],
  },
  shoulders: {
    top: 18, side: 12, byBot: 496, wMid: 112, wBot: 114, depth: 1.35,
    locks: [
      { tipU: 0.07, tipDy: -4, endU: 0.17, notch: 26, curl: -4 },
      { tipU: 0.25, tipDy: 10, endU: 0.35, notch: 22, curl: -2 },
      { tipU: 0.43, tipDy: 14, endU: 0.51, notch: 28, curl:  0 },
      { tipU: 0.60, tipDy: 12, endU: 0.69, notch: 22, curl:  2 },
      { tipU: 0.77, tipDy: 7,  endU: 0.85, notch: 25, curl:  3 },
      { tipU: 0.93, tipDy: -5, endU: 1.00, notch: 20, curl:  4 },
    ],
  },
  waist: {
    top: 18, side: 12, byBot: 720, wMid: 114, wBot: 118, depth: 1.85,
    locks: [
      { tipU: 0.06, tipDy: -8, endU: 0.16, notch: 30, curl: -4 },
      { tipU: 0.23, tipDy: 8,  endU: 0.33, notch: 26, curl: -2 },
      { tipU: 0.41, tipDy: 16, endU: 0.50, notch: 44, curl: -1 },
      { tipU: 0.59, tipDy: 14, endU: 0.68, notch: 26, curl:  1 },
      { tipU: 0.77, tipDy: 7,  endU: 0.86, notch: 30, curl:  3 },
      { tipU: 0.94, tipDy: -9, endU: 1.00, notch: 22, curl:  4 },
    ],
  },
  knees: {
    top: 18, side: 12, byBot: 884, wMid: 115, wBot: 121, depth: 2.15,
    locks: [
      { tipU: 0.06, tipDy: -10, endU: 0.16, notch: 32, curl: -4 },
      { tipU: 0.23, tipDy: 9,   endU: 0.33, notch: 28, curl: -2 },
      { tipU: 0.41, tipDy: 16,  endU: 0.50, notch: 52, curl: -1 },
      { tipU: 0.59, tipDy: 15,  endU: 0.68, notch: 28, curl:  1 },
      { tipU: 0.77, tipDy: 8,   endU: 0.86, notch: 32, curl:  3 },
      { tipU: 0.94, tipDy: -10, endU: 1.00, notch: 24, curl:  4 },
    ],
  },
};

function drawBackUnifiedHair(H, stageKey) {
  const cfg = BACK_CONFIGS[stageKey];
  const K = 1.62;
  const lyBot = (cfg.byBot - H.hy) / K;
  const T = makeHairTones(GUY_HAIR_COL);
  const gid = nid('bg'), cid = nid('bc');
  const crownPts = [];
  const N = 40;
  for (let k = 0; k <= N; k++) crownPts.push(crownEdge(Math.PI + (Math.PI * k) / N, cfg.top, cfg.side, 1.4, 'rick'));
  const [lxL0, lyL0] = crownPts[0];
  const [lxR0, lyR0] = crownPts[crownPts.length - 1];
  const spanH = lyBot - lyR0;
  const xR = cfg.wBot, xL = -cfg.wBot;
  const { hemD, notches } = buildLockHem(xR, xL, lyBot, cfg.locks, cfg.depth);
  const crownD = 'M' + crownPts.map(p => `${f(p[0])},${f(p[1])}`).join(' L');
  const rightSideD = `C${f(lxR0 + 4)},${f(lyR0 + spanH * 0.28)} ${f(cfg.wMid + 3)},${f(lyR0 + spanH * 0.66)} ${f(xR)},${f(lyBot - 18 * cfg.depth)}`;
  const leftSideD = `C${f(-cfg.wMid - 3)},${f(lyL0 + spanH * 0.66)} ${f(lxL0 - 4)},${f(lyL0 + spanH * 0.28)} ${f(lxL0)},${f(lyL0)} Z`;
  const fullD = `${crownD} ${rightSideD} ${hemD} ${leftSideD}`;
  const rimPts = [];
  for (let k = 0; k <= 16; k++) {
    const [rx, ry] = crownEdge(Math.PI * (1.02 + 0.36 * (k / 16)), cfg.top - 5, cfg.side - 5, 1.4, 'rick');
    rimPts.push([rx + 4, ry + 4]);
  }
  const rimPath =
    `M${f(rimPts[rimPts.length - 1][0])},${f(rimPts[rimPts.length - 1][1])} ` +
    rimPts.slice(0, -1).reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ') +
    ` C${f(lxL0 + 7)},${f(lyL0 + spanH * 0.30)} ${f(-cfg.wMid + 7)},${f(lyL0 + spanH * 0.66)} ${f(xL + 9)},${f(lyBot - 22 * cfg.depth)}`;
  const yTopS = -94, yEndS = lyBot - 16 * cfg.depth, midY = (yTopS + yEndS) * 0.5;
  const streaks = [
    brush(-74, yTopS + 14, -84, midY - 10, -76, yEndS - 8, 9.5, { col: T.lt, tip: 0.14 }),
    brush(-46, yTopS + 8, -54, midY + 6, -48, yEndS - 4, 7.2, { col: T.lt2, tip: 0.14 }),
    brush(-68, yTopS + 2, -80, yTopS + (yEndS - yTopS) * 0.38, -78, yTopS + (yEndS - yTopS) * 0.72, 3.8, { col: T.ref, tip: 0.12 }),
    brush(-12, yTopS + 18, -16, midY + 12, -14, yEndS - 18, 4.8, { col: T.lt2, tip: 0.14 }),
    brush(34,  yTopS + 26, 30,  midY + 16, 32,  yEndS - 24, 4.2, { col: T.lt2, tip: 0.16 }),
  ];
  const dividers = [];
  for (const nt of notches) {
    const rise = stageKey === 'ears' ? 0.45 : (nt.deep >= 40 ? 0.52 : 0.44);
    const yStart = nt.y - spanH * rise, xStart = nt.x * 0.94;
    const xMid = (xStart + nt.x) * 0.5 + (nt.x < 0 ? -3 : 3), yMid = (yStart + nt.y) * 0.5;
    dividers.push(
      brush(xStart, yStart, xMid, yMid, nt.x, nt.y + 2, nt.deep >= 40 ? 6.4 : 5.2, { col: INK, tip: 0.08 }),
      brush(nt.x - 10, yStart + 18, xMid - 11, yMid + 14, nt.x - 8, nt.y + 12, 3.2, { col: T.lt2, tip: 0.14 })
    );
  }
  for (const frac of [-0.52, -0.18, 0.16, 0.50]) {
    const xa = frac * 84, xb = frac * cfg.wBot * 0.92;
    dividers.push(brush(xa, -76, (xa + xb) * 0.5 + (frac < 0 ? -4 : 4), midY, xb, lyBot - 30 * cfg.depth, 3.4, { col: T.dk, tip: 0.12 }));
  }
  const shadowSide = `<rect x="34" y="-128" width="${f(cfg.wBot + 40)}" height="${f(lyBot + 200)}" fill="#140d18" opacity="0.16"/>`;
  return [
    `<g transform="translate(${f(H.cx)},${f(H.hy)})">` +
    `<defs>${gradDef(gid, -118, lyBot + 16, T)}<clipPath id="${cid}"><path d="${fullD}"/></clipPath></defs>` +
    `<path d="${fullD}" fill="url(#${gid})" stroke="none"/>` +
    `<g clip-path="url(#${cid})">${shadowSide}<path d="${rimPath}" fill="none" stroke="${T.rim}" stroke-width="9" stroke-linecap="round" opacity="0.76"/>${streaks.join('')}${dividers.join('')}</g>` +
    `<path d="${fullD}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `</g>`,
  ];
}

const BEHIND_CONFIGS = {
  ears: {
    yBot: 382, wTop: 184, wMid: 176, wBot: 162, sideBackTop: 188, sideBackBot: 176, sideFront: 36, depth: 1.0,
    locks: [
      { tipU: 0.10, tipDy: -4, endU: 0.22, notch: 22, curl: -6 },
      { tipU: 0.34, tipDy: 8,  endU: 0.50, notch: 20, curl: -2 },
      { tipU: 0.66, tipDy: 8,  endU: 0.78, notch: 22, curl:  2 },
      { tipU: 0.90, tipDy: -4, endU: 1.00, notch: 18, curl:  6 },
    ],
    sideLocks: [
      { tipU: 0.18, tipDy: -4, endU: 0.36, notch: 20, curl:  4 },
      { tipU: 0.54, tipDy: 8,  endU: 0.72, notch: 22, curl:  2 },
      { tipU: 0.88, tipDy: 2,  endU: 1.00, notch: 16, curl: -4 },
    ],
  },
  shoulders: {
    yBot: 496, wTop: 184, wMid: 192, wBot: 196, sideBackTop: 190, sideBackBot: 204, sideFront: 42, depth: 1.4,
    locks: [
      { tipU: 0.08, tipDy: -4, endU: 0.18, notch: 32, curl: -6 },
      { tipU: 0.26, tipDy: 12, endU: 0.37, notch: 26, curl: -3 },
      { tipU: 0.50, tipDy: 14, endU: 0.63, notch: 26, curl:  0 },
      { tipU: 0.74, tipDy: 10, endU: 0.82, notch: 30, curl:  3 },
      { tipU: 0.92, tipDy: -5, endU: 1.00, notch: 22, curl:  6 },
    ],
    sideLocks: [
      { tipU: 0.14, tipDy: -4, endU: 0.30, notch: 26, curl:  5 },
      { tipU: 0.44, tipDy: 12, endU: 0.60, notch: 28, curl:  2 },
      { tipU: 0.75, tipDy: 10, endU: 0.88, notch: 24, curl: -2 },
      { tipU: 0.95, tipDy: -4, endU: 1.00, notch: 18, curl: -4 },
    ],
  },
  waist: {
    yBot: 720, wTop: 184, wMid: 200, wBot: 206, sideBackTop: 190, sideBackBot: 214, sideFront: 36, depth: 1.85,
    locks: [
      { tipU: 0.06, tipDy: -10, endU: 0.16, notch: 38, curl: -6 },
      { tipU: 0.23, tipDy: 10,  endU: 0.34, notch: 32, curl: -3 },
      { tipU: 0.42, tipDy: 18,  endU: 0.50, notch: 56, curl: -1 },
      { tipU: 0.58, tipDy: 16,  endU: 0.66, notch: 32, curl:  1 },
      { tipU: 0.77, tipDy: 9,   endU: 0.84, notch: 36, curl:  3 },
      { tipU: 0.94, tipDy: -10, endU: 1.00, notch: 26, curl:  6 },
    ],
    sideLocks: [
      { tipU: 0.14, tipDy: -6,  endU: 0.28, notch: 32, curl:  6 },
      { tipU: 0.40, tipDy: 12,  endU: 0.54, notch: 38, curl:  2 },
      { tipU: 0.68, tipDy: 16,  endU: 0.82, notch: 30, curl: -2 },
      { tipU: 0.93, tipDy: -4,  endU: 1.00, notch: 22, curl: -5 },
    ],
  },
  knees: {
    yBot: 884, wTop: 184, wMid: 204, wBot: 212, sideBackTop: 190, sideBackBot: 222, sideFront: 32, depth: 2.15,
    locks: [
      { tipU: 0.06, tipDy: -12, endU: 0.16, notch: 42, curl: -6 },
      { tipU: 0.23, tipDy: 12,  endU: 0.34, notch: 36, curl: -3 },
      { tipU: 0.42, tipDy: 20,  endU: 0.50, notch: 68, curl: -1 },
      { tipU: 0.58, tipDy: 18,  endU: 0.66, notch: 36, curl:  1 },
      { tipU: 0.77, tipDy: 10,  endU: 0.84, notch: 40, curl:  3 },
      { tipU: 0.94, tipDy: -12, endU: 1.00, notch: 28, curl:  6 },
    ],
    sideLocks: [
      { tipU: 0.14, tipDy: -8,  endU: 0.28, notch: 36, curl:  6 },
      { tipU: 0.40, tipDy: 14,  endU: 0.54, notch: 44, curl:  2 },
      { tipU: 0.68, tipDy: 18,  endU: 0.82, notch: 34, curl: -2 },
      { tipU: 0.93, tipDy: -6,  endU: 1.00, notch: 24, curl: -5 },
    ],
  },
};

function drawBehindCascade({ cx, bodyTop, view, dir = 1, defs }, stageKey) {
  if (view === 'back') return [];
  const cfg = BEHIND_CONFIGS[stageKey];
  const K = 1.62;
  const hy = bodyTop - 100 * K * 0.78;
  const yStart = hy - 8;
  const H = cfg.yBot - yStart;
  const T = makeHairTones(GUY_HAIR_COL);
  const gid = nid('cg'), cid = nid('cc');
  defs.push(gradDef(gid, yStart, cfg.yBot + 24, T));
  let fullD, notches, rimD, streaks = [], dividers = [], shadowRect;
  if (view === 'side') {
    const s = dir;
    const xFrontTop = cx - s * 8, xBackTop = cx - s * cfg.sideBackTop;
    const xFrontBot = cx - s * cfg.sideFront, xBackBot = cx - s * cfg.sideBackBot;
    const xBackMid = cx - s * ((cfg.sideBackTop + cfg.sideBackBot) * 0.5 + 8);
    const xFrontMid = cx - s * ((8 + cfg.sideFront) * 0.5);
    const { hemD, notches: ns } = buildLockHem(xFrontBot, xBackBot, cfg.yBot, cfg.sideLocks, cfg.depth);
    notches = ns;
    fullD =
      `M${f(xBackTop)},${f(yStart + 4)} L${f(xFrontTop)},${f(yStart + 18)} ` +
      `C${f(xFrontMid)},${f(yStart + H * 0.44)} ${f(xFrontBot + s * 6)},${f(yStart + H * 0.76)} ${f(xFrontBot)},${f(cfg.yBot - 18 * cfg.depth)} ` +
      `${hemD} C${f(xBackBot - s * 10)},${f(yStart + H * 0.72)} ${f(xBackMid - s * 8)},${f(yStart + H * 0.36)} ${f(xBackTop)},${f(yStart + 4)} Z`;
    rimD = `M${f(xBackTop + s * 14)},${f(yStart + 18)} C${f(xBackMid + s * 12)},${f(yStart + H * 0.42)} ${f(xBackBot + s * 14)},${f(yStart + H * 0.74)} ${f(xBackBot + s * 16)},${f(cfg.yBot - 24 * cfg.depth)}`;
    const lerpX = (u, t) => (xFrontTop + (xBackTop - xFrontTop) * u) * (1 - t) + (xFrontBot + (xBackBot - xFrontBot) * u) * t;
    streaks.push(
      brush(lerpX(0.46, 0.12), yStart + H * 0.12, lerpX(0.50, 0.52) - s * 10, yStart + H * 0.52, lerpX(0.48, 0.90), yStart + H * 0.90, 13.5, { col: T.lt, tip: 0.14 }),
      brush(lerpX(0.68, 0.14), yStart + H * 0.14, lerpX(0.72, 0.55) - s * 12, yStart + H * 0.55, lerpX(0.70, 0.92), yStart + H * 0.92, 9.2,  { col: T.lt2, tip: 0.14 }),
      brush(lerpX(0.42, 0.10), yStart + H * 0.10, lerpX(0.46, 0.42) - s * 6,  yStart + H * 0.42, lerpX(0.44, 0.76), yStart + H * 0.76, 5.0,  { col: T.ref, tip: 0.12 })
    );
    for (const nt of notches) {
      const yTopD = nt.y - H * (stageKey === 'ears' ? 0.48 : 0.50);
      dividers.push(
        brush(nt.x + s * 8, yTopD, nt.x + s * 2, (yTopD + nt.y) * 0.5, nt.x, nt.y + 3, 7.2, { col: INK, tip: 0.08 }),
        brush(nt.x + s * 18, yTopD + 22, nt.x + s * 14, (yTopD + nt.y) * 0.5 + 16, nt.x + s * 12, nt.y + 10, 4.4, { col: T.lt2, tip: 0.14 })
      );
    }
    shadowRect = `<rect x="${f(cx - (s > 0 ? 310 : -10))}" y="${f(yStart)}" width="120" height="${f(H + 80)}" fill="#140d18" opacity="0.16"/>`;
  } else {
    const shift = view === '34' ? -dir * 20 : 0;
    const x0 = cx + shift, xR = x0 + cfg.wBot, xL = x0 - cfg.wBot;
    const { hemD, notches: ns } = buildLockHem(xR, xL, cfg.yBot, cfg.locks, cfg.depth);
    notches = ns;
    fullD =
      `M${f(x0 - cfg.wTop)},${f(yStart + 10)} L${f(x0 + cfg.wTop)},${f(yStart + 10)} ` +
      `C${f(x0 + cfg.wMid + 6)},${f(yStart + H * 0.36)} ${f(xR + 6)},${f(yStart + H * 0.72)} ${f(xR)},${f(cfg.yBot - 18 * cfg.depth)} ` +
      `${hemD} C${f(xL - 6)},${f(yStart + H * 0.72)} ${f(x0 - cfg.wMid - 6)},${f(yStart + H * 0.36)} ${f(x0 - cfg.wTop)},${f(yStart + 10)} Z`;
    rimD = `M${f(x0 - cfg.wTop + 14)},${f(yStart + 24)} C${f(x0 - cfg.wMid + 12)},${f(yStart + H * 0.38)} ${f(xL + 14)},${f(yStart + H * 0.72)} ${f(xL + 15)},${f(cfg.yBot - 24 * cfg.depth)}`;
    const sxL1 = x0 - cfg.wMid * 0.78, sxL2 = x0 - cfg.wMid * 0.56, sxR1 = x0 + cfg.wMid * 0.68;
    streaks.push(
      brush(sxL1 + 8, yStart + H * 0.10, sxL1 - 8, yStart + H * 0.48, sxL1 - 2, yStart + H * 0.90, 14.0, { col: T.lt, tip: 0.14 }),
      brush(sxL2 + 4, yStart + H * 0.14, sxL2 - 6, yStart + H * 0.52, sxL2 - 2, yStart + H * 0.92, 9.5,  { col: T.lt2, tip: 0.14 }),
      brush(sxL1 - 6, yStart + H * 0.12, sxL1 - 14, yStart + H * 0.42, sxL1 - 10, yStart + H * 0.76, 5.2, { col: T.ref, tip: 0.12 }),
      brush(sxR1,     yStart + H * 0.18, sxR1 + 6, yStart + H * 0.54, sxR1 + 2, yStart + H * 0.88, 7.2,  { col: T.lt2, tip: 0.16 })
    );
    for (const nt of notches) {
      const rise = stageKey === 'ears' ? 0.50 : (nt.deep >= 50 ? 0.52 : 0.45);
      const yTopD = nt.y - H * rise, xTopD = x0 + (nt.x - x0) * 0.94;
      dividers.push(
        brush(xTopD, yTopD, (xTopD + nt.x) * 0.5 + (nt.x < x0 ? -4 : 4), (yTopD + nt.y) * 0.5, nt.x, nt.y + 3, nt.deep >= 50 ? 8.2 : 6.8, { col: INK, tip: 0.08 }),
        brush(nt.x - 14, yTopD + 24, nt.x - 16, (yTopD + nt.y) * 0.5 + 16, nt.x - 12, nt.y + 12, 4.4, { col: T.lt2, tip: 0.14 })
      );
    }
    for (const frac of [-0.72, -0.44, 0.44, 0.72]) {
      const xa = x0 + frac * cfg.wTop * 0.90, xb = x0 + frac * cfg.wBot * 0.90;
      dividers.push(brush(xa, yStart + H * 0.14, (xa + xb) * 0.5 + (frac < 0 ? -6 : 6), yStart + H * 0.52, xb, cfg.yBot - 32 * cfg.depth, 4.6, { col: T.dk, tip: 0.12 }));
    }
    shadowRect = `<rect x="${f(x0 + cfg.wMid * 0.34)}" y="${f(yStart)}" width="${f(cfg.wBot + 80)}" height="${f(H + 80)}" fill="#140d18" opacity="0.16"/>`;
  }
  defs.push(`<clipPath id="${cid}"><path d="${fullD}"/></clipPath>`);
  return [
    `<path d="${fullD}" fill="url(#${gid})" stroke="none"/>`,
    `<g clip-path="url(#${cid})">${shadowRect}<path d="${rimD}" fill="none" stroke="${T.rim}" stroke-width="12" stroke-linecap="round" opacity="0.76"/>${streaks.join('')}${dividers.join('')}</g>`,
    `<path d="${fullD}" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`,
  ];
}

function drawBraidColumn(bx, yTieTop, yTieBot, yTipEnd, sc, gid, T) {
  const out = [];
  const segs = 11, braidH = yTieBot - (yTieTop + 6 * sc), segStep = braidH / segs;
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1), cy = yTieTop + 16 * sc + i * segStep;
    const rx = 34 * sc * (1 - 0.36 * t), ry = segStep * 0.74, side = i % 2 ? 1 : -1;
    const cxLobe = bx + side * (11 * sc * (1 - 0.30 * t)), rot = side * 20;
    out.push(
      `<g transform="rotate(${f(rot)} ${f(cxLobe)} ${f(cy)})">` +
        `<ellipse cx="${f(cxLobe)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${gid})" stroke="${INK}" stroke-width="${f(8.2 * sc)}"/>` +
        brush(cxLobe - rx * 0.50, cy - ry * 0.38, cxLobe - rx * 0.22, cy - ry * 0.04, cxLobe - rx * 0.02, cy + ry * 0.36, 6.5 * sc * (1 - 0.25 * t), { col: T.lt, tip: 0.16 }) +
        brush(cxLobe - rx * 0.54, cy - ry * 0.24, cxLobe - rx * 0.34, cy - ry * 0.02, cxLobe - rx * 0.22, cy + ry * 0.22, 3.0 * sc * (1 - 0.25 * t), { col: T.ref, tip: 0.12 }) +
        brush(cxLobe + rx * 0.18, cy - ry * 0.30, cxLobe + rx * 0.26, cy + ry * 0.05, cxLobe + rx * 0.12, cy + ry * 0.40, 3.4 * sc * (1 - 0.25 * t), { col: T.dk, tip: 0.12 }) +
      `</g>`
    );
  }
  out.push(
    `<path d="M${f(bx - 18 * sc)},${f(yTieBot + 2 * sc)} Q${f(bx - 30 * sc)},${f(yTieBot + 34 * sc)} ${f(bx - 14 * sc)},${f(yTipEnd - 10 * sc)} Q${f(bx - 8 * sc)},${f(yTieBot + 50 * sc)} ${f(bx - 2 * sc)},${f(yTipEnd)} Q${f(bx + 10 * sc)},${f(yTieBot + 50 * sc)} ${f(bx + 16 * sc)},${f(yTipEnd - 12 * sc)} Q${f(bx + 28 * sc)},${f(yTieBot + 32 * sc)} ${f(bx + 18 * sc)},${f(yTieBot + 2 * sc)} Z" fill="url(#${gid})" stroke="${INK}" stroke-width="${f(8 * sc)}" stroke-linejoin="round"/>`,
    brush(bx - 11 * sc, yTieBot + 12 * sc, bx - 14 * sc, yTieBot + 36 * sc, bx - 8 * sc, yTipEnd - 14 * sc, 5.4 * sc, { col: T.lt, tip: 0.12 }),
    brush(bx + 1 * sc,  yTieBot + 14 * sc, bx + 0 * sc,  yTieBot + 40 * sc, bx - 1 * sc, yTipEnd - 8 * sc,  4.2 * sc, { col: T.lt2, tip: 0.12 })
  );
  const tieBand = (y, hw, hh) =>
    `<rect x="${f(bx - hw * sc)}" y="${f(y - (hh * sc) / 2)}" width="${f(hw * 2 * sc)}" height="${f(hh * sc)}" rx="${f((hh * sc) / 2)}" fill="${BRAID_TIE_RED}" stroke="${INK}" stroke-width="${f(5.5 * sc)}"/>` +
    `<path d="M${f(bx - hw * 0.62 * sc)},${f(y - hh * 0.16 * sc)} L${f(bx + hw * 0.22 * sc)},${f(y - hh * 0.16 * sc)}" stroke="#ff9c9c" stroke-width="${f(3.6 * sc)}" stroke-linecap="round"/>`;
  out.push(tieBand(yTieTop, 33, 18), tieBand(yTieBot, 23, 15));
  return out;
}

function drawBackBraidedHair(H) {
  const K = 1.62, sc = 1 / K;
  const lyTieTop = (352 - H.hy) / K, lyTieBot = (824 - H.hy) / K, lyTipEnd = (892 - H.hy) / K;
  const T = makeHairTones(GUY_HAIR_COL), gid = nid('kbg'), cid = nid('kbc');
  const crownPts = [];
  for (let k = 0; k <= 40; k++) crownPts.push(crownEdge(Math.PI + (Math.PI * k) / 40, 18, 12, 1.4, 'rick'));
  const [lxL0, lyL0] = crownPts[0], [lxR0, lyR0] = crownPts[crownPts.length - 1], neckW = 24 * sc;
  const crownD =
    'M' + crownPts.map(p => `${f(p[0])},${f(p[1])}`).join(' L') +
    ` C${f(lxR0 + 2)},${f(lyR0 + 42)} ${f(neckW + 26)},${f(lyTieTop - 16)} ${f(neckW)},${f(lyTieTop + 4)}` +
    ` L${f(-neckW)},${f(lyTieTop + 4)} C${f(-neckW - 26)},${f(lyTieTop - 16)} ${f(lxL0 - 2)},${f(lyL0 + 42)} ${f(lxL0)},${f(lyL0)} Z`;
  const gatherLines = [
    brush(-74, -56, -54, 18, -14, lyTieTop - 2, 6.2, { col: T.lt, tip: 0.14 }),
    brush(-46, -74, -34, 8,  -7,  lyTieTop - 4, 4.8, { col: T.lt2, tip: 0.14 }),
    brush(-68, -62, -52, 6,  -12, lyTieTop - 8, 2.8, { col: T.ref, tip: 0.12 }),
    brush(18,  -72, 14,  10,  4,  lyTieTop - 4, 3.6, { col: T.dk, tip: 0.12 }),
    brush(58,  -56, 44,  18,  12, lyTieTop - 2, 3.6, { col: T.dk, tip: 0.12 }),
  ];
  const braidParts = drawBraidColumn(0, lyTieTop, lyTieBot, lyTipEnd, sc, gid, T);
  return [
    `<g transform="translate(${f(H.cx)},${f(H.hy)})">` +
      `<defs>${gradDef(gid, -118, lyTipEnd + 10, T)}<clipPath id="${cid}"><path d="${crownD}"/></clipPath></defs>` +
      `<path d="${crownD}" fill="url(#${gid})" stroke="none"/>` +
      `<g clip-path="url(#${cid})"><rect x="28" y="-128" width="120" height="${f(lyTieTop + 160)}" fill="#140d18" opacity="0.16"/>${gatherLines.join('')}</g>` +
      `<path d="${crownD}" fill="none" stroke="${INK}" stroke-width="9.2" stroke-linejoin="round" stroke-linecap="round"/>` +
      braidParts.join('') +
    `</g>`,
  ];
}

function drawBehindBraidedHair({ cx, bodyTop, view, dir = 1, defs }) {
  if (view === 'back') return [];
  const K = 1.62, hy = bodyTop - 100 * K * 0.78, T = makeHairTones(GUY_HAIR_COL), gid = nid('kbg2');
  const yTieTop = view === 'side' ? 356 : 366, yTieBot = 824, yTipEnd = 892;
  defs.push(gradDef(gid, hy - 20, yTipEnd + 16, T));
  const bx = view === 'side' ? cx - dir * 138 : view === '34' ? cx - dir * 170 : cx + 178;
  const napeStartX = view === 'side' ? cx - dir * 112 : view === '34' ? cx - dir * 92 : cx + 96;
  const napeTopY = hy + 12;
  const neckD =
    `M${f(napeStartX - 32)},${f(napeTopY)} C${f(napeStartX - 18)},${f(napeTopY + 78)} ${f(bx - 32)},${f(yTieTop - 52)} ${f(bx - 26)},${f(yTieTop + 4)} ` +
    `L${f(bx + 26)},${f(yTieTop + 4)} C${f(bx + 30)},${f(yTieTop - 56)} ${f(napeStartX + 46)},${f(napeTopY + 64)} ${f(napeStartX + 42)},${f(napeTopY)} Z`;
  return [
    `<path d="${neckD}" fill="url(#${gid})" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`,
    brush(napeStartX, napeTopY + 18, (napeStartX + bx) * 0.5 - 8, (napeTopY + yTieTop) * 0.5, bx - 10, yTieTop - 8, 7.5, { col: T.lt, tip: 0.14 }),
    ...drawBraidColumn(bx, yTieTop, yTieBot, yTipEnd, 1.0, gid, T),
  ];
}

function drawHeldBraid(hx, hy, kn, defs) {
  const T = makeHairTones(GUY_HAIR_COL), gid = nid('brg');
  const yTuftTop = hy - 62, yTieTop = hy + 42, yTieBot = 924, yTipEnd = 996;
  defs.push(gradDef(gid, yTuftTop, yTipEnd, T));
  const out = [
    `<path d="M${f(hx - 24)},${f(hy - 4)} C${f(hx - 32)},${f(hy - 32)} ${f(hx - 18)},${f(yTuftTop + 6)} ${f(hx - 4)},${f(yTuftTop)} Q${f(hx + 6)},${f(yTuftTop + 8)} ${f(hx + 16)},${f(yTuftTop + 2)} C${f(hx + 28)},${f(hy - 28)} ${f(hx + 30)},${f(hy - 12)} ${f(hx + 24)},${f(hy - 4)} L${f(hx + 26)},${f(yTieTop)} L${f(hx - 26)},${f(yTieTop)} Z" fill="url(#${gid})" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>`,
    brush(hx - 13, yTuftTop + 12, hx - 16, hy - 22, hx - 14, yTieTop - 8, 6.2, { col: T.lt, tip: 0.14 }),
    brush(hx + 2,  yTuftTop + 14, hx + 4,  hy - 18, hx + 2,  yTieTop - 10, 4.0, { col: T.dk, tip: 0.12 }),
    ...drawBraidColumn(hx, yTieTop, yTieBot, yTipEnd, 1.0, gid, T),
    ...wrapFist(hx, hy, 27, 90, kn, INK),
  ];
  return out;
}

function makeGuySpec(stageKey) {
  let spec = {
    name: `guy_${stageKey}`,
    form: 'standard',
    size: 'standard',
    head: 'rick',
    face: 'standard',
    outfit: GUY_OUTFIT,
    outfitPal: GUY_OUTFIT_PAL,
  };
  if (stageKey === 'short' || stageKey === 'short_braid') {
    spec = withHair(spec, 'sidePart', { col: GUY_HAIR_COL });
  } else if (stageKey === 'knees_braided') {
    spec = withHair(spec, 'longStraight', {
      col: GUY_HAIR_COL,
      over: { top: 18, side: 12, sideIn: 78, sideLow: 42, drop: 30, bd: 42, napeY: 80, fr: [-44, -58, -70, -56, -44], long: null },
    });
    const prevHat = spec.hat;
    spec.hat = H => (H.view === 'back' ? drawBackBraidedHair(H) : (prevHat ? prevHat(H) : []));
    spec.dress = S => {
      S.behind = ctx => drawBehindBraidedHair(ctx);
      S.backOver = () => [];
    };
  } else if (stageKey === 'ears') {
    spec = withHair(spec, 'sidePart', {
      col: GUY_HAIR_COL,
      over: { top: 20, side: 14, sideIn: 78, sideLow: 46, drop: 36, bd: 44, napeY: 84, edge: { type: 'wavy', n: 5, len: 3.5 }, fr: [-44, -58, -68, -56, -44], long: null },
    });
    const prevHat = spec.hat;
    spec.hat = H => (H.view === 'back' ? drawBackUnifiedHair(H, 'ears') : (prevHat ? prevHat(H) : []));
    spec.dress = S => {
      S.behind = ctx => drawBehindCascade(ctx, 'ears');
      S.backOver = () => [];
    };
  } else {
    spec = withHair(spec, 'longStraight', {
      col: GUY_HAIR_COL,
      over: { top: 18, side: 12, sideIn: 80, sideLow: 44, drop: 34, bd: 44, napeY: 82, fr: [-44, -58, -72, -58, -44], long: null },
    });
    const prevHat = spec.hat;
    spec.hat = H => (H.view === 'back' ? drawBackUnifiedHair(H, stageKey) : (prevHat ? prevHat(H) : []));
    spec.dress = S => {
      S.behind = ctx => drawBehindCascade(ctx, stageKey);
      S.backOver = () => [];
    };
  }

  if (stageKey === 'short_braid') {
    spec.dress = S => {
      const top = S.bodyTop ?? 333, bot = S.bodyBot ?? 695, wB = S.wBot ?? 165.4;
      const shDx = 60 * (S.sizeK ?? 1.56), shY = top + 52, hdY = bot - 22, holdY = top + 135;
      S.arms = ({ cx, view, dir = 1 }) => {
        const arc = (sx, sy, hx, hy, bow) => ({
          d: `M${f(sx)},${f(sy)} Q${f((sx + hx) / 2 + bow)},${f((sy + hy) / 2 + 12)} ${f(hx)},${f(hy - 4)}`,
          hand: [hx, hy],
        });
        if (view === 'side') return { front: arc(cx + dir * 8, shY + 35, cx + dir * (wB * 0.82 + 52), holdY, -dir * 16) };
        if (view === '34') return {
          front: arc(cx - dir * shDx, shY + 35, cx - dir * 0.85 * wB, hdY, -dir * 0.2 * wB),
          back: arc(cx + dir * shDx, shY, cx + dir * (wB + 52), holdY, dir * 18),
        };
        if (view === 'back') return { front: [arc(cx - shDx, shY, cx - (wB + 52), holdY, -22), arc(cx + shDx, shY, cx + wB + 14, hdY, 22)] };
        return { front: [arc(cx - shDx, shY, cx - (wB + 14), hdY, -22), arc(cx + shDx, shY, cx + (wB + 52), holdY, 22)] };
      };
      S.props = ctx => drawHeldBraid(ctx.view === 'side' ? ctx.cx + (ctx.dir || 1) * (wB * 0.82 + 52) : ctx.cx + (ctx.view === '34' ? (ctx.dir || 1) : 1) * (wB + 52), holdY, ctx.dir || 1, ctx.defs);
      S.behind = ctx => (ctx.view === 'back' ? drawHeldBraid(ctx.cx - (wB + 52), holdY, -1, ctx.defs) : []);
    };
  }
  return spec;
}

// =====================================================================================
// 2. SIGNATURE DETAILS (CB_RULES sec 4 — ONE fixed signature detail per character)
// =====================================================================================
const bodyGeo = ctx => {
  const { cx, bodyTop: t, bodyBot: b, wB: w, side } = ctx;
  const H = b - t;
  const k = Math.max(0.75, Math.min(1.35, w / (side ? 83 : 104)));
  return { X: u => cx + u * w, Y: v => t + v * H, H, k, side };
};

// BARBER signature: wide black pocket comb sticking out of left breast pocket (u = +0.46)
const barberCombSig = ctx => {
  if (ctx.view === 'back') return [];
  const G = bodyGeo(ctx), k = G.k;
  const x = G.X(G.side ? 0.16 : 0.46), y = G.Y(0.24);
  const teeth = [];
  for (let i = -3; i <= 3; i++) {
    teeth.push(`<line x1="${f(x + i * 4.2 * k)}" y1="${f(y - 16 * k)}" x2="${f(x + i * 4.2 * k)}" y2="${f(y - 4 * k)}" stroke="${INK}" stroke-width="${f(2.4 * k)}" stroke-linecap="round"/>`);
  }
  return [
    `<g transform="rotate(-14 ${f(x)} ${f(y)})">` +
      `<rect x="${f(x - 16 * k)}" y="${f(y - 22 * k)}" width="${f(32 * k)}" height="${f(8 * k)}" rx="${f(3 * k)}" fill="#2b2730" stroke="${INK}" stroke-width="${f(2.4 * k)}"/>` +
      teeth.join('') +
    `</g>`,
  ];
};

// MOM signature: small round gold brooch pinned at V-neck notch of her olive cardigan
const momBroochSig = ctx => {
  if (ctx.view === 'back') return [];
  const G = bodyGeo(ctx), k = G.k;
  const x = G.X(G.side ? 0.24 : 0.0), y = G.Y(0.23);
  return [
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(11 * k)}" fill="#e6b842" stroke="${INK}" stroke-width="${f(3.0 * k)}"/>`,
    `<circle cx="${f(x - 3 * k)}" cy="${f(y - 3 * k)}" r="${f(3.2 * k)}" fill="#fff5cc"/>`,
  ];
};

// WIG MAKER signature: bright yellow tailor's measuring tape (#f2c83b) draped around neck & shoulders
const wigTapeSig = ctx => {
  const G = bodyGeo(ctx), k = G.k;
  if (ctx.view === 'back') {
    const xL = G.X(-0.34), xR = G.X(0.34), y = G.Y(0.08);
    return [`<path d="M${f(xL)},${f(y)} Q${f(G.X(0))},${f(y + 18 * k)} ${f(xR)},${f(y)}" fill="none" stroke="${INK}" stroke-width="${f(16 * k)}" stroke-linecap="round"/>`,
            `<path d="M${f(xL)},${f(y)} Q${f(G.X(0))},${f(y + 18 * k)} ${f(xR)},${f(y)}" fill="none" stroke="#f2c83b" stroke-width="${f(10 * k)}" stroke-linecap="round"/>`];
  }
  const out = [];
  const sides = G.side ? [0.16] : [-0.26, 0.26];
  for (const u of sides) {
    const x0 = G.X(u), y0 = G.Y(0.06), y1 = G.Y(0.56);
    out.push(
      `<rect x="${f(x0 - 8 * k)}" y="${f(y0)}" width="${f(16 * k)}" height="${f(y1 - y0)}" rx="${f(4 * k)}" fill="#f2c83b" stroke="${INK}" stroke-width="${f(3.0 * k)}"/>`
    );
    for (let j = 1; j <= 6; j++) {
      const ty = y0 + (y1 - y0) * (j / 7);
      const len = j % 2 === 0 ? 9 * k : 5.5 * k;
      out.push(`<line x1="${f(x0 - 7 * k)}" y1="${f(ty)}" x2="${f(x0 - 7 * k + len)}" y2="${f(ty)}" stroke="${INK}" stroke-width="${f(2.2 * k)}"/>`);
    }
  }
  return out;
};

// WIG MAKER warm gold reading spectacles (faceTop — zero meme text)
const goldSpectacles = H => {
  if (H.view === 'back') return [];
  const y = H.hy + 6;
  if (H.view === 'side') {
    const s = H.dir || 1, ex = H.cx + s * 56;
    return [
      `<circle cx="${f(ex)}" cy="${f(y)}" r="22" fill="#fffdf6" fill-opacity="0.22" stroke="#d9a42e" stroke-width="6"/>`,
      `<line x1="${f(ex - s * 22)}" y1="${f(y - 2)}" x2="${f(H.cx - s * 28)}" y2="${f(y - 6)}" stroke="#d9a42e" stroke-width="5" stroke-linecap="round"/>`,
    ];
  }
  const dx = H.view === '34' ? (H.dir || 1) * 14 : 0;
  return [
    `<circle cx="${f(H.cx - 38 + dx)}" cy="${f(y)}" r="23" fill="#fffdf6" fill-opacity="0.22" stroke="#d9a42e" stroke-width="6"/>`,
    `<circle cx="${f(H.cx + 38 + dx)}" cy="${f(y)}" r="23" fill="#fffdf6" fill-opacity="0.22" stroke="#d9a42e" stroke-width="6"/>`,
    `<path d="M${f(H.cx - 15 + dx)},${f(y - 2)} Q${f(H.cx + dx)},${f(y - 10)} ${f(H.cx + 15 + dx)},${f(y - 2)}" fill="none" stroke="#d9a42e" stroke-width="5.5"/>`,
  ];
};

// =====================================================================================
// 3. SUPPORTING CAST SPECS (Exact CAST_PERSONALITY.md recipes — ZERO sheet props!)
// =====================================================================================
const barberSpec = withHair({
  name: 'barber',
  form: 'standard',
  size: 'fat',
  head: 'rick',
  face: 'standard',
  outfit: 'bartender',
  outfitPal: { a: '#f4f2ec', b: '#22365c', c: '#d8a632' },
  dress: S => {
    const prev = S.details;
    S.details = ctx => [...scrubRed(prev ? prev(ctx) : [], '#263b66'), ...barberCombSig(ctx)];
  },
}, 'pompadour', { col: '#5a3a26' });

const bossSpec = withHair({
  name: 'boss',
  form: 'standard',
  size: 'thin',
  head: 'rick',
  face: 'standard',
  outfit: 'workShirt',
  outfitPal: { a: '#d4a644', b: '#5a3f24', c: '#f4f2ec' },
  dress: S => {
    const prev = S.details;
    S.details = ctx => scrubRed(prev ? prev(ctx) : [], '#263b66');
  },
}, 'combOver', { col: '#6d655e' });

const momSpec = withHair({
  name: 'mom',
  form: 'lady',
  head: 'egg',
  face: 'standard',
  outfit: 'cardigan',
  outfitPal: { a: '#5e7e46', b: '#f3ebd8', c: '#7a4a2a' },
  dress: S => {
    const prev = S.details;
    S.details = ctx => [...scrubRed(prev ? prev(ctx) : [], '#5e7e46'), ...momBroochSig(ctx)];
  },
}, 'lowBun', { col: '#6a4630' });

const kidASpec = withHair({
  name: 'kid_a',
  form: 'kid',
  head: 'rick',
  face: 'standard',
  outfit: 'kidDungarees',
  outfitPal: { a: '#e69b2e', b: '#3b65a4', c: '#f2c83b' },
  dress: S => {
    const prev = S.details;
    S.details = ctx => scrubRed(prev ? prev(ctx) : [], '#f2c83b');
  },
}, 'cowlick', { col: '#8a5232' });

// Kid B: pigtails with bright YELLOW ties (#f2c83b — replaces default hair_lib #e8668a pink!)
const kidBSpec = (() => {
  const sp = withHair({
    name: 'kid_b',
    form: 'kid',
    head: 'egg',
    face: 'standard',
    outfit: 'teeBlock',
    outfitPal: { a: '#4ca6c9', b: '#f2c83b', c: '#f4f2ec' },
  }, 'pigtails', { col: '#3a2a22' });
  const prevHat = sp.hat, prevBack = sp.headBack;
  if (prevHat) sp.hat = H => scrubRed(prevHat(H), '#f2c83b');
  if (prevBack) sp.headBack = H => scrubRed(prevBack(H), '#f2c83b');
  return sp;
})();

const wigmakerSpec = withHair({
  name: 'wigmaker',
  form: 'elder',
  head: 'potato',
  cane: false,
  face: 'standard',
  outfit: 'librarian',
  outfitPal: { a: '#6c4284', b: '#f3ebd8', c: '#e2b13c' },
  faceTop: goldSpectacles,
  dress: S => {
    const prev = S.details;
    const prevBack = S.backDetails;
    S.details = ctx => [...scrubRed(prev ? prev(ctx) : [], '#6c4284'), ...wigTapeSig(ctx)];
    S.backDetails = ctx => [...scrubRed(prevBack ? prevBack(ctx) : [], '#6c4284'), ...wigTapeSig({ ...ctx, view: 'back' })];
  },
}, 'grannyBun', { col: '#d4d0de', pieces: ['barrette'] });

// Exported CAST array indexed by film.js as `cast:haircut/<name>`
export const CAST = [
  makeGuySpec('short'),
  makeGuySpec('ears'),
  makeGuySpec('shoulders'),
  makeGuySpec('waist'),
  makeGuySpec('knees'),
  makeGuySpec('short_braid'),
  makeGuySpec('knees_braided'),
  barberSpec,
  bossSpec,
  momSpec,
  kidASpec,
  kidBSpec,
  wigmakerSpec,
];
