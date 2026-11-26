// Episode-local hair & character builder for "He Waited 13 Years For A Haircut"
// Lives strictly inside episodes/waited-13-years-haircut/cast/ — NEVER edits templates/vector2d_characters/.
// Follows VIEW_RULES.md (rules 18-19, 25-26), CB_RULES.md sec 9 (ONE CHARACTER FIRST), and hair_lib.mjs shading grammar:
//  - same espresso-black base colour (#2a222b), 3-tone vertical soft gradient, outer line weight matching OUT=9.5 in head space,
//    lit-side light streaks + thin tapered dark strand lines across all 6 stages and all 4 views (front, 34, side, back).
//  - Long cascades (shoulders, waist, knees) render in S.behind (behind torso & legs) for front/34/side,
//    and seamlessly in S.backOver + open-bottom back head cap for back view (zero neck-seam cut!).
//  - Stage 6 ("short_braid") restores the neat 2013 short cut and holds the intact, red-tied virgin braid in his left hand via wrapFist().

import { bibleChar } from '../../../templates/vector2d_characters/code/bible_sizes.mjs';
import { buildChar } from '../../../templates/vector2d_characters/code/castkit.mjs';
import { INK, shade, tint, brush, smooth } from '../../../templates/vector2d_characters/code/char2d.mjs';
import { withHair } from '../../../templates/vector2d_characters/code/hair_lib.mjs';
import { wrapFist } from '../../../templates/vector2d_characters/code/grips.mjs';

export const GUY_HAIR_COL = '#2a222b';
export const GUY_OUTFIT = 'hoodieZip';
export const GUY_OUTFIT_PAL = { a: '#257c7a', b: '#f4f2ec', c: '#2e3440' };
export const BRAID_TIE_RED = '#cf2e2e';   // The ONE RED accent from LOOK_BIBLE.md

export const GUY_HAIR_STAGES = [
  { key: 'short',       label: '1. Short (2013)',           note: 'Neat side-part above ears' },
  { key: 'ears',        label: '2. Past Ears (2016)',       note: 'Covers ears, brushes collar' },
  { key: 'shoulders',   label: '3. Past Shoulders (2019)',  note: 'Falls past shoulders (y ~ 485)' },
  { key: 'waist',       label: '4. Past Waist (2026)',      note: 'Curtain past waist/hips (y ~ 715)' },
  { key: 'knees',       label: '5. Past Knees (Nov 2026)',  note: 'Behind legs past knees (y ~ 878)' },
  { key: 'short_braid', label: '6. Short + Braid in Hand',  note: '2013 cut + intact bound braid' },
];

const f = v => (+v).toFixed(1);
let UID = 0;
const nid = p => p + '_gh' + (UID++);

// 3-tone vertical gradient matching hair_lib.mjs tones() (light crown -> base -> darker low)
function hairGrad(defs, col, y0, y1, lite = 0.22, dark = 0.74) {
  const id = nid('hg');
  defs.push(
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0)}" x2="0" y2="${f(y1)}">` +
    `<stop offset="0" stop-color="${tint(col, lite)}"/>` +
    `<stop offset="0.38" stop-color="${col}"/>` +
    `<stop offset="1" stop-color="${shade(col, dark, 1)}"/>` +
    `</linearGradient>`
  );
  return { id, lt: tint(col, 0.42), lt2: tint(col, 0.30), ref: tint(col, 0.70), dk: shade(col, 0.62, 1) };
}

