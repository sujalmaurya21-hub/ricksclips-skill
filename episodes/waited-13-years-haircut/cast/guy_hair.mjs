// Episode-local hair & character builder v2 for "He Waited 13 Years For A Haircut"
// Lives strictly inside episodes/waited-13-years-haircut/cast/ — NEVER edits templates/vector2d_characters/.
// Follows VIEW_RULES.md (rules 18-19, 25-26), CB_RULES.md sec 7 (continuity) & sec 9 (ONE CHARACTER FIRST).
//
// v2 audit fixes over v1 (after inspecting hair_sheet_v1.png):
//  1. Back-view seam ELIMINATED (stages 2-5): in H.view === 'back', spec.hat draws ONE single unbroken
//     crown-to-hem silhouette starting from the exact headEdge(a, 'rick') crown curve down to the feathered
//     lock tips (withHair's back cap is skipped in back view and S.backOver returns [] -> zero neck shelf!).
//  2. Cape look ELIMINATED (stages 3-5, all 4 views): rich 3-tone vertical gradient, lit-side bright rim
//     hugging the full outer edge, full-length curved glossy sheen ribbons down to 90%+ length, lower 45%
//     sculpted into 6-7 distinct pointed/feathered hair locks with crisp dark ink lock-separation lines,
//     plus a subtle center V-part/split around the legs on waist & knees stages.
//  3. Stage 2 ("ears") boxy block FIXED in side & back views: hair_lib's boxy longHair disabled (long: null);
//     custom shaggy ear-to-collar feathered locks curve naturally around jawline & nape in all 4 views.
//  4. Stage 6 ("short_braid") braid MASSIVE & CONTINUITY-MATCHED (~590 px total length, y = 406..996):
//     raised forearm (holdY = 468), lush cut top bundle above fist, proper 5-arg wrapFist(hx, hy, 27, 90, kn, INK)
//     (fixing v1's missing ax -> NaN bug), BOTH ONE-RED (#cf2e2e) elastic ties 100% unobstructed, 11 thick
//     overlapping diagonal cross-plait lobes with per-lobe sheen streaks, and a 3-lock silky brush tip near floor.
//  5. Stages 1 & 6 back view keep locked hair_lib sidePart nape (VIEW_RULES.md Rule 25 white nape crescent).

import { bibleChar } from '../../../templates/vector2d_characters/code/bible_sizes.mjs';
import { buildChar } from '../../../templates/vector2d_characters/code/castkit.mjs';
import { INK, shade, tint, brush, smooth } from '../../../templates/vector2d_characters/code/char2d.mjs';
import { withHair, headEdge } from '../../../templates/vector2d_characters/code/hair_lib.mjs';
import { wrapFist } from '../../../templates/vector2d_characters/code/grips.mjs';

export const GUY_HAIR_COL = '#2a222b';
export const GUY_OUTFIT = 'hoodieZip';
export const GUY_OUTFIT_PAL = { a: '#257c7a', b: '#f4f2ec', c: '#2e3440' };
export const BRAID_TIE_RED = '#cf2e2e';   // The ONE RED hero accent from LOOK_BIBLE.md

export const GUY_HAIR_STAGES = [
  { key: 'short',       label: '1. Short (2013)',           note: 'Neat side-part above ears' },
  { key: 'ears',        label: '2. Past Ears (2016)',       note: 'Shaggy feathered locks over ears' },
  { key: 'shoulders',   label: '3. Past Shoulders (2019)',  note: 'Glossy locks past shoulders (y ~ 495)' },
  { key: 'waist',       label: '4. Past Waist (2026)',      note: 'Separated locks past waist (y ~ 720)' },
  { key: 'knees',       label: '5. Past Knees (Nov 2026)',  note: 'Full locks past knees (y ~ 884)' },
  { key: 'short_braid', label: '6. Short + Braid in Hand',  note: '2013 cut + ~590 px bound braid' },
];

const f = v => (+v).toFixed(1);
let UID = 0;
const nid = p => p + '_gh2_' + (UID++);

// Exact same head-crown outer push formula as hair_lib.mjs (lines 36 & 47-50)
function crownEdge(a, top = 18, side = 12, p = 1.4, shape = 'rick') {
  const [x, y] = headEdge(a, shape);
  const l = Math.hypot(x, y) || 1;
  const t = Math.max(0, -Math.sin(a));
  const vol = side + (top - side) * Math.pow(t, p);
  return [x + (x / l) * vol, y + (y / l) * vol];
}

// Rich 3-tone vertical hair gradient (never crushed to pure black)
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

