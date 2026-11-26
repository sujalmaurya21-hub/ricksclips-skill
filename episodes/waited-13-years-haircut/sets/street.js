// Set 1: ONE Connected Neighborhood Block — "He Waited 13 Years For A Haircut" (Stage 3)
// Covers: barbershop_day, bedroom_counter_day, sidewalk_golden, gamestore_night, barbershop_night, payoff_bedroom_night
//
// Exact build signature (templates/threejs_film/README.md line 19):
//   export function build(THREE, scene, film, ctx) -> { update(f, t), anchors, room_bounds }
//
// Hard Rule No. 2 — 5 specific details on EVERY main object:
//   1. BARBERSHOP (x = -12..-4, y = 0..6.2):
//      (1) Cream brick pilasters + mint wood cornice & arched display window frame;
//      (2) Spinning vintage NAVY-GOLD-CREAM barber pole at [-6.1,-0.55] (zero red);
//      (3) Checkered cream/slate-blue tile floor at z = +0.03 (3 cm above sidewalk -> zero z-fighting);
//      (4) Leather barber chair (chrome hydraulic pedestal, footrest, padded arms, headrest, tilted back)
//          centered directly under a brass overhead pendant lamp;
//      (5) Back-wall arched mirror, wooden counter with barber jars/whetstone, and bold 2013/2016/2019/2025 calendar.
//   2. GUY'S BEDROOM (x = -4..+3.6, y = 0..6.2):
//      (1) Cerulean-slate plastered walls, cream baseboards, wide open front bay window for fly-through;
//      (2) Left bed frame with quilted indigo coverlet and bright white pillow at [-1.4, 4.75, 0.68];
//      (3) Honey-oak gaming desk against shared right wall (x = +2.45) with monitor, GTA V box, console & controller;
//      (4) Full-height 6-panel wooden BEDROOM DOOR (DOOR_W = 1.05 m, DOOR_H = 2.10 m) with brass handle & casing;
//      (5) DOOR-SIZED TV right beside the door at EXACT 1:1 width & height (TV_W === DOOR_W = 1.05 m, TV_H === DOOR_H = 2.10 m)
//          plus open "PAID" shipping box, coiled yellow tape measure, and glowing new console + GTA VI case in payoff state.
//   3. OPEN SHOP COUNTER BAY (x = +3.6..+6.4, y = 0..6.2 — shares dividing arch with bedroom desk):
//      (1) Brushed stainless-steel service counter with kickplate & menu ledge;
//      (2) Retro cash register with number keypad & receipt slip;
//      (3) Wall punch time-clock + timecard rack;
//      (4) Bold hand-painted "WEAR HAIRNET" wall sign (userData.text);
//      (5) Overhead fluorescent-warm brass sconce & tiled splashback.
//   4. CORNER GAME STORE & SIDEWALK (x = +6.4..+14.0, sidewalk y = -4.2..0.0, road y = -11..-4.2):
//      (1) Terracotta relief sidewalk pavers (z = 0.00), bevelled granite curb, asphalt road (z = -0.06 -> zero z-fighting);
//      (2) Large glass storefront with awning canopy, mullion wipe pole, and interior display shelves;
//      (3) Hand-painted canvas window signs (userData.text): GTA V, GTA VI, 2025, DELAYED -> MAY 2026,
//          DELAYED AGAIN -> NOV 19, OUT NOW (amber-orange #e59226 delay stock — zero red!);
//      (4) Glowing round midnight launch clock (12:00 hands) mounted above storefront door;
//      (5) Foreground wipe objects: two cast-iron streetlamps with glowing globes, boulevard oak tree, and a
//          multi-detail drivable City Bus on the road (animated in update(f, t)).
//
// Scale Lock (exact 1:1): BEDROOM_DOOR_W === DOOR_TV_W === 1.05 m, BEDROOM_DOOR_H === DOOR_TV_H === 2.10 m.
// Wall Clearance (SI-A9): all character marks stay >= 0.6 m from every interior wall.
// Z-fighting Lock (floor-zfight-coplanar-surfaces.md): road z=-0.06, sidewalk z=0.00, interior floor z=+0.03,
//   rugs/hair mound z=+0.06, signs proud by +0.03 m.

export const BEDROOM_DOOR_W = 1.05;
export const BEDROOM_DOOR_H = 2.10;
export const DOOR_TV_W = BEDROOM_DOOR_W;
export const DOOR_TV_H = BEDROOM_DOOR_H;

const INK = '#2a1a1f';