// Body-space cascade (drawn in S.behind for front/34/side, and S.backOver for back).
// Outer stroke width = 12 px in body space (matches hair_lib OUT=9.5 * sqrt(headK=1.62) = 12.1 px).
function drawCascade({ cx, bodyTop, bodyBot, view, dir = 1, defs }, cfg) {
  const { yBot, wTop, wMid, wBot, sideBack, sideFront, backView = false } = cfg;
  const K = 1.62;
  const hy = bodyTop - 100 * K * 0.78;   // ~206.6 for standard size
  const yStart = backView ? hy + 34 : hy + 18;
  const H = yBot - yStart;
  const T = hairGrad(defs, GUY_HAIR_COL, yStart, yBot);
  const OUT_BODY = 12;

  let pts, clipId, streaks = [], strands = [];

  if (view === 'side' && !backView) {
    // Sweeps behind the ear/back of the head down past the back & legs (head faces +dir)
    const s = dir;
    const xBackTop = cx - s * 158;
    const xFrontTop = cx - s * 10;
    const xBackMid = cx - s * sideBack;
    const xFrontMid = cx - s * sideFront;
    const xBackBot = cx - s * (sideBack + 16);
    const xFrontBot = cx - s * (sideFront - 12);
    // Wavy bottom hem across the hanging curtain
    const hem = [
      [xFrontBot, yBot - 16],
      [(xFrontBot * 0.68 + xBackBot * 0.32), yBot + 4],
      [(xFrontBot * 0.35 + xBackBot * 0.65), yBot - 10],
      [xBackBot, yBot + 6],
    ];
    pts = [
      [xFrontTop, yStart],
      [xFrontMid, yStart + H * 0.48],
      ...hem,
      [xBackMid - s * 10, yStart + H * 0.56],
      [xBackTop - s * 6, yStart + H * 0.14],
      [xBackTop + s * 18, yStart - 16],
    ];
    // Lit-side glossy sheen streaks following the back curve (light comes from facing/front side in side view)
    const xL = (t) => (xFrontTop * 0.35 + xBackTop * 0.65) + (xFrontBot * 0.35 + xBackBot * 0.65 - (xFrontTop * 0.35 + xBackTop * 0.65)) * t;
    streaks.push(
      brush(xL(0.18), yStart + H * 0.18, xL(0.45) - s * 12, yStart + H * 0.45, xL(0.72), yStart + H * 0.72, 11, { col: T.lt, tip: 0.12 }),
      brush(xL(0.24) - s * 22, yStart + H * 0.24, xL(0.55) - s * 28, yStart + H * 0.55, xL(0.84) - s * 16, yStart + H * 0.84, 7.5, { col: T.lt2, tip: 0.12 }),
      brush(xL(0.12) + s * 10, yStart + H * 0.12, xL(0.32) + s * 4, yStart + H * 0.32, xL(0.52) + s * 6, yStart + H * 0.52, 4.2, { col: T.ref, tip: 0.1 })
    );
    // Tapered dark strand lines
    for (const u of [0.22, 0.48, 0.72]) {
      const xa = xFrontTop + (xBackTop - xFrontTop) * u;
      const xb = xFrontBot + (xBackBot - xFrontBot) * u;
      strands.push(
        brush(xa, yStart + H * 0.14, (xa + xb) / 2 - s * 10, yStart + H * 0.55, xb, yBot - 18, 5.2, { col: T.dk, tip: 0.12 })
      );
    }
  } else {
    // Front, 3/4, or Back full curtain
    const shift = (!backView && view === '34') ? -dir * 22 : 0;
    const x0 = cx + shift;
    const hemPts = [];
    const N = 8;
    for (let k = 0; k <= N; k++) {
      const u = k / N;   // 0 (right) -> 1 (left)
      const x = (x0 + wBot) - (2 * wBot) * u;
      const wave = Math.sin(u * Math.PI * 3) * (H > 350 ? 12 : 7) + Math.sin(u * Math.PI) * 10;
      hemPts.push([x, yBot + wave]);
    }
    pts = [
      [x0 - wTop, yStart],
      [x0 + wTop, yStart],
      [x0 + wMid, yStart + H * 0.46],
      [x0 + wBot + 4, yBot - 36],
      ...hemPts,
      [x0 - wBot - 4, yBot - 36],
      [x0 - wMid, yStart + H * 0.46],
    ];
    // Lit-side sheen streaks on screen-left (matches INKL from screen-left in front/back)
    const sx1 = x0 - wMid * 0.66, sx2 = x0 - wMid * 0.42;
    streaks.push(
      brush(sx1 + 6, yStart + H * 0.18, sx1 - 10, yStart + H * 0.48, sx1 - 2, yStart + H * 0.82, 11.5, { col: T.lt, tip: 0.12 }),
      brush(sx2, yStart + H * 0.24, sx2 - 8, yStart + H * 0.56, sx2 - 4, yStart + H * 0.86, 7.5, { col: T.lt2, tip: 0.12 }),
      brush(sx1 - 12, yStart + H * 0.15, sx1 - 18, yStart + H * 0.36, sx1 - 12, yStart + H * 0.58, 4.4, { col: T.ref, tip: 0.1 })
    );
    // Tapered dark flow strands across width
    const strandUs = backView ? [-0.62, -0.30, 0.0, 0.30, 0.62] : [-0.74, -0.45, 0.45, 0.74];
    for (const u of strandUs) {
      const xa = x0 + u * wTop * 0.92;
      const xm = x0 + u * wMid * 0.96 + (u < 0 ? -6 : 6);
      const xb = x0 + u * wBot * 0.90;
      strands.push(
        brush(xa, yStart + H * 0.16, xm, yStart + H * 0.54, xb, yBot - 16, 5.2, { col: T.dk, tip: 0.12 })
      );
    }
  }

  const d = smooth(pts, true, 0.28);
  clipId = nid('hc');
  defs.push(`<clipPath id="${clipId}"><path d="${d}"/></clipPath>`);
  const shadowSide = view === 'side'
    ? `<rect x="${f(cx - (dir > 0 ? 280 : -20))}" y="${f(yStart)}" width="140" height="${f(H + 60)}" fill="#140d18" opacity="0.18"/>`
    : `<rect x="${f(cx + wMid * 0.28)}" y="${f(yStart)}" width="${f(wBot + 80)}" height="${f(H + 60)}" fill="#140d18" opacity="0.18"/>`;

  return [
    `<path d="${d}" fill="url(#${T.id})" stroke="none"/>`,
    `<g clip-path="url(#${clipId})">${shadowSide}${streaks.join('')}${strands.join('')}</g>`,
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${OUT_BODY}" stroke-linejoin="round" stroke-linecap="round"/>`,
  ];
}