// Build a jagged, organic multi-lock hem path from right (xR) to left (xL) and return both the SVG
// path segment string and the exact V-notch coordinates so ink lock-dividers anchor straight into them!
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
    const nextY = i < lockSpec.length - 1
      ? (yBot - lk.notch * depthScale)
      : (yBot - 18 * depthScale);
    // Curve down to pointed lock tip, then curve sharply back up into V-notch
    const c1x = curX + (tipX - curX) * 0.42 + (lk.curl || 0) * depthScale;
    const c1y = curY + (tipY - curY) * 0.65;
    const c2x = tipX + (nextX - tipX) * 0.52 - (lk.curl || 0) * 0.6 * depthScale;
    const c2y = tipY + (nextY - tipY) * 0.35;
    segs.push(`Q${f(c1x)},${f(c1y)} ${f(tipX)},${f(tipY)} Q${f(c2x)},${f(c2y)} ${f(nextX)},${f(nextY)}`);
    if (i < lockSpec.length - 1) {
      notches.push({ x: nextX, y: nextY, u: lk.endU, deep: lk.notch });
    }
    curX = nextX;
    curY = nextY;
  }
  return { hemD: segs.join(' '), notches };
}

// =====================================================================================
// 1. UNIFIED BACK-VIEW HAIR (Stages 2, 3, 4, 5) — Drawn inside spec.hat when H.view === 'back'
//    ONE single closed path from the exact headEdge crown curve straight down to feathered lock tips.
//    ZERO horizontal neck seam, ZERO width step, ZERO cape flatness!
// =====================================================================================
const BACK_CONFIGS = {
  ears: {
    top: 20, side: 14,
    byBot: 404, wMid: 108, wBot: 96,
    depth: 1.0,
    locks: [
      { tipU: 0.08, tipDy: -4,  endU: 0.19, notch: 18, curl: -4 },
      { tipU: 0.28, tipDy: 5,   endU: 0.40, notch: 14, curl: -2 },
      { tipU: 0.50, tipDy: 8,   endU: 0.61, notch: 14, curl:  0 },
      { tipU: 0.72, tipDy: 5,   endU: 0.82, notch: 16, curl:  2 },
      { tipU: 0.92, tipDy: -5,  endU: 1.00, notch: 18, curl:  4 },
    ],
  },
  shoulders: {
    top: 18, side: 12,
    byBot: 496, wMid: 112, wBot: 114,
    depth: 1.35,
    locks: [
      { tipU: 0.07, tipDy: -4,  endU: 0.17, notch: 26, curl: -4 },
      { tipU: 0.25, tipDy: 10,  endU: 0.35, notch: 22, curl: -2 },
      { tipU: 0.43, tipDy: 14,  endU: 0.51, notch: 28, curl:  0 },
      { tipU: 0.60, tipDy: 12,  endU: 0.69, notch: 22, curl:  2 },
      { tipU: 0.77, tipDy: 7,   endU: 0.85, notch: 25, curl:  3 },
      { tipU: 0.93, tipDy: -5,  endU: 1.00, notch: 20, curl:  4 },
    ],
  },
  waist: {
    top: 18, side: 12,
    byBot: 720, wMid: 114, wBot: 118,
    depth: 1.85,
    locks: [
      { tipU: 0.06, tipDy: -8,  endU: 0.16, notch: 30, curl: -4 },
      { tipU: 0.23, tipDy: 8,   endU: 0.33, notch: 26, curl: -2 },
      { tipU: 0.41, tipDy: 16,  endU: 0.50, notch: 44, curl: -1 },   // natural center split notch
      { tipU: 0.59, tipDy: 14,  endU: 0.68, notch: 26, curl:  1 },
      { tipU: 0.77, tipDy: 7,   endU: 0.86, notch: 30, curl:  3 },
      { tipU: 0.94, tipDy: -9,  endU: 1.00, notch: 22, curl:  4 },
    ],
  },
  knees: {
    top: 18, side: 12,
    byBot: 884, wMid: 115, wBot: 121,
    depth: 2.15,
    locks: [
      { tipU: 0.06, tipDy: -10, endU: 0.16, notch: 32, curl: -4 },
      { tipU: 0.23, tipDy: 9,   endU: 0.33, notch: 28, curl: -2 },
      { tipU: 0.41, tipDy: 16,  endU: 0.50, notch: 52, curl: -1 },   // natural center leg split
      { tipU: 0.59, tipDy: 15,  endU: 0.68, notch: 28, curl:  1 },
      { tipU: 0.77, tipDy: 8,   endU: 0.86, notch: 32, curl:  3 },
      { tipU: 0.94, tipDy: -10, endU: 1.00, notch: 24, curl:  4 },
    ],
  },
};

