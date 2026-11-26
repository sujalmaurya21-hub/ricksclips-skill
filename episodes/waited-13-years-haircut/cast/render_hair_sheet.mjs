// Renders the 7-stage x 4-view (28-tile) full-body hair test sheet for the Guy.
// Run on Google Colab T4:
//   node episodes/waited-13-years-haircut/cast/render_hair_sheet.mjs \
//     /content/drive/MyDrive/RicksClips_Cloud/episodes/waited-13-years-haircut/tests/hair_sheet_v3.png

import fs from 'fs';
import path from 'path';
import { drawCharacter } from '../../../templates/vector2d_characters/code/char2d.mjs';
import { GUY_HAIR_STAGES, buildGuyStage } from './guy_hair.mjs';

const outPath = process.argv[2] || 'episodes/waited-13-years-haircut/out/hair_sheet_v3.png';

// Same 3-way Playwright import fallback as tools/check_views.mjs
let chromium;
for (const p of ['playwright', '../../../templates/threejs_film/node_modules/playwright/index.mjs', '/opt/node-tools/node_modules/playwright/index.mjs']) {
  try { ({ chromium } = await import(p)); break; } catch {}
}
if (!chromium) {
  console.error('STOP: playwright not found. Run colab/setup_colab.sh first.');
  process.exit(1);
}

const VIEWS = [
  ['front', 1, 'FRONT'],
  ['34',    1, '3/4'],
  ['side',  1, 'SIDE'],
  ['back',  1, 'BACK'],
];

// Full-body SVG crop: cx = 300, y = -10..1055 (crown ~ y=20, ears ~ 227, shoulders ~ 385, waist ~ 695, knees ~ 850, feet = 1010)
const VB_X = 20, VB_Y = -10, VB_W = 560, VB_H = 1070;
const TW = 260, TH = Math.round(TW * VB_H / VB_W);   // 260 x 497 px per tile
const LABEL_W = 195, GAP = 10, PAD = 16, HEADER_H = 66, ROW_HDR = 24;

// Deduplicate accidental duplicate attributes on any SVG tag (matches hairlib_sheet.mjs)
const dedupAttrs = s => s.replace(/<[a-zA-Z][^>]*>/g, tag => {
  const seen = new Set();
  return tag.replace(/\s([a-zA-Z:-]+)="[^"]*"/g, (m, k) => seen.has(k) ? '' : (seen.add(k), m));
});

const yToPx = y => Math.round(((y - VB_Y) / VB_H) * TH);
const GUIDES = [
  { label: 'EARS',      y: 235 },
  { label: 'SHOULDERS', y: 385 },
  { label: 'WAIST',     y: 695 },
  { label: 'KNEES',     y: 850 },
];

let html = `
<div style="position:absolute;left:${PAD}px;top:12px;font:700 22px sans-serif;color:#1d2538">
  HE WAITED 13 YEARS FOR A HAIRCUT — ONE-CHARACTER HAIR TEST (7 STAGES × 4 VIEWS)
</div>
<div style="position:absolute;left:${PAD}px;top:40px;font:500 13px sans-serif;color:#4f5a70">
  Base: bibleChar('newdad') [standard] · Outfit: hoodieZip (#257c7a) · Hair: #2a222b · ONE RED tie: #cf2e2e · Locked templates/ untouched
</div>`;

for (let r = 0; r < GUY_HAIR_STAGES.length; r++) {
  const st = GUY_HAIR_STAGES[r];
  const rowY = HEADER_H + r * (TH + ROW_HDR + GAP);

  // Left stage label + subtle length guide callouts
  html += `
  <div style="position:absolute;left:${PAD}px;top:${rowY + ROW_HDR}px;width:${LABEL_W - 10}px;height:${TH}px;background:#f4f6fa;border:1px solid #cbd3e0;border-radius:6px;box-sizing:border-box;padding:10px;font-family:sans-serif">
    <div style="font-weight:700;font-size:15px;color:#1b2848;margin-bottom:4px">${st.label}</div>
    <div style="font-size:12px;color:#55627a;line-height:1.35">${st.note}</div>`;
  for (const g of GUIDES) {
    html += `<div style="position:absolute;left:10px;right:8px;top:${yToPx(g.y) - 8}px;font:700 10px sans-serif;color:#7b879e;border-bottom:1px dashed #c4cddc;text-align:right;padding-bottom:1px">${g.label}</div>`;
  }
  html += `</div>`;

  for (let c = 0; c < VIEWS.length; c++) {
    const [v, d, vLabel] = VIEWS[c];
    const tileX = PAD + LABEL_W + c * (TW + GAP);
    const S = await buildGuyStage(st.key, 300);
    S.view = v;
    S.dir = d;
    const rendered = drawCharacter(S);
    const guideLines = GUIDES.map(g =>
      `<line x1="${VB_X}" y1="${g.y}" x2="${VB_X + VB_W}" y2="${g.y}" stroke="#d8dfe9" stroke-width="2" stroke-dasharray="8 8"/>`
    ).join('');
    const svg = dedupAttrs(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB_X} ${VB_Y} ${VB_W} ${VB_H}" width="${TW}" height="${TH}">` +
      `<defs>${rendered.defs}</defs>${guideLines}${rendered.body}</svg>`
    );
    const b64 = Buffer.from(svg).toString('base64');
    if (r === 0) {
      html += `<div style="position:absolute;left:${tileX}px;top:${rowY}px;width:${TW}px;text-align:center;font:700 13px sans-serif;color:#2e3d5e">${vLabel}</div>`;
    }
    html += `
    <div style="position:absolute;left:${tileX}px;top:${rowY + ROW_HDR}px;width:${TW}px;height:${TH}px;background:#ffffff;border:1px solid #c5cddb;border-radius:4px;overflow:hidden">
      <img width="${TW}" height="${TH}" src="data:image/svg+xml;base64,${b64}"/>
      <div style="position:absolute;left:6px;top:4px;font:700 11px sans-serif;color:#7a869a;background:rgba(255,255,255,0.8);padding:1px 4px;border-radius:3px">${vLabel}</div>
    </div>`;
  }
}

const W = PAD * 2 + LABEL_W + VIEWS.length * TW + (VIEWS.length - 1) * GAP;
const H = HEADER_H + GUY_HAIR_STAGES.length * (TH + ROW_HDR + GAP) + PAD;

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><body style="margin:0;background:#e6ebf2;position:relative;width:${W}px;height:${H}px">${html}</body></html>`, { waitUntil: 'load' });
await page.screenshot({ path: outPath, fullPage: true });
await browser.close();

const stat = fs.statSync(outPath);
console.log(`HAIR_SHEET_OK path=${outPath} bytes=${stat.size} (${(stat.size / 1024).toFixed(1)} KB) grid=${W}x${H}`);