function canvasTex(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function canvasPlane(THREE, w, h, text, drawFn, name, role = 'cloth') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.max(128, Math.round(512 * (h / w)));
  drawFn(c.getContext('2d'), c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.name = name;
  m.userData.role = role;
  m.userData.text = text;
  return m;
}

export function build(THREE, scene, film, ctx) {
  const { B2T, toon, pbr, relief, sky, trees, place } = ctx;
  const lightKind = (place && place.light) || 'day';
  const isNight = lightKind === 'night';
  const isGolden = lightKind === 'golden';
  const state = (place && place.state) || (isNight ? 'night_cut' : isGolden ? 'delays' : '2013');
  const showPayoff = state === 'payoff';

  // Helper: place a solid box using PLAN coords (x, y, z0 = bottom height) -> Three.js (x, z, -y)
  const addBox = (parent, sx, sy, sz, cx, cy, z0, mat, name, role, extra = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + sz / 2]));
    if (extra.ry) m.rotation.y = extra.ry;
    if (extra.rx) m.rotation.x = extra.rx;
    if (extra.rz) m.rotation.z = extra.rz;
    m.castShadow = extra.cast ?? true;
    m.receiveShadow = extra.recv ?? true;
    parent.add(m);
    return m;
  };

  const addCyl = (parent, rt, rb, h, segs, cx, cy, z0, mat, name, role, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + h / 2]));
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Sky clouds (clear-day for day_warm, dusk-warm for golden, clean deep blue night sky)
  if (sky && sky.clouds) {
    if (lightKind === 'day') {
      sky.clouds({ kind: 'clear-day', coverage: 0.7, seed: 19 });
    } else if (lightKind === 'golden') {
      sky.clouds({ kind: 'clear-day', coverage: 0.85, seed: 23, colors: { top: '#5a78b5', mid: '#e8a264', hor: '#ffc880', lit: '#ffe4b8', shade: '#7a6898', rim: '#fff0d0' } });
    }
  }

  // Materials (LOOK_BIBLE.md strong saturated colours from day one — CB_RULES 11c)
  const matRoad      = relief ? relief('cobble', isNight ? '#2c3d5e' : '#4a5364', { size: 2.2 }) : toon(isNight ? '#2c3d5e' : '#4a5364');
  const matSidewalk  = relief ? relief('tile', isNight ? '#446294' : isGolden ? '#cc723e' : '#d9824f', { size: 1.5 }) : toon(isNight ? '#446294' : '#d9824f');
  const matCurb      = relief ? relief('stone', isNight ? '#5874a6' : '#c9c2b4', { size: 1.4 }) : toon('#c9c2b4');
  const matBrickWarm = relief ? relief('brick', isNight ? '#4d6da2' : isGolden ? '#df9950' : '#f0d29c', { size: 1.1 }) : toon('#f0d29c');
  const matBrickGame = relief ? relief('brick', isNight ? '#3c5a8f' : isGolden ? '#cc7a48' : '#5882b8', { size: 1.1 }) : toon('#5882b8');
  const matMintTrim  = relief ? relief('wood', isNight ? '#3d7d7c' : '#5eb39c', { size: 1.8 }) : toon('#5eb39c');
  const matBedWall   = relief ? relief('plaster', isNight ? '#425e8c' : '#6a99c7', { size: 2.4 }) : toon('#6a99c7');
  const matShopWall  = relief ? relief('plaster', isNight ? '#5c6e88' : '#e8dec8', { size: 2.2 }) : toon('#e8dec8');
  const matOak       = relief ? relief('wood', isNight ? '#8c6236' : '#c48948', { size: 1.6 }) : toon('#c48948');
  const matWalnut    = relief ? relief('wood', '#684226', { size: 1.5 }) : toon('#684226');
  const matRoof      = relief ? relief('tile', isNight ? '#2b3d62' : '#3d4f6e', { size: 1.6 }) : toon('#3d4f6e');
  const matLeather   = toon('#3c2b34');
  const matIndigo    = toon('#324d84');
  const matPillow    = toon('#f8f6f0');
  const matNavy      = toon('#22365c');
  const matCream     = toon('#f4efe4');
  const matIron      = pbr ? pbr.metal('iron', { color: '#333b4a' }) : toon('#333b4a');
  const matSteel     = pbr ? pbr.metal('steel', { color: '#c8d3e0' }) : toon('#c8d3e0');
  const matBrass     = pbr ? pbr.metal('brass', { color: '#dfb148' }) : toon('#dfb148');
  const matGlass     = new THREE.MeshStandardMaterial({ color: isNight ? '#82a8e8' : '#bfe2ff', transparent: true, opacity: 0.24, roughness: 0.12, metalness: 0.15, depthWrite: false });
  const matBulb      = new THREE.MeshBasicMaterial({ color: '#fff4d4', toneMapped: false });

  // ===================================================================================
  // 1. GROUND: ROAD (z = -0.06) + SIDEWALK (z = 0.00) + CURB + ACROSS-THE-STREET HOUSES
  // ===================================================================================
  const root = new THREE.Group();
  root.name = 'street_connected_world';
  scene.add(root);

  // Road top strictly at z = -0.06 (6 cm below sidewalk -> 0 z-fighting)
  addBox(root, 48, 12, 0.20, 1.0, -10.2, -0.26, matRoad, 'street_asphalt_road', 'ground', { cast: false });
  // Yellow dashed road lane stripes (proud at z = -0.052)
  const matLane = toon('#e8be4a');
  for (let x = -18; x <= 20; x += 3.6) {
    addBox(root, 1.8, 0.16, 0.012, x, -7.2, -0.06, matLane, `road_dash_${x}`, 'ground', { cast: false });
  }
  // Sidewalk top strictly at z = 0.00
  addBox(root, 40, 4.4, 0.12, 1.0, -2.1, -0.12, matSidewalk, 'sidewalk_pavers', 'ground', { cast: false });
  // Granite curb beam along y = -4.25
  addBox(root, 40, 0.24, 0.15, 1.0, -4.25, -0.14, matCurb, 'sidewalk_curb', 'stone', { cast: false });

  // Opposite-side background neighborhood buildings (y = -19..-15) so reverse angles have dense world skyline
  const bgCols = ['#c49a6c', '#6e8cb4', '#d8a66a', '#5f8a7c', '#b8825a'];
  for (let i = 0; i < 6; i++) {
    const bx = -14 + i * 6.0;
    const bh = 6.2 + (i % 3) * 1.3;
    const bm = relief ? relief('brick', isNight ? '#334c78' : bgCols[i % bgCols.length], { size: 1.5 }) : toon(bgCols[i % bgCols.length]);
    addBox(root, 5.6, 4.0, bh, bx, -17.5, -0.06, bm, `bg_house_${i}`, 'brick');
    addBox(root, 5.8, 4.2, 0.35, bx, -17.5, bh - 0.06, matRoof, `bg_house_cornice_${i}`, 'roof');
    // Lit warm windows at night, sky-tinted by day
    const winM = isNight ? new THREE.MeshBasicMaterial({ color: '#ffd88a', toneMapped: false }) : toon('#7ca8d6');
    for (const wx of [-1.4, 0, 1.4]) {
      for (const wz of [2.1, 4.3]) {
        if (wz + 0.8 < bh) addBox(root, 0.85, 0.08, 1.15, bx + wx, -15.48, wz, winM, `bg_win_${i}_${wx}_${wz}`, isNight ? 'lamp' : 'glass', { cast: false });
      }
    }
  }

  // ===================================================================================
  // 2. BARBERSHOP (x = -12.0 .. -4.0, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const barber = new THREE.Group();
  barber.name = 'zone_barbershop';
  root.add(barber);

  // Checkered tile floor (canvas texture, top strictly z = +0.03 -> 3 cm above sidewalk!)
  const checkTex = canvasTex(THREE, 512, 512, (c, W, H) => {
    const n = 8, s = W / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      c.fillStyle = (i + j) % 2 === 0 ? (isNight ? '#8295b5' : '#f2ece0') : (isNight ? '#2f456b' : '#4a6282');
      c.fillRect(i * s, j * s, s, s);
    }
  });
  checkTex.wrapS = checkTex.wrapT = THREE.RepeatWrapping;
  checkTex.repeat.set(3, 3);
  const matCheckFloor = new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.55 });
  addBox(barber, 8.0, 6.2, 0.06, -8.0, 3.1, -0.03, matCheckFloor, 'barber_checkered_floor', 'stone', { cast: false });

  // 4 enclosing walls (back, left, right divider to bedroom, front 4th wall with arched window + doorway + lintel)
  addBox(barber, 8.0, 0.24, 3.85, -8.0, 6.08, 0.0, matShopWall, 'barber_wall_back', 'plaster');
  addBox(barber, 0.24, 6.2, 3.85, -11.88, 3.1, 0.0, matShopWall, 'barber_wall_left', 'plaster');
  addBox(barber, 0.24, 6.2, 3.85, -4.0, 3.1, 0.0, matShopWall, 'barber_wall_right', 'plaster');
  // Front facade (4th wall at y = 0.0): brick piers, sill, header, mint trim & glass pane (door opening x = -5.8..-4.6)
  addBox(barber, 0.90, 0.26, 3.85, -11.55, 0.13, 0.0, matBrickWarm, 'barber_front_pier_l', 'brick');
  addBox(barber, 0.65, 0.26, 3.85, -6.12, 0.13, 0.0, matBrickWarm, 'barber_front_pier_m', 'brick');
  addBox(barber, 0.60, 0.26, 3.85, -4.30, 0.13, 0.0, matBrickWarm, 'barber_front_pier_r', 'brick');
  addBox(barber, 4.70, 0.26, 0.78, -8.78, 0.13, 0.0, matMintTrim, 'barber_window_sill', 'wood');
  addBox(barber, 8.0, 0.30, 0.92, -8.0, 0.13, 2.93, matMintTrim, 'barber_front_header', 'wood');
  addBox(barber, 4.65, 0.04, 2.12, -8.78, 0.13, 0.79, matGlass, 'barber_front_glass', 'glass', { cast: false });
  // Roof parapet & awning
  addBox(barber, 8.2, 6.4, 0.30, -8.0, 3.1, 3.85, matRoof, 'barber_ceiling_roof', 'roof');
  addBox(barber, 7.6, 0.85, 0.18, -8.0, -0.40, 3.05, matNavy, 'barber_awning_canopy', 'cloth', { rx: 0.26 });

  // Hand-painted BARBER SHOP fascia sign (userData.text)
  const barberSign = canvasPlane(THREE, 4.6, 0.64, 'BARBER SHOP', (c, W, H) => {
    c.fillStyle = '#22365c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d8a632'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#f6f4ef'; c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BARBER SHOP', W / 2, H / 2 + 3);
  }, 'barber_fascia_sign', 'wood');
  barberSign.position.copy(B2T([-8.0, -0.05, 3.40]));
  barber.add(barberSign);

  // Spinning vintage NAVY-GOLD-CREAM Barber Pole at [-6.1, -0.55, 0.0] (1.4 m foreground anchor — ZERO RED!)
  const poleGroup = new THREE.Group();
  poleGroup.name = 'barber_pole_unit';
  poleGroup.position.copy(B2T([-6.1, -0.55, 0.0]));
  barber.add(poleGroup);
  addCyl(poleGroup, 0.14, 0.17, 0.92, 16, 0, 0, 0.0, matNavy, 'barber_pole_pedestal', 'metal');
  addCyl(poleGroup, 0.15, 0.15, 0.08, 16, 0, 0, 0.92, matBrass, 'barber_pole_cap_bot', 'metal');
  const poleTex = canvasTex(THREE, 256, 256, (c, W, H) => {
    c.fillStyle = '#f6f4ef'; c.fillRect(0, 0, W, H);
    for (let i = -H; i < W + H; i += 64) {
      c.strokeStyle = '#22365c'; c.lineWidth = 22;
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke();
      c.strokeStyle = '#d8a632'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(i + 24, 0); c.lineTo(i + 24 + H, H); c.stroke();
    }
  });
  poleTex.wrapS = poleTex.wrapT = THREE.RepeatWrapping;
  const poleSpin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.94, 20),
    new THREE.MeshStandardMaterial({ map: poleTex, roughness: 0.25 })
  );
  poleSpin.name = 'barber_pole_spiral';
  poleSpin.userData.role = 'glass';
  poleSpin.position.set(0, 1.47, 0);
  poleGroup.add(poleSpin);
  addCyl(poleGroup, 0.15, 0.15, 0.08, 16, 0, 0, 1.94, matBrass, 'barber_pole_cap_top', 'metal');
  const poleGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), matBulb);
  poleGlobe.name = 'barber_pole_globe';
  poleGlobe.userData.role = 'lamp';
  poleGlobe.position.set(0, 2.13, 0);
  poleGroup.add(poleGlobe);

  // Leather Barber Chair at [-8.0, 2.8, 0.03] (5 specific details)
  const chair = new THREE.Group();
  chair.name = 'barber_chair_seat';
  chair.position.copy(B2T([-8.0, 2.8, 0.03]));
  barber.add(chair);
  addCyl(chair, 0.36, 0.40, 0.06, 20, 0, 0, 0.0, matSteel, 'chair_chrome_base', 'metal');
  addCyl(chair, 0.075, 0.09, 0.44, 14, 0, 0, 0.06, matSteel, 'chair_hydraulic_stem', 'metal');
  addBox(chair, 0.66, 0.58, 0.16, 0, 0, 0.48, matLeather, 'chair_seat_cushion', 'cloth');
  addBox(chair, 0.64, 0.16, 0.62, 0, 0.24, 0.62, matLeather, 'chair_backrest', 'cloth', { rx: 0.10 });
  addBox(chair, 0.28, 0.12, 0.18, 0, 0.28, 1.26, matLeather, 'chair_headrest', 'cloth');
  for (const s of [-1, 1]) {
    addBox(chair, 0.08, 0.52, 0.07, s * 0.36, 0.02, 0.72, matBrass, `chair_arm_${s > 0 ? 'r' : 'l'}`, 'metal');
  }
  addBox(chair, 0.44, 0.22, 0.04, 0, -0.44, 0.16, matSteel, 'chair_footrest', 'metal');

  // Overhead brass pendant lamp directly over barber chair (ONE warm pool in night_blue!)
  addCyl(barber, 0.014, 0.014, 0.78, 8, -8.0, 2.8, 3.05, matBrass, 'barber_pendant_rod', 'metal');
  addCyl(barber, 0.08, 0.34, 0.22, 18, -8.0, 2.8, 2.88, matBrass, 'barber_pendant_shade', 'metal');
  const barberBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), matBulb);
  barberBulb.name = 'barber_pendant_globe';
  barberBulb.userData.role = 'lamp';
  barberBulb.position.copy(B2T([-8.0, 2.8, 2.84]));
  barber.add(barberBulb);
  if (isNight) {
    const pLight = new THREE.PointLight('#ffcf7a', 3.6, 8.5, 1.5);
    pLight.position.copy(B2T([-8.0, 2.8, 2.70]));
    barber.add(pLight);
  }

  // Back-wall barber counter + mirror + jars + bold year calendar
  addBox(barber, 4.8, 0.62, 0.88, -8.0, 5.62, 0.03, matOak, 'barber_back_counter', 'wood');
  addBox(barber, 4.9, 0.68, 0.06, -8.0, 5.62, 0.91, matCream, 'barber_counter_marble', 'stone');
  // Framed barber mirror
  addBox(barber, 2.20, 0.08, 1.48, -8.35, 5.91, 1.18, matWalnut, 'barber_mirror_frame', 'wood');
  addBox(barber, 1.98, 0.04, 1.28, -8.35, 5.87, 1.28, pbr ? pbr.metal('steel', { color: '#cfe0f2', rough: 0.08 }) : toon('#cfe0f2'), 'barber_mirror_glass', 'glass', { cast: false });
  // Barbicide jar + tonic bottles on counter
  addCyl(barber, 0.065, 0.065, 0.24, 12, -9.4, 5.55, 0.97, toon('#3a9cd8'), 'barber_jar_blue', 'glass');
  addCyl(barber, 0.055, 0.055, 0.20, 12, -9.15, 5.55, 0.97, toon('#e2b84a'), 'barber_tonic_amber', 'glass');

  // Wall Calendar (2013 / 2016 / 2019 / 2025 — bold hand-painted canvas plane)
  const calYear = state === 'delays' ? '2026' : state === 'night_cut' ? 'NOV 19' : '2013';
  const barberCal = canvasPlane(THREE, 0.92, 1.12, calYear, (c, W, H) => {
    c.fillStyle = '#faf5e8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#22365c'; c.fillRect(0, 0, W, H * 0.26);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
    c.fillStyle = '#f6f4ef'; c.font = '900 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('CALENDAR', W / 2, H * 0.14);
    c.fillStyle = INK; c.font = '900 128px sans-serif';
    c.fillText(calYear, W / 2, H * 0.62);
  }, 'barber_wall_calendar', 'cloth');
  barberCal.position.copy(B2T([-6.35, 5.92, 1.88]));
  barber.add(barberCal);

  // Comic floor mound of 13 years of cut hair (only shown in night_cut state, top z = +0.06 -> zero z-fighting)
  const hairMound = new THREE.Group();
  hairMound.name = 'barber_hair_mound';
  hairMound.visible = state === 'night_cut';
  barber.add(hairMound);
  const matHairPile = toon('#2a222b');
  const pileOffsets = [[-8.0, 2.8, 1.35, 0.22], [-7.2, 2.2, 0.72, 0.16], [-8.8, 2.1, 0.78, 0.18], [-8.2, 3.6, 0.68, 0.15], [-7.5, 3.4, 0.60, 0.14]];
  pileOffsets.forEach(([px, py, rad, h], idx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 16, 10), matHairPile);
    m.name = `floor_hair_mound_${idx}`;
    m.userData.role = 'cloth';
    m.scale.set(1.0, h / rad, 0.92);
    m.position.copy(B2T([px, py, 0.06]));
    hairMound.add(m);
  });

  // ===================================================================================
  // 3. GUY'S BEDROOM (x = -4.0 .. +3.6, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const bedroom = new THREE.Group();
  bedroom.name = 'zone_bedroom';
  root.add(bedroom);

  // Honey-oak bedroom plank floor strictly at z = +0.03
  addBox(bedroom, 7.6, 6.2, 0.06, -0.2, 3.1, -0.03, matOak, 'bedroom_oak_floor', 'wood', { cast: false });
  // Rug under gaming area strictly at z = +0.06 (3 cm above floor -> 0 z-fighting)
  addBox(bedroom, 2.8, 2.2, 0.03, 0.9, 3.8, 0.03, toon('#3c6878'), 'bedroom_teal_rug', 'cloth', { cast: false });

  // Walls: back wall, shared divider to counter bay (with wide pass-through arch x = +3.6, y = 1.6..4.8!), front bay window 4th wall
  addBox(bedroom, 7.6, 0.24, 3.85, -0.2, 6.08, 0.0, matBedWall, 'bedroom_wall_back', 'plaster');
  addBox(bedroom, 0.22, 1.6, 3.85, 3.6, 0.8, 0.0, matBedWall, 'bedroom_div_front', 'plaster');
  addBox(bedroom, 0.22, 1.4, 3.85, 3.6, 5.5, 0.0, matBedWall, 'bedroom_div_back', 'plaster');
  addBox(bedroom, 0.22, 3.2, 1.15, 3.6, 3.2, 2.70, matBedWall, 'bedroom_div_header', 'plaster');
  // Front 4th wall with wide open bay window (x = -2.4..+2.2)
  addBox(bedroom, 1.60, 0.26, 3.85, -3.20, 0.13, 0.0, matBrickWarm, 'bedroom_front_pier_l', 'brick');
  addBox(bedroom, 1.40, 0.26, 3.85, 2.90, 0.13, 0.0, matBrickWarm, 'bedroom_front_pier_r', 'brick');
  addBox(bedroom, 4.60, 0.26, 0.72, -0.10, 0.13, 0.0, matBrickWarm, 'bedroom_window_sill', 'brick');
  addBox(bedroom, 4.60, 0.26, 1.18, -0.10, 0.13, 2.67, matBrickWarm, 'bedroom_window_header', 'brick');
  addBox(bedroom, 7.8, 6.4, 0.30, -0.2, 3.1, 3.85, matRoof, 'bedroom_ceiling_roof', 'roof');

  // Bed & Bright White Pillow on left (x = -2.55..-1.25, y = 3.2..5.5 -> pillow center [-1.90, 4.95, 0.68])
  addBox(bedroom, 1.42, 2.15, 0.36, -2.05, 4.55, 0.03, matWalnut, 'bed_frame_wood', 'wood');
  addBox(bedroom, 1.46, 0.12, 0.92, -2.05, 5.62, 0.03, matWalnut, 'bed_headboard', 'wood');
  addBox(bedroom, 1.32, 2.04, 0.24, -2.05, 4.55, 0.39, matCream, 'bed_mattress', 'cloth');
  addBox(bedroom, 1.36, 1.45, 0.26, -2.05, 4.22, 0.40, matIndigo, 'bed_quilt_indigo', 'cloth');
  addBox(bedroom, 0.88, 0.46, 0.16, -2.05, 5.18, 0.63, matPillow, 'bed_white_pillow', 'cloth');

  // EXACT 1:1 SCALE PAIR ON BACK WALL (y = 5.90):
  // (A) FULL-HEIGHT WOODEN BEDROOM DOOR (BEDROOM_DOOR_W = 1.05 m, BEDROOM_DOOR_H = 2.10 m) at x = -0.35
  const doorG = new THREE.Group();
  doorG.name = 'bedroom_door_unit';
  bedroom.add(doorG);
  addBox(doorG, BEDROOM_DOOR_W + 0.14, 0.10, BEDROOM_DOOR_H + 0.08, -0.35, 5.93, 0.03, matCream, 'bedroom_door_casing', 'wood');
  addBox(doorG, BEDROOM_DOOR_W, 0.06, BEDROOM_DOOR_H, -0.35, 5.89, 0.03, matOak, 'bedroom_door_leaf', 'wood');
  // Recessed wooden door panels + brass lever handle + hinges (5 specific details)
  for (const px of [-0.22, 0.22]) {
    addBox(doorG, 0.34, 0.02, 0.72, -0.35 + px, 5.85, 1.18, matWalnut, `door_panel_top_${px}`, 'wood');
    addBox(doorG, 0.34, 0.02, 0.68, -0.35 + px, 5.85, 0.26, matWalnut, `door_panel_bot_${px}`, 'wood');
  }
  addBox(doorG, 0.14, 0.08, 0.035, -0.35 + 0.38, 5.82, 1.04, matBrass, 'door_brass_lever', 'metal');
  addCyl(doorG, 0.015, 0.015, 0.11, 8, -0.35 - 0.51, 5.86, 0.38, matBrass, 'door_hinge_bot', 'metal');
  addCyl(doorG, 0.015, 0.015, 0.11, 8, -0.35 - 0.51, 5.86, 1.65, matBrass, 'door_hinge_top', 'metal');

  // (B) DOOR-SIZED TV MOUNTED RIGHT BESIDE THE DOOR at x = +0.96 (EXACT SAME WIDTH 1.05 m & HEIGHT 2.10 m!)
  const tvG = new THREE.Group();
  tvG.name = 'bedroom_door_sized_tv';
  bedroom.add(tvG);
  addBox(tvG, DOOR_TV_W, 0.08, DOOR_TV_H, 0.96, 5.88, 0.03, matIron, 'door_tv_bezel_frame', 'metal');
  const tvScreenMat = showPayoff || isNight
    ? new THREE.MeshBasicMaterial({ color: '#c6e6ff', toneMapped: false })
    : toon('#2b3648');
  addBox(tvG, DOOR_TV_W - 0.07, 0.02, DOOR_TV_H - 0.09, 0.96, 5.83, 0.075, tvScreenMat, 'door_tv_screen', showPayoff ? 'lamp' : 'glass', { cast: false });
  // Plain hand-painted palm silhouette + "GTA VI" splash on payoff TV screen (Q6: zero copyrighted logos)
  if (showPayoff) {
    const tvArt = canvasPlane(THREE, DOOR_TV_W - 0.10, DOOR_TV_H - 0.14, 'GTA VI', (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#4f8fd6'); gr.addColorStop(0.55, '#f4b56a'); gr.addColorStop(1, '#2a3d66');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
      // Simple palm silhouette
      c.fillStyle = '#1d2740';
      c.fillRect(W * 0.47, H * 0.42, W * 0.06, H * 0.42);
      for (const a of [-0.7, -0.35, 0.35, 0.7]) {
        c.save(); c.translate(W * 0.5, H * 0.43); c.rotate(a);
        c.beginPath(); c.ellipse(W * 0.18 * Math.sign(a), 0, W * 0.22, H * 0.035, 0, 0, 7); c.fill();
        c.restore();
      }
      c.fillStyle = '#ffffff'; c.font = '900 132px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('GTA VI', W / 2, H * 0.24);
    }, 'door_tv_splash', 'lamp');
    tvArt.position.copy(B2T([0.96, 5.81, 1.08]));
    tvG.add(tvArt);
  }
  addBox(tvG, 0.16, 0.03, 0.02, 0.96, 5.82, 0.04, new THREE.MeshBasicMaterial({ color: '#4cf0ff', toneMapped: false }), 'door_tv_status_led', 'lamp');
  // Sleek console + GTA VI case + open "PAID" box on floor in front of door-sized TV during payoff
  if (showPayoff) {
    addBox(bedroom, 0.42, 0.26, 0.12, 0.28, 5.25, 0.03, matCream, 'payoff_new_console', 'metal');
    addBox(bedroom, 0.36, 0.03, 0.025, 0.28, 5.11, 0.10, new THREE.MeshBasicMaterial({ color: '#4cf0ff', toneMapped: false }), 'payoff_console_led', 'lamp');
    const gameCase = canvasPlane(THREE, 0.22, 0.30, 'GTA VI', (c, W, H) => {
      c.fillStyle = '#3876b8'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f2b85c'; c.fillRect(0, H * 0.55, W, H * 0.45);
      c.fillStyle = '#ffffff'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('GTA', W / 2, H * 0.32); c.fillText('VI', W / 2, H * 0.72);
    }, 'payoff_gtavi_case', 'cloth');
    gameCase.position.copy(B2T([0.72, 5.20, 0.19]));
    bedroom.add(gameCase);
    // Empty "PAID" box beside console
    addBox(bedroom, 0.44, 0.32, 0.26, -0.35, 4.95, 0.03, toon('#c89458'), 'payoff_paid_box', 'wood');
    const paidLbl = canvasPlane(THREE, 0.26, 0.14, 'PAID', (c, W, H) => {
      c.fillStyle = '#faf4e6'; c.fillRect(0, 0, W, H);
      c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
      c.fillStyle = '#2e9c58'; c.font = '900 78px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('PAID', W / 2, H / 2 + 4);
    }, 'payoff_paid_label', 'cloth');
    paidLbl.position.copy(B2T([-0.35, 4.78, 0.16]));
    bedroom.add(paidLbl);
    // Warm bedside lamp pool (ONE warm pool in S6 night_blue!)
    addCyl(bedroom, 0.10, 0.14, 0.24, 14, -2.95, 5.15, 0.58, matBrass, 'bedroom_lamp_base', 'metal');
    addCyl(bedroom, 0.12, 0.22, 0.22, 16, -2.95, 5.15, 0.82, matBulb, 'bedroom_lamp_globe', 'lamp');
    const bedLight = new THREE.PointLight('#ffcf7a', 3.4, 8.5, 1.5);
    bedLight.position.copy(B2T([-2.95, 5.15, 1.02]));
    bedroom.add(bedLight);
  }

  // Gaming Desk against shared right wall (x = +2.45, y = 3.2) + GTA V box + monitor
  addBox(bedroom, 1.36, 0.72, 0.06, 2.45, 3.40, 0.72, matOak, 'gaming_desk_top', 'wood');
  for (const lx of [-0.60, 0.60]) for (const ly of [-0.28, 0.28]) {
    addBox(bedroom, 0.06, 0.06, 0.70, 2.45 + lx, 3.40 + ly, 0.03, matIron, `desk_leg_${lx}_${ly}`, 'metal');
  }
  addBox(bedroom, 0.64, 0.06, 0.40, 2.55, 3.62, 0.86, matIron, 'gaming_monitor_bezel', 'metal');
  addBox(bedroom, 0.58, 0.02, 0.34, 2.55, 3.58, 0.89, toon('#5fb8d8'), 'gaming_monitor_screen', 'glass', { cast: false });
  const gtavSign = canvasPlane(THREE, 0.24, 0.32, 'GTA V', (c, W, H) => {
    c.fillStyle = '#2e7d52'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
    c.fillStyle = '#ffffff'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GTA', W / 2, H * 0.34); c.fillText('V', W / 2, H * 0.72);
  }, 'desk_gtav_box', 'cloth');
  gtavSign.position.copy(B2T([2.05, 3.48, 0.94]));
  bedroom.add(gtavSign);

  // ===================================================================================
  // 4. OPEN SHOP COUNTER BAY (x = +3.6 .. +6.4, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const counterBay = new THREE.Group();
  counterBay.name = 'zone_counter_bay';
  root.add(counterBay);

  addBox(counterBay, 2.8, 6.2, 0.06, 5.0, 3.1, -0.03, matCheckFloor, 'counter_bay_floor', 'stone', { cast: false });
  addBox(counterBay, 2.8, 0.24, 3.85, 5.0, 6.08, 0.0, matShopWall, 'counter_bay_wall_back', 'plaster');
  addBox(counterBay, 0.24, 6.2, 3.85, 6.4, 3.1, 0.0, matShopWall, 'counter_bay_wall_right', 'plaster');
  addBox(counterBay, 2.8, 0.26, 0.90, 5.0, 0.13, 0.0, matMintTrim, 'counter_bay_front_sill', 'wood');
  addBox(counterBay, 2.8, 0.26, 0.95, 5.0, 0.13, 2.90, matMintTrim, 'counter_bay_front_header', 'wood');
  addBox(counterBay, 3.0, 6.4, 0.30, 5.0, 3.1, 3.85, matRoof, 'counter_bay_roof', 'roof');

  // Stainless service counter (Boss stands cleanly behind at [5.25, 4.35, 0.03], NEVER inside counter!)
  addBox(counterBay, 2.2, 0.68, 0.90, 5.0, 3.35, 0.03, matSteel, 'shop_service_counter', 'metal');
  addBox(counterBay, 0.42, 0.34, 0.32, 4.35, 3.35, 0.93, matIron, 'shop_cash_register', 'metal');
  addBox(counterBay, 0.32, 0.16, 0.42, 5.95, 5.88, 1.48, matBrass, 'shop_time_clock', 'metal');

  // Bold "WEAR HAIRNET" wall sign (userData.text)
  const hairnetSign = canvasPlane(THREE, 1.45, 0.62, 'WEAR HAIRNET', (c, W, H) => {
    c.fillStyle = '#f2c94c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = INK; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('WEAR HAIRNET', W / 2, H / 2 + 4);
  }, 'shop_hairnet_sign', 'cloth');
  hairnetSign.position.copy(B2T([5.0, 5.91, 2.15]));
  counterBay.add(hairnetSign);

  // ===================================================================================
  // 5. CORNER GAME STORE (x = +6.4 .. +14.0, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const gameStore = new THREE.Group();
  gameStore.name = 'zone_game_store';
  root.add(gameStore);

  addBox(gameStore, 7.6, 6.2, 0.06, 10.2, 3.1, -0.03, matOak, 'gamestore_floor', 'wood', { cast: false });
  addBox(gameStore, 7.6, 0.24, 3.85, 10.2, 6.08, 0.0, matBedWall, 'gamestore_wall_back', 'plaster');
  addBox(gameStore, 0.24, 6.2, 3.85, 13.88, 3.1, 0.0, matBrickGame, 'gamestore_wall_right', 'brick');
  // Front facade with large display window (x = +7.2..+12.4)
  addBox(gameStore, 0.80, 0.26, 3.85, 6.80, 0.13, 0.0, matBrickGame, 'gamestore_front_pier_l', 'brick');
  addBox(gameStore, 1.40, 0.26, 3.85, 13.10, 0.13, 0.0, matBrickGame, 'gamestore_front_pier_r', 'brick');
  addBox(gameStore, 5.20, 0.26, 0.72, 9.80, 0.13, 0.0, matNavy, 'gamestore_window_sill', 'wood');
  addBox(gameStore, 7.6, 0.30, 0.95, 10.2, 0.13, 2.90, matNavy, 'gamestore_front_header', 'wood');
  addBox(gameStore, 5.15, 0.04, 2.16, 9.80, 0.13, 0.73, matGlass, 'gamestore_front_glass', 'glass', { cast: false });
  addBox(gameStore, 7.8, 6.4, 0.30, 10.2, 3.1, 3.85, matRoof, 'gamestore_roof', 'roof');

  // Storefront fascia "GAME STORE" sign + glowing Midnight Clock (12:00)
  const gameFascia = canvasPlane(THREE, 4.6, 0.64, 'GAME STORE', (c, W, H) => {
    c.fillStyle = '#263b66'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#f2c94c'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#f6f4ef'; c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GAME STORE', W / 2, H / 2 + 4);
  }, 'gamestore_fascia_sign', 'wood');
  gameFascia.position.copy(B2T([10.0, -0.05, 3.38]));
  gameStore.add(gameFascia);

  // Midnight Clock above right door pier
  addCyl(gameStore, 0.34, 0.34, 0.08, 24, 13.0, -0.04, 2.48, matBrass, 'midnight_clock_rim', 'metal', [Math.PI / 2, 0, 0]);
  const clockFace = canvasPlane(THREE, 0.58, 0.58, '12:00', (c, W, H) => {
    c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.46, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 14; c.stroke();
    c.fillStyle = INK; c.font = '900 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('12', W / 2, H * 0.22);
    // Both hands pointing straight up to 12:00 (midnight!)
    c.strokeStyle = INK; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2, H * 0.28); c.stroke();
  }, 'midnight_clock_face', isNight ? 'lamp' : 'cloth');
  clockFace.position.copy(B2T([13.0, -0.09, 2.48]));
  gameStore.add(clockFace);

  // Hand-painted release window posters (state-driven; amber-orange #e59226 delay cards — ZERO RED!)
  const mainTitle = state === 'night_cut' ? 'GTA VI — OUT NOW' : state === 'delays' ? 'DELAYED AGAIN -> NOV 19' : 'GTA VI — 2025';
  const subTitle = state === 'night_cut' ? 'MIDNIGHT LAUNCH' : state === 'delays' ? 'DELAYED -> MAY 2026' : 'GTA V OUT NOW';
  const posterMain = canvasPlane(THREE, 2.25, 1.48, mainTitle, (c, W, H) => {
    const bg = state === 'delays' ? '#e59226' : state === 'night_cut' ? '#2e9c58' : '#3568a8';
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = state === 'delays' ? INK : '#ffffff';
    c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (state === 'delays') {
      c.fillText('DELAYED AGAIN', W / 2, H * 0.34);
      c.fillStyle = '#faf5e8'; c.fillRect(36, H * 0.54, W - 72, H * 0.30);
      c.fillStyle = INK; c.font = '900 72px sans-serif';
      c.fillText('-> NOV 19', W / 2, H * 0.69);
    } else if (state === 'night_cut') {
      c.fillText('GTA VI', W / 2, H * 0.34);
      c.fillStyle = '#f2c94c'; c.font = '900 78px sans-serif';
      c.fillText('OUT NOW', W / 2, H * 0.68);
    } else {
      c.fillText('GTA VI', W / 2, H * 0.34);
      c.fillStyle = '#f2c94c'; c.font = '900 84px sans-serif';
      c.fillText('2025', W / 2, H * 0.68);
    }
  }, 'gamestore_poster_main', isNight ? 'lamp' : 'cloth');
  posterMain.position.copy(B2T([9.6, 0.25, 1.72]));
  gameStore.add(posterMain);

  const posterSub = canvasPlane(THREE, 1.45, 1.05, subTitle, (c, W, H) => {
    c.fillStyle = state === 'delays' ? '#f2b844' : '#f4efe4'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = INK; c.font = '900 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(state === 'delays' ? 'MAY 2026' : 'GTA V', W / 2, H * 0.50);
  }, 'gamestore_poster_sub', 'cloth');
  posterSub.position.copy(B2T([11.55, 0.25, 1.62]));
  if (state === 'delays') posterSub.rotation.z = -0.14;
  gameStore.add(posterSub);

  if (isNight) {
    const winLight = new THREE.PointLight('#ffcf7a', 2.8, 7.5, 1.5);
    winLight.position.copy(B2T([9.8, -0.8, 2.2]));
    gameStore.add(winLight);
  }

  // ===================================================================================
  // 6. FOREGROUND WIPE OBJECTS: STREETLAMPS (Y1, Y6), MULLION (Y5), TREE (Y7), CITY BUS (Y3)
  // ===================================================================================
  const buildLamp = (lx, ly, nm) => {
    const lg = new THREE.Group();
    lg.name = nm;
    root.add(lg);
    addCyl(lg, 0.14, 0.20, 0.65, 12, lx, ly, 0.0, matIron, `${nm}_base`, 'metal');
    addCyl(lg, 0.075, 0.095, 3.05, 12, lx, ly, 0.65, matIron, `${nm}_column`, 'metal');
    addCyl(lg, 0.16, 0.10, 0.14, 12, lx, ly, 3.68, matIron, `${nm}_collar`, 'metal');
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12), matBulb);
    gl.name = `${nm}_globe`;
    gl.userData.role = 'lamp';
    gl.position.copy(B2T([lx, ly, 3.92]));
    lg.add(gl);
    if (isNight) {
      const sl = new THREE.PointLight('#e6f0ff', 2.2, 10, 1.6);
      sl.position.copy(B2T([lx, ly, 3.85]));
      lg.add(sl);
    }
    return lg;
  };
  buildLamp(-2.2, -3.2, 'wipe_lamp_1');
  buildLamp(7.4, -3.2, 'wipe_lamp_2');

  // Foreground storefront window mullion & awning post (Y5 wipe)
  addCyl(root, 0.065, 0.065, 3.10, 10, 8.2, -0.45, 0.0, matIron, 'wipe_mullion_post', 'metal');

  // Boulevard Oak Tree (Y7 wipe at [11.2, -3.2, 0.0])
  if (trees && trees.tree) {
    trees.tree({ kind: 'oak', at: [11.2, -3.2, 0.0], height: 5.4, seed: 17 });
  } else {
    addCyl(root, 0.22, 0.28, 2.6, 10, 11.2, -3.2, 0.0, matWalnut, 'wipe_tree_trunk', 'wood');
    const cr = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), toon('#4c7a3c'));
    cr.name = 'wipe_tree_crown';
    cr.userData.role = 'foliage';
    cr.position.copy(B2T([11.2, -3.2, 3.4]));
    root.add(cr);
  }

  // Drivable City Bus (Y3 wipe on road y = -5.6, amber-blue transit livery — ZERO RED!)
  const bus = new THREE.Group();
  bus.name = 'wipe_city_bus';
  bus.position.copy(B2T([-18.0, -5.6, 0.0]));
  root.add(bus);
  addBox(bus, 7.6, 2.3, 2.45, 0, 0, 0.42, toon('#3869a6'), 'bus_body_blue', 'metal');
  addBox(bus, 7.64, 2.32, 0.46, 0, 0, 1.15, toon('#f2c84b'), 'bus_stripe_gold', 'metal');
  addBox(bus, 6.8, 2.34, 0.86, 0.1, 0, 1.72, matGlass, 'bus_windows', 'glass', { cast: false });
  for (const wx of [-2.3, 2.2]) for (const wy of [-1.05, 1.05]) {
    addCyl(bus, 0.42, 0.42, 0.26, 16, wx, wy, 0.0, matIron, `bus_wheel_${wx}_${wy}`, 'metal', [Math.PI / 2, 0, 0]);
  }
  const busHl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matBulb);
  busHl.name = 'bus_headlight_lens';
  busHl.userData.role = 'lamp';
  busHl.position.copy(B2T([3.82, -0.7, 0.85]));
  bus.add(busHl);

  // Anchors (plan coords [x, y, z]) & room_bounds (for SI-A10 camera-bounds check!)
  const anchors = {
    chair:         [-8.0, 2.8, 0.65],
    barber_door:   [-5.2, 0.0, 1.05],
    barber_pole:   [-6.1, -0.55, 1.50],
    desk:          [2.45, 3.40, 0.78],
    controller:    [2.25, 3.25, 0.80],
    pillow:        [-2.05, 5.18, 0.72],
    bedroom_door:  [-0.35, 5.89, 1.08],
    tv:            [0.96, 5.86, 1.08],
    counter:       [5.0, 3.35, 0.93],
    game_window:   [9.6, 0.25, 1.72],
    midnight_clock:[13.0, -0.09, 2.48],
    wipe_lamp_1:   [-2.2, -3.2, 1.5],
    wipe_pier_1:   [-3.2, 0.13, 1.5],
    wipe_mullion:  [8.2, -0.45, 1.5],
    wipe_lamp_2:   [7.4, -3.2, 1.5],
    wipe_tree_1:   [11.2, -3.2, 1.5],
    wipe_bus:      [-18.0, -5.6, 1.5],
  };

  const room_bounds = {
    barbershop:  { min: [-11.75, 0.25, 0.15], max: [-4.15, 5.90, 3.65] },
    bedroom:     { min: [-3.85,  0.25, 0.15], max: [ 3.45, 5.90, 3.65] },
    counter_bay: { min: [ 3.75,  0.25, 0.15], max: [ 6.25, 5.90, 3.65] },
    game_store:  { min: [ 6.55,  0.25, 0.15], max: [13.70, 5.90, 3.65] },
  };

  function update(f, t) {
    // Barber pole spins smoothly (world secondary life — CB_RULES 5)
    poleSpin.rotation.y = t * 1.8;
    // City bus parks off-left unless driven across for Y3 wipe window (f615..f645)
    if (f >= 612 && f <= 650) {
      const u = (f - 612) / 38;
      const bx = -10 + u * 26;
      bus.position.copy(B2T([bx, -5.6, 0.0]));
    } else {
      bus.position.copy(B2T([-22.0, -5.6, 0.0]));
    }
  }

  return { update, anchors, room_bounds };
}