function drawBackUnifiedHair(H, stageKey) {
  const cfg = BACK_CONFIGS[stageKey];
  const K = 1.62;   // standard size headK
  const lyBot = (cfg.byBot - H.hy) / K;   // body-space bottom converted into head space
  const T = makeHairTones(GUY_HAIR_COL);
  const gid = nid('bg'), cid = nid('bc');

  // 1. Exact crown arc from left (180 deg) over top (270 deg) to right (360 deg)
  const crownPts = [];
  const N = 40;
  for (let k = 0; k <= N; k++) {
    const a = Math.PI + (Math.PI * k) / N;
    crownPts.push(crownEdge(a, cfg.top, cfg.side, 1.4, 'rick'));
  }
  const [lxL0, lyL0] = crownPts[0];
  const [lxR0, lyR0] = crownPts[crownPts.length - 1];

  const spanH = lyBot - lyR0;
  const xR = cfg.wBot;
  const xL = -cfg.wBot;
  const { hemD, notches } = buildLockHem(xR, xL, lyBot, cfg.locks, cfg.depth);

  // One continuous closed silhouette path: crown arc -> smooth right drape -> multi-lock hem -> smooth left drape -> close
  const crownD = 'M' + crownPts.map(p => `${f(p[0])},${f(p[1])}`).join(' L');
  const rightSideD =
    `C${f(lxR0 + 4)},${f(lyR0 + spanH * 0.28)} ${f(cfg.wMid + 3)},${f(lyR0 + spanH * 0.66)} ${f(xR)},${f(lyBot - 18 * cfg.depth)}`;
  const leftSideD =
    `C${f(-cfg.wMid - 3)},${f(lyL0 + spanH * 0.66)} ${f(lxL0 - 4)},${f(lyL0 + spanH * 0.28)} ${f(lxL0)},${f(lyL0)} Z`;
  const fullD = `${crownD} ${rightSideD} ${hemD} ${leftSideD}`;

  // 2. Lit-side bright rim ribbon hugging the ENTIRE left outer silhouette from crown to hem
  const rimPts = [];
  for (let k = 0; k <= 16; k++) {
    const a = Math.PI * (1.02 + 0.36 * (k / 16));
    const [rx, ry] = crownEdge(a, cfg.top - 5, cfg.side - 5, 1.4, 'rick');
    rimPts.push([rx + 4, ry + 4]);
  }
  const rimPath =
    `M${f(rimPts[rimPts.length - 1][0])},${f(rimPts[rimPts.length - 1][1])} ` +
    rimPts.slice(0, -1).reverse().map(p => `L${f(p[0])},${f(p[1])}`).join(' ') +
    ` C${f(lxL0 + 7)},${f(lyL0 + spanH * 0.30)} ${f(-cfg.wMid + 7)},${f(lyL0 + spanH * 0.66)} ${f(xL + 9)},${f(lyBot - 22 * cfg.depth)}`;

  // 3. Full-length curved glossy sheen streaks (crown all the way down to ~90% of total hair length!)
  const yTopS = -94;
  const yEndS = lyBot - 16 * cfg.depth;
  const midY = (yTopS + yEndS) * 0.5;
  const streaks = [
    // Primary lush glossy sheen ribbon down the lit left-outer lock
    brush(-74, yTopS + 14, -84, midY - 10, -76, yEndS - 8, 9.5, { col: T.lt, tip: 0.14 }),
    // Secondary glossy sheen ribbon down the lit mid-left lock
    brush(-46, yTopS + 8, -54, midY + 6, -48, yEndS - 4, 7.2, { col: T.lt2, tip: 0.14 }),
    // Crisp bright crown-to-mid specular highlight
    brush(-68, yTopS + 2, -80, yTopS + (yEndS - yTopS) * 0.38, -78, yTopS + (yEndS - yTopS) * 0.72, 3.8, { col: T.ref, tip: 0.12 }),
    // Subtle secondary sheen flick on center & right locks so the whole mass reads as shiny hair
    brush(-12, yTopS + 18, -16, midY + 12, -14, yEndS - 18, 4.8, { col: T.lt2, tip: 0.14 }),
    brush(34,  yTopS + 26, 30,  midY + 16, 32,  yEndS - 24, 4.2, { col: T.lt2, tip: 0.16 }),
  ];

  // 4. Crisp dark ink lock-separation lines rising straight up from EVERY hem V-notch + fine flow strands
  const dividers = [];
  for (const nt of notches) {
    const rise = stageKey === 'ears' ? 0.45 : (nt.deep >= 40 ? 0.52 : 0.44);
    const yStart = nt.y - spanH * rise;
    const xStart = nt.x * 0.94;
    const xMid = (xStart + nt.x) * 0.5 + (nt.x < 0 ? -3 : 3);
    const yMid = (yStart + nt.y) * 0.5;
    // Crisp dark ink separation tapering UP from the V-notch
    dividers.push(
      brush(xStart, yStart, xMid, yMid, nt.x, nt.y + 2, nt.deep >= 40 ? 6.4 : 5.2, { col: INK, tip: 0.08 })
    );
    // Subtle lighter lit-edge catch on the left side of each lock beside the divider
    dividers.push(
      brush(nt.x - 10, yStart + 18, xMid - 11, yMid + 14, nt.x - 8, nt.y + 12, 3.2, { col: T.lt2, tip: 0.14 })
    );
  }
  // Full-length subtle dark strand lines from crown down into the body of hair
  for (const frac of [-0.52, -0.18, 0.16, 0.50]) {
    const xa = frac * 84;
    const xb = frac * cfg.wBot * 0.92;
    dividers.push(
      brush(xa, -76, (xa + xb) * 0.5 + (frac < 0 ? -4 : 4), midY, xb, lyBot - 30 * cfg.depth, 3.4, { col: T.dk, tip: 0.12 })
    );
  }

  // Soft shadow-side ambient band on screen-right (away from screen-left key light)
  const shadowSide =
    `<rect x="34" y="-128" width="${f(cfg.wBot + 40)}" height="${f(lyBot + 200)}" fill="#140d18" opacity="0.16"/>`;

  return [
    `<g transform="translate(${f(H.cx)},${f(H.hy)})">` +
    `<defs>${gradDef(gid, -118, lyBot + 16, T)}<clipPath id="${cid}"><path d="${fullD}"/></clipPath></defs>` +
    `<path d="${fullD}" fill="url(#${gid})" stroke="none"/>` +
    `<g clip-path="url(#${cid})">` +
      shadowSide +
      `<path d="${rimPath}" fill="none" stroke="${T.rim}" stroke-width="9" stroke-linecap="round" opacity="0.76"/>` +
      streaks.join('') +
      dividers.join('') +
    `</g>` +
    `<path d="${fullD}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `</g>`,
  ];
}

// =====================================================================================
// 2. FRONT / 3/4 / SIDE BODY-SPACE HAIR (Stages 2, 3, 4, 5) — Drawn in S.behind
//    Feathered multi-lock hem, full-length sheen ribbons, lit rim edge, crisp ink dividers!
// =====================================================================================
const BEHIND_CONFIGS = {
  ears: {
    yBot: 382, wTop: 184, wMid: 176, wBot: 162,
    sideBackTop: 188, sideBackBot: 176, sideFront: 36,
    depth: 1.0,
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
    yBot: 496, wTop: 184, wMid: 192, wBot: 196,
    sideBackTop: 190, sideBackBot: 204, sideFront: 42,
    depth: 1.4,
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
    yBot: 720, wTop: 184, wMid: 200, wBot: 206,
    sideBackTop: 190, sideBackBot: 214, sideFront: 36,
    depth: 1.85,
    locks: [
      { tipU: 0.06, tipDy: -10, endU: 0.16, notch: 38, curl: -6 },
      { tipU: 0.23, tipDy: 10,  endU: 0.34, notch: 32, curl: -3 },
      { tipU: 0.42, tipDy: 18,  endU: 0.50, notch: 56, curl: -1 },   // center leg/torso split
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
    yBot: 884, wTop: 184, wMid: 204, wBot: 212,
    sideBackTop: 190, sideBackBot: 222, sideFront: 32,
    depth: 2.15,
    locks: [
      { tipU: 0.06, tipDy: -12, endU: 0.16, notch: 42, curl: -6 },
      { tipU: 0.23, tipDy: 12,  endU: 0.34, notch: 36, curl: -3 },
      { tipU: 0.42, tipDy: 20,  endU: 0.50, notch: 68, curl: -1 },   // deep natural leg-movement split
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
  const hy = bodyTop - 100 * K * 0.78;   // ~206.6
  const yStart = hy - 8;
  const H = cfg.yBot - yStart;
  const T = makeHairTones(GUY_HAIR_COL);
  const gid = nid('cg'), cid = nid('cc');
  const OUT_BODY = 12;

  defs.push(gradDef(gid, yStart, cfg.yBot + 24, T));

  let fullD, notches, rimD, streaks = [], dividers = [], shadowRect;

  if (view === 'side') {
    const s = dir;   // +1 faces right, hair sweeps behind to -s
    const xFrontTop = cx - s * 8;
    const xBackTop = cx - s * cfg.sideBackTop;
    const xFrontBot = cx - s * cfg.sideFront;
    const xBackBot = cx - s * cfg.sideBackBot;
    const xBackMid = cx - s * ((cfg.sideBackTop + cfg.sideBackBot) * 0.5 + 8);
    const xFrontMid = cx - s * ((8 + cfg.sideFront) * 0.5);

    const { hemD, notches: ns } = buildLockHem(xFrontBot, xBackBot, cfg.yBot, cfg.sideLocks, cfg.depth);
    notches = ns;
    fullD =
      `M${f(xBackTop)},${f(yStart + 4)} ` +
      `L${f(xFrontTop)},${f(yStart + 18)} ` +
      `C${f(xFrontMid)},${f(yStart + H * 0.44)} ${f(xFrontBot + s * 6)},${f(yStart + H * 0.76)} ${f(xFrontBot)},${f(cfg.yBot - 18 * cfg.depth)} ` +
      `${hemD} ` +
      `C${f(xBackBot - s * 10)},${f(yStart + H * 0.72)} ${f(xBackMid - s * 8)},${f(yStart + H * 0.36)} ${f(xBackTop)},${f(yStart + 4)} Z`;

    // Lit rim along front/outer back sweep (light hits from facing/+s side in side view)
    rimD =
      `M${f(xBackTop + s * 14)},${f(yStart + 18)} ` +
      `C${f(xBackMid + s * 12)},${f(yStart + H * 0.42)} ${f(xBackBot + s * 14)},${f(yStart + H * 0.74)} ${f(xBackBot + s * 16)},${f(cfg.yBot - 24 * cfg.depth)}`;

    const lerpX = (u, t) => {
      const topX = xFrontTop + (xBackTop - xFrontTop) * u;
      const botX = xFrontBot + (xBackBot - xFrontBot) * u;
      return topX + (botX - topX) * t;
    };
    // Full-length glossy sheen streaks down to ~92% length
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
    // Front & 3/4 views
    const shift = view === '34' ? -dir * 20 : 0;
    const x0 = cx + shift;
    const xR = x0 + cfg.wBot;
    const xL = x0 - cfg.wBot;
    const { hemD, notches: ns } = buildLockHem(xR, xL, cfg.yBot, cfg.locks, cfg.depth);
    notches = ns;

    fullD =
      `M${f(x0 - cfg.wTop)},${f(yStart + 10)} ` +
      `L${f(x0 + cfg.wTop)},${f(yStart + 10)} ` +
      `C${f(x0 + cfg.wMid + 6)},${f(yStart + H * 0.36)} ${f(xR + 6)},${f(yStart + H * 0.72)} ${f(xR)},${f(cfg.yBot - 18 * cfg.depth)} ` +
      `${hemD} ` +
      `C${f(xL - 6)},${f(yStart + H * 0.72)} ${f(x0 - cfg.wMid - 6)},${f(yStart + H * 0.36)} ${f(x0 - cfg.wTop)},${f(yStart + 10)} Z`;

    // Bright lit-side rim ribbon down the entire screen-left silhouette
    rimD =
      `M${f(x0 - cfg.wTop + 14)},${f(yStart + 24)} ` +
      `C${f(x0 - cfg.wMid + 12)},${f(yStart + H * 0.38)} ${f(xL + 14)},${f(yStart + H * 0.72)} ${f(xL + 15)},${f(cfg.yBot - 24 * cfg.depth)}`;

    // Full-length curved glossy sheen ribbons down both visible outer flanks (all the way to ~92% length!)
    const sxL1 = x0 - cfg.wMid * 0.78;
    const sxL2 = x0 - cfg.wMid * 0.56;
    const sxR1 = x0 + cfg.wMid * 0.68;
    streaks.push(
      brush(sxL1 + 8, yStart + H * 0.10, sxL1 - 8, yStart + H * 0.48, sxL1 - 2, yStart + H * 0.90, 14.0, { col: T.lt, tip: 0.14 }),
      brush(sxL2 + 4, yStart + H * 0.14, sxL2 - 6, yStart + H * 0.52, sxL2 - 2, yStart + H * 0.92, 9.5,  { col: T.lt2, tip: 0.14 }),
      brush(sxL1 - 6, yStart + H * 0.12, sxL1 - 14, yStart + H * 0.42, sxL1 - 10, yStart + H * 0.76, 5.2, { col: T.ref, tip: 0.12 }),
      brush(sxR1,     yStart + H * 0.18, sxR1 + 6, yStart + H * 0.54, sxR1 + 2, yStart + H * 0.88, 7.2,  { col: T.lt2, tip: 0.16 })
    );

    // Crisp dark ink lock-separation lines rising straight up from EVERY bottom V-notch
    for (const nt of notches) {
      const rise = stageKey === 'ears' ? 0.50 : (nt.deep >= 50 ? 0.52 : 0.45);
      const yTopD = nt.y - H * rise;
      const xTopD = x0 + (nt.x - x0) * 0.94;
      dividers.push(
        brush(xTopD, yTopD, (xTopD + nt.x) * 0.5 + (nt.x < x0 ? -4 : 4), (yTopD + nt.y) * 0.5, nt.x, nt.y + 3, nt.deep >= 50 ? 8.2 : 6.8, { col: INK, tip: 0.08 }),
        brush(nt.x - 14, yTopD + 24, nt.x - 16, (yTopD + nt.y) * 0.5 + 16, nt.x - 12, nt.y + 12, 4.4, { col: T.lt2, tip: 0.14 })
      );
    }
    // Fine dark flow strands on the exposed outer flanks
    for (const frac of [-0.72, -0.44, 0.44, 0.72]) {
      const xa = x0 + frac * cfg.wTop * 0.90;
      const xb = x0 + frac * cfg.wBot * 0.90;
      dividers.push(
        brush(xa, yStart + H * 0.14, (xa + xb) * 0.5 + (frac < 0 ? -6 : 6), yStart + H * 0.52, xb, cfg.yBot - 32 * cfg.depth, 4.6, { col: T.dk, tip: 0.12 })
      );
    }
    shadowRect = `<rect x="${f(x0 + cfg.wMid * 0.34)}" y="${f(yStart)}" width="${f(cfg.wBot + 80)}" height="${f(H + 80)}" fill="#140d18" opacity="0.16"/>`;
  }

  defs.push(`<clipPath id="${cid}"><path d="${fullD}"/></clipPath>`);

  return [
    `<path d="${fullD}" fill="url(#${gid})" stroke="none"/>`,
    `<g clip-path="url(#${cid})">` +
      shadowRect +
      `<path d="${rimD}" fill="none" stroke="${T.rim}" stroke-width="12" stroke-linecap="round" opacity="0.76"/>` +
      streaks.join('') +
      dividers.join('') +
    `</g>`,
    `<path d="${fullD}" fill="none" stroke="${INK}" stroke-width="${OUT_BODY}" stroke-linejoin="round" stroke-linecap="round"/>`,
  ];
}

// =====================================================================================
// 3. MASSIVE INTACT VIRGIN BRAID (Stage 6: short_braid)
//    ~590 px total length (y = 406..996) matching Stage 5 knee-length hair continuity!
//    Raised forearm hold (holdY = 468), proper 5-arg wrapFist(), BOTH ONE-RED ties 100% unobstructed.
// =====================================================================================
function drawHeldBraid(hx, hy, kn, defs) {
  const T = makeHairTones(GUY_HAIR_COL);
  const gid = nid('brg');
  const yTuftTop = hy - 62;   // 406
  const yTieTop = hy + 42;    // 510 (15 px clear below r=27 fist bottom at 495!)
  const yTieBot = 924;
  const yTipEnd = 996;        // sweeps nearly to floor (ground = 1010) -> ~590 px total length!
  defs.push(gradDef(gid, yTuftTop, yTipEnd, T));

  const out = [];

  // 1. Lush cut-end top hair bundle rising cleanly above the gripping fist + thick neck down to top red tie
  out.push(
    `<path d="M${f(hx - 24)},${f(hy - 4)} C${f(hx - 32)},${f(hy - 32)} ${f(hx - 18)},${f(yTuftTop + 6)} ${f(hx - 4)},${f(yTuftTop)} ` +
    `Q${f(hx + 6)},${f(yTuftTop + 8)} ${f(hx + 16)},${f(yTuftTop + 2)} ` +
    `C${f(hx + 28)},${f(hy - 28)} ${f(hx + 30)},${f(hy - 12)} ${f(hx + 24)},${f(hy - 4)} ` +
    `L${f(hx + 26)},${f(yTieTop)} L${f(hx - 26)},${f(yTieTop)} Z" fill="url(#${gid})" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>`,
    brush(hx - 13, yTuftTop + 12, hx - 16, hy - 22, hx - 14, yTieTop - 8, 6.2, { col: T.lt, tip: 0.14 }),
    brush(hx + 2,  yTuftTop + 14, hx + 4,  hy - 18, hx + 2,  yTieTop - 10, 4.0, { col: T.dk, tip: 0.12 })
  );

  // 2. 11 thick, heavy overlapping diagonal cross-plait lobes from top red tie (510) down to bottom red tie (924)
  const segs = 11;
  const braidH = yTieBot - (yTieTop + 8);
  const segStep = braidH / segs;
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const cy = yTieTop + 20 + i * segStep;
    const rx = 34 * (1 - 0.36 * t);   // thick 68 px top plait tapering cleanly to 44 px near bottom
    const ry = segStep * 0.72;
    const side = i % 2 ? 1 : -1;
    const cxLobe = hx + side * (11 * (1 - 0.30 * t));
    const rot = side * 20;
    out.push(
      `<g transform="rotate(${f(rot)} ${f(cxLobe)} ${f(cy)})">` +
        `<ellipse cx="${f(cxLobe)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${gid})" stroke="${INK}" stroke-width="8.2"/>` +
        // Crisp glossy sheen crescent on EVERY single plait lobe
        brush(cxLobe - rx * 0.50, cy - ry * 0.38, cxLobe - rx * 0.22, cy - ry * 0.04, cxLobe - rx * 0.02, cy + ry * 0.36, 6.5 * (1 - 0.25 * t), { col: T.lt, tip: 0.16 }) +
        brush(cxLobe - rx * 0.54, cy - ry * 0.24, cxLobe - rx * 0.34, cy - ry * 0.02, cxLobe - rx * 0.22, cy + ry * 0.22, 3.0 * (1 - 0.25 * t), { col: T.ref, tip: 0.12 }) +
        // Subtle dark internal strand groove
        brush(cxLobe + rx * 0.18, cy - ry * 0.30, cxLobe + rx * 0.26, cy + ry * 0.05, cxLobe + rx * 0.12, cy + ry * 0.40, 3.4 * (1 - 0.25 * t), { col: T.dk, tip: 0.12 }) +
      `</g>`
    );
  }

  // 3. Silky 3-lock tapered brush tip sweeping from bottom red tie (924) nearly to floor (996)
  out.push(
    `<path d="M${f(hx - 18)},${f(yTieBot + 2)} ` +
    `Q${f(hx - 30)},${f(yTieBot + 36)} ${f(hx - 14)},${f(yTipEnd - 10)} ` +
    `Q${f(hx - 8)},${f(yTieBot + 52)} ${f(hx - 2)},${f(yTipEnd)} ` +
    `Q${f(hx + 10)},${f(yTieBot + 52)} ${f(hx + 16)},${f(yTipEnd - 12)} ` +
    `Q${f(hx + 28)},${f(yTieBot + 34)} ${f(hx + 18)},${f(yTieBot + 2)} Z" fill="url(#${gid})" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`,
    brush(hx - 11, yTieBot + 12, hx - 14, yTieBot + 36, hx - 8, yTipEnd - 14, 5.4, { col: T.lt, tip: 0.12 }),
    brush(hx + 1,  yTieBot + 14, hx + 0,  yTieBot + 42, hx - 1, yTipEnd - 8,  4.2, { col: T.lt2, tip: 0.12 })
  );

  // 4. BOTH ONE-RED (#cf2e2e) elastic tie bands — 100% unobstructed and crystal clear!
  const tieBand = (y, hw, hh) =>
    `<rect x="${f(hx - hw)}" y="${f(y - hh / 2)}" width="${f(hw * 2)}" height="${f(hh)}" rx="${f(hh / 2)}" fill="${BRAID_TIE_RED}" stroke="${INK}" stroke-width="5.5"/>` +
    `<path d="M${f(hx - hw * 0.62)},${f(y - hh * 0.16)} L${f(hx + hw * 0.22)},${f(y - hh * 0.16)}" stroke="#ff9c9c" stroke-width="3.6" stroke-linecap="round"/>`;
  out.push(
    tieBand(yTieTop, 32, 17),   // Top red tie clearly visible BELOW the black fist
    tieBand(yTieBot, 23, 15)    // Bottom red tie clearly visible ABOVE the silky brush tip
  );

  // 5. Proper 5-arg wrapFist(x, y, r, ax, kn, INK) from grips.mjs (ax=90 vertical shaft, zero NaN!)
  out.push(...wrapFist(hx, hy, 27, 90, kn, INK));
  return out;
}