// Back-view seamless head-to-cascade crown cover (in head space, R = 100, rendered inside spec.hat when view === 'back').
// Masks the round head's bottom chin outline at y = +100 so back-view long hair flows unbroken from crown to shoulders/waist/knees!
function backBridgeHat(H, wScreenAtNeck) {
  if (H.view !== 'back') return [];
  const K = 1.62, headW = 1.1;
  const hw = wScreenAtNeck / (K * headW);   // head-space half-width matching cascade width at y_head = +106
  const T_lt = tint(GUY_HAIR_COL, 0.22), T_lo = shade(GUY_HAIR_COL, 0.84, 1);
  const id = nid('bbg');
  const d = `M${f(-hw - 8)},18 C${f(-hw - 12)},64 ${f(-hw - 4)},96 ${f(-hw)},114 L${f(hw)},114 C${f(hw + 4)},96 ${f(hw + 12)},64 ${f(hw + 8)},18 Z`;
  const sideL = `M${f(-hw - 8)},18 C${f(-hw - 12)},64 ${f(-hw - 4)},96 ${f(-hw)},114`;
  const sideR = `M${f(hw + 8)},18 C${f(hw + 12)},64 ${f(hw + 4)},96 ${f(hw)},114`;
  return [
    `<g transform="translate(${f(H.cx)},${f(H.hy)})">` +
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="120">` +
    `<stop offset="0" stop-color="${GUY_HAIR_COL}"/><stop offset="1" stop-color="${T_lo}"/></linearGradient></defs>` +
    `<path d="${d}" fill="url(#${id})" stroke="none"/>` +
    `<path d="${sideL}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>` +
    `<path d="${sideR}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>` +
    brush(-hw * 0.62, 16, -hw * 0.64, 62, -hw * 0.60, 108, 6.4, { col: tint(GUY_HAIR_COL, 0.36), tip: 0.15 }) +
    brush(hw * 0.28, 22, hw * 0.30, 66, hw * 0.28, 106, 3.6, { col: shade(GUY_HAIR_COL, 0.62, 1), tip: 0.15 }) +
    `</g>`,
  ];
}