// =====================================================================================
// 4. PUBLIC STAGE BUILDER
// =====================================================================================
export async function buildGuyStage(stageKey, x = 300) {
  const base = await bibleChar('newdad');
  let spec = {
    name: `guy_${stageKey}`,
    form: base.form,
    size: base.size,
    head: base.head || 'rick',
    face: 'standard',
    outfit: GUY_OUTFIT,
    outfitPal: GUY_OUTFIT_PAL,
  };

  if (stageKey === 'short' || stageKey === 'short_braid') {
    // Locked kit short haircut — back view keeps VIEW_RULES.md Rule 25 approved white nape crescent
    spec = withHair(spec, 'sidePart', { col: GUY_HAIR_COL });
  } else if (stageKey === 'ears') {
    // Stage 2: grown-out shaggy curtains covering ears & brushing collar (NO boxy hair_lib longHair!)
    spec = withHair(spec, 'sidePart', {
      col: GUY_HAIR_COL,
      over: {
        top: 20,
        side: 14,
        sideIn: 78,
        sideLow: 46,
        drop: 36,
        bd: 44,
        napeY: 84,
        edge: { type: 'wavy', n: 5, len: 3.5 },
        fr: [-44, -58, -68, -56, -44],
        long: null,
      },
    });
    const prevHat = spec.hat;
    spec.hat = H => (H.view === 'back' ? drawBackUnifiedHair(H, 'ears') : (prevHat ? prevHat(H) : []));
    spec.dress = S => {
      S.behind = ctx => drawBehindCascade(ctx, 'ears');
      S.backOver = () => [];
    };
  } else if (BEHIND_CONFIGS[stageKey]) {
    // Stages 3, 4, 5: lush soft-part crown cap (never covering eyes) + multi-lock cascade + unified seamless back hair
    spec = withHair(spec, 'longStraight', {
      col: GUY_HAIR_COL,
      over: {
        top: 18,
        side: 12,
        sideIn: 80,
        sideLow: 44,
        drop: 34,
        bd: 44,
        napeY: 82,
        fr: [-44, -58, -72, -58, -44],
        long: null,
      },
    });
    const prevHat = spec.hat;
    spec.hat = H => (H.view === 'back' ? drawBackUnifiedHair(H, stageKey) : (prevHat ? prevHat(H) : []));
    spec.dress = S => {
      S.behind = ctx => drawBehindCascade(ctx, stageKey);
      S.backOver = () => [];
    };
  } else {
    throw new Error(`Unknown guy hair stage: ${stageKey}`);
  }

  // Stage 6: anatomical left forearm raised out at chest height holding the ~590 px bound virgin braid
  if (stageKey === 'short_braid') {
    spec.dress = S => {
      const top = S.bodyTop ?? 333, bot = S.bodyBot ?? 695, wB = S.wBot ?? 165.4;
      const shDx = 60 * (S.sizeK ?? 1.56), shY = top + 52, hdY = bot - 22;
      const holdY = top + 135;   // 468 — chest/mid-rib height so ~590 px braid sweeps cleanly toward floor
      S.arms = ({ cx, view, dir = 1 }) => {
        const arc = (sx, sy, hx, hy, bow) => ({
          d: `M${f(sx)},${f(sy)} Q${f((sx + hx) / 2 + bow)},${f((sy + hy) / 2 + 12)} ${f(hx)},${f(hy - 4)}`,
          hand: [hx, hy],
        });
        if (view === 'side') {
          const hx = cx + dir * (wB * 0.82 + 52);
          return { front: arc(cx + dir * 8, shY + 35, hx, holdY, -dir * 16) };
        }
        if (view === '34') {
          const hxHold = cx + dir * (wB + 52);
          return {
            front: arc(cx - dir * shDx, shY + 35, cx - dir * 0.85 * wB, hdY, -dir * 0.2 * wB),
            back: arc(cx + dir * shDx, shY, hxHold, holdY, dir * 18),
          };
        }
        if (view === 'back') {
          const hxHold = cx - (wB + 52);
          return {
            front: [
              arc(cx - shDx, shY, hxHold, holdY, -22),
              arc(cx + shDx, shY, cx + wB + 14, hdY, 22),
            ],
          };
        }
        const hxHold = cx + (wB + 52);
        return {
          front: [
            arc(cx - shDx, shY, cx - (wB + 14), hdY, -22),
            arc(cx + shDx, shY, hxHold, holdY, 22),
          ],
        };
      };
      S.props = ctx => {
        const { cx, view, dir = 1, defs } = ctx;
        const hx = view === 'side' ? cx + dir * (wB * 0.82 + 52) : cx + (view === '34' ? dir : 1) * (wB + 52);
        return drawHeldBraid(hx, holdY, dir, defs);
      };
      // In back view, S.props is skipped by char2d.mjs — render the held braid on screen-left in S.behind
      S.behind = ctx => {
        if (ctx.view !== 'back') return [];
        const hx = ctx.cx - (wB + 52);
        return drawHeldBraid(hx, holdY, -1, ctx.defs);
      };
    };
  }

  return buildChar(spec, x);
}