// Intact, red-tied virgin braid held in Guy's anatomical LEFT hand (Stage 6: short_braid).
// Uses wrapFist() from grips.mjs so the round black fist grips directly around the bound top tie.
function drawHeldBraid(hx, hy, defs, len = 330) {
  const T = hairGrad(defs, GUY_HAIR_COL, hy - 18, hy + len);
  const out = [];
  // Top tuft peeking just above fist
  out.push(
    `<path d="M${f(hx - 14)},${f(hy - 8)} Q${f(hx)},${f(hy - 32)} ${f(hx + 14)},${f(hy - 8)} Z" fill="${GUY_HAIR_COL}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`
  );
  // 8 woven glossy braid lobes tapering cleanly down
  const segs = 8;
  const segH = (len - 56) / segs;
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const y = hy + 20 + i * segH;
    const rx = 24 * (1 - 0.32 * t);
    const ry = segH * 0.68;
    const sideShift = (i % 2 ? 7 : -7) * (1 - 0.25 * t);
    out.push(
      `<ellipse cx="${f(hx + sideShift)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${T.id})" stroke="${INK}" stroke-width="7.5"/>`,
      brush(hx + sideShift - rx * 0.45, y - ry * 0.35, hx + sideShift - rx * 0.25, y, hx + sideShift - rx * 0.1, y + ry * 0.4, 4.8, { col: T.lt, tip: 0.15 })
    );
  }
  // Tapered silky brush tip below bottom tie
  const yTip = hy + 20 + segs * segH;
  out.push(
    `<path d="M${f(hx - 14)},${f(yTip - 4)} Q${f(hx - 20)},${f(yTip + 26)} ${f(hx + 2)},${f(yTip + 54)} Q${f(hx + 20)},${f(yTip + 24)} ${f(hx + 14)},${f(yTip - 4)} Z" fill="url(#${T.id})" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>`,
    brush(hx - 6, yTip + 4, hx - 7, yTip + 22, hx - 1, yTip + 40, 4.2, { col: T.lt, tip: 0.12 })
  );
  // ONE RED elastic tie band right below the fist + matching tie above the brush tip
  const tieBand = (y, w = 22) =>
    `<rect x="${f(hx - w)}" y="${f(y - 7)}" width="${f(w * 2)}" height="14" rx="7" fill="${BRAID_TIE_RED}" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M${f(hx - w * 0.55)},${f(y - 2)} L${f(hx + w * 0.15)},${f(y - 2)}" stroke="#ff9a9a" stroke-width="3" stroke-linecap="round"/>`;
  out.push(tieBand(hy + 14, 24), tieBand(yTip - 4, 17));
  // Round black fist wrapped squarely ON the top tie (grips.mjs)
  out.push(...wrapFist(hx, hy, 25));
  return out;
}

// Cascade configs per long stage (bodyTop = 333, shoulders ~ 385, bodyBot/waist = 695, knees ~ 845, feet = 1010)
const CASCADES = {
  shoulders: { yBot: 492, wTop: 156, wMid: 174, wBot: 178, sideBack: 170, sideFront: 42 },
  waist:     { yBot: 716, wTop: 160, wMid: 196, wBot: 204, sideBack: 192, sideFront: 36 },
  knees:     { yBot: 878, wTop: 162, wMid: 208, wBot: 214, sideBack: 208, sideFront: 30 },
};

// Build a complete char2d spec for the Guy at any of the 6 hair stages.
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
    spec = withHair(spec, 'sidePart', { col: GUY_HAIR_COL });
  } else if (stageKey === 'ears') {
    // Stage 2: grown-out shaggy curtains covering ears & brushing collar (all in head space via withHair)
    spec = withHair(spec, 'sidePart', {
      col: GUY_HAIR_COL,
      over: {
        top: 20,
        side: 15,
        sideIn: 78,
        sideLow: 48,
        drop: 38,
        bd: 46,
        napeY: 88,
        edge: { type: 'wavy', n: 5, len: 4 },
        fr: [-44, -58, -68, -56, -44],
        long: { len: 132, w: 108, hem: 'wavy' },
      },
    });
  } else if (CASCADES[stageKey]) {
    // Stages 3, 4, 5: lush centre/soft-part crown cap (never covering eyes) + full body-space cascade
    const cfg = CASCADES[stageKey];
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
        long: null,   // cascade is drawn in body space (behind/backOver) so it cleanly clears torso & legs!
      },
    });
    const prevHat = spec.hat;
    spec.hat = H => [...(prevHat ? prevHat(H) : []), ...backBridgeHat(H, cfg.wTop)];
    spec.dress = S => {
      S.behind = ctx => (ctx.view === 'back' ? [] : drawCascade(ctx, { ...cfg, backView: false }));
      S.backOver = ctx => drawCascade(ctx, { ...cfg, backView: true });
    };
  } else {
    throw new Error(`Unknown guy hair stage: ${stageKey}`);
  }

  // Stage 6: anatomical left hand raised slightly out to hold the intact red-tied braid clearly in ALL 4 views
  if (stageKey === 'short_braid') {
    spec.dress = S => {
      const top = S.bodyTop ?? 333, bot = S.bodyBot ?? 695, wB = S.wBot ?? 165.4;
      const shDx = 60 * (S.sizeK ?? 1.56), shY = top + 52, hdY = bot - 22;
      const holdY = top + 188;
      S.arms = ({ cx, view, dir = 1 }) => {
        const arc = (sx, sy, hx, hy, bow) => ({
          d: `M${f(sx)},${f(sy)} Q${f((sx + hx) / 2 + bow)},${f((sy + hy) / 2)} ${f(hx)},${f(hy - 6)}`,
          hand: [hx, hy],
        });
        if (view === 'side') {
          const hx = cx + dir * (wB * 0.82 + 46);
          return { front: arc(cx + dir * 8, shY + 35, hx, holdY, -dir * 14) };
        }
        if (view === '34') {
          const hxHold = cx + dir * (wB + 46);
          return {
            front: arc(cx - dir * shDx, shY + 35, cx - dir * 0.85 * wB, hdY, -dir * 0.2 * wB),
            back: arc(cx + dir * shDx, shY, hxHold, holdY, dir * 20),
          };
        }
        if (view === 'back') {
          // Anatomical left hand sits on screen-left (-x) when seen from behind
          const hxHold = cx - (wB + 46);
          return {
            front: [
              arc(cx - shDx, shY, hxHold, holdY, -24),
              arc(cx + shDx, shY, cx + wB + 14, hdY, 22),
            ],
          };
        }
        // Front view: anatomical left hand sits on screen-right (+x)
        const hxHold = cx + (wB + 46);
        return {
          front: [
            arc(cx - shDx, shY, cx - (wB + 14), hdY, -22),
            arc(cx + shDx, shY, hxHold, holdY, 24),
          ],
        };
      };
      S.props = ctx => {
        const { cx, view, dir = 1, defs } = ctx;
        const hx = view === 'side' ? cx + dir * (wB * 0.82 + 46) : cx + (view === '34' ? dir : 1) * (wB + 46);
        return drawHeldBraid(hx, holdY, defs, 330);
      };
      // In back view, S.props is skipped by char2d.mjs — render the held braid on screen-left in S.behind!
      S.behind = ctx => {
        if (ctx.view !== 'back') return [];
        const hx = ctx.cx - (wB + 46);
        return drawHeldBraid(hx, holdY, ctx.defs, 330);
      };
    };
  }

  return buildChar(spec, x);
}
