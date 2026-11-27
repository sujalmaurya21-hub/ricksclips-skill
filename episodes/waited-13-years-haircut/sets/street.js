// Set 1: ONE Connected Neighborhood Block — "He Waited 13 Years For A Haircut" (Stage 5 — Part A1/A3/A4/A6 Fix)
// Covers: barbershop_home_day, street_delays_golden, midnight_cut_night, payoff_bedroom_night
//
// Exact build signature (templates/threejs_film/README.md line 19):
//   export function build(THREE, scene, film, ctx) -> { update(f, t), anchors, room_bounds }
//
// Stage 5 Part A fixes:
//   - A1 Floor hair mound (f_01275): replaced flat purple spheres (#4c405c/#66567a) with sculpted heaped locks
//       in Guy's neutral charcoal hair family (#2a222b lifted for night to #3b383d/#545056, ZERO purple),
//       with curved ink lock dividers (#241c20), lit-side sheen streaks (#8a8e96), and 18 curved floor lock curls.
//   - A3 Barber chair staging & detail (f_00015, f_01275): moved chair back to [-8.0, 3.85, 0.03] so Guy & Barber
//       stand beside/in front of it with ZERO body occlusion; rebuilt chair with quilted diamond-tufted leather
//       CanvasTexture, rolled perimeter piping bolsters, curved chrome armrests + side brackets, upholstered calf
//       pad, ribbed chrome footrest, twin headrest rods, and hydraulic T-bar pump pedal.
//   - A4 Night bedroom (f_02065): deepened night bedroom walls/ceiling to twilight navy (#274172/#203762) and
//       toned down flat moonlight fill so ONE warm bedside lamp pool (white-hot bulb + glowing shade + soft
//       additive warm light cone + wall wash + floor pool + warm PointLights) + glowing GTA VI TV drive readability.
//   - A6 Shadow floor lift (p1 >= 0.08 on f_00645 & f_02495): added subtle golden haze + Game Store interior/sidewalk
//       warm bounce for golden shots, and subtle daylight sky haze + front sidewalk sky bounce for day exterior.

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

  const addCyl = (parent, rt, rb, h, segs, cx, cy, z0, mat, name, role, rot = [0, 0, 0], extra = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + h / 2]));
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = extra.cast ?? true;
    m.receiveShadow = extra.recv ?? true;
    parent.add(m);
    return m;
  };

  if (sky && sky.clouds) {
    if (lightKind === 'day') {
      sky.clouds({ kind: 'clear-day', coverage: 0.7, seed: 19 });
    } else if (lightKind === 'golden') {
      sky.clouds({ kind: 'clear-day', coverage: 0.85, seed: 23, colors: { top: '#5a78b5', mid: '#e8a264', hor: '#ffc880', lit: '#ffe4b8', shade: '#7a6898', rim: '#fff0d0' } });
    }
  }

  // Materials — vivid saturated colours from day one (LOOK_BIBLE.md, CB_RULES 11c + 6b)
  if (isNight) {
    // CB_RULES 6b + A4: deep twilight blue night haze (deeper in payoff bedroom so warm lamp pool leads)
    scene.fog = new THREE.Fog(showPayoff ? '#1e3564' : '#3a64a8', 11.0, 60.0);
    scene.add(new THREE.AmbientLight(showPayoff ? '#4c72b4' : '#7ba6e8', showPayoff ? 0.26 : 0.48));
  } else if (isGolden) {
    // A6: gentle golden-hour haze + warm fill lifts darkest 1% on sidewalk/window shadow zones (p1 >= 0.08)
    scene.fog = new THREE.Fog('#dba06e', 11.5, 54.0);
    scene.add(new THREE.AmbientLight('#ffe0bc', 0.34));
  } else {
    // A6: subtle daylight sky haze + cool sky bounce lifts awning/interior shadow floor (p1 >= 0.08)
    scene.fog = new THREE.Fog('#c4dcf6', 13.5, 62.0);
    scene.add(new THREE.AmbientLight('#e0efff', 0.34));
  }
  const matRoad      = relief ? relief('cobble', isNight ? '#425e90' : '#4e586a', { size: 2.2 }) : toon(isNight ? '#425e90' : '#4e586a');
  const matSidewalk  = relief ? relief('tile', isNight ? '#587ec0' : isGolden ? '#d67840' : '#e2884f', { size: 1.5 }) : toon(isNight ? '#587ec0' : '#e2884f');
  const matCurb      = relief ? relief('stone', isNight ? '#6e90c6' : '#d6cfc0', { size: 1.4 }) : toon('#d6cfc0');
  const matBrickWarm = relief ? relief('brick', isNight ? '#5d82be' : isGolden ? '#e69e4e' : '#f6d288', { size: 1.1 }) : toon('#f6d288');
  const matBrickGame = relief ? relief('brick', isNight ? '#5278b8' : isGolden ? '#d68248' : '#4c82c4', { size: 1.1 }) : toon('#4c82c4');
  const matMintTrim  = relief ? relief('wood', isNight ? '#4d9a98' : '#48ba9a', { size: 1.8 }) : toon('#48ba9a');
  // A4: night bedroom walls read as deep twilight blue (not bright daytime sky blue)
  const matBedWall   = toon(isNight ? '#274172' : '#74aee0');
  const matBedCeil   = toon(isNight ? '#203762' : '#f6e2b4');
  const matShopWall  = toon(isNight ? '#6c8bc4' : '#f5dfa8');
  const matCeilingIn = toon(isNight ? '#5878b2' : '#f6e2b4');
  const matOak       = relief ? relief('wood', isNight ? '#b47e42' : '#db9038', { size: 1.6 }) : toon('#db9038');
  const matWalnut    = relief ? relief('wood', isNight ? '#7c5332' : '#80502c', { size: 1.5 }) : toon('#80502c');
  const matRoof      = relief ? relief('tile', isNight ? '#304a76' : '#425678', { size: 1.6 }) : toon('#425678');
  // A3 Barber chair: quilted diamond-tufted cognac saddle leather CanvasTexture (ZERO red, rich tactile grain)
  const tuftTex = canvasTex(THREE, 512, 512, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#be6f34'); gr.addColorStop(0.5, '#a45628'); gr.addColorStop(1, '#84411d');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // Diamond tuft creases & puffed pillows
    const cols = 3, rows = 3, cw = W / cols, ch = H / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const cx = (k + 0.5) * cw, cy = (r + 0.5) * ch;
      const rg = c.createRadialGradient(cx - 14, cy - 16, 10, cx, cy, cw * 0.62);
      rg.addColorStop(0, 'rgba(244, 178, 110, 0.42)');
      rg.addColorStop(0.65, 'rgba(164, 86, 40, 0.0)');
      rg.addColorStop(1, 'rgba(66, 28, 12, 0.36)');
      c.fillStyle = rg; c.fillRect(k * cw, r * ch, cw, ch);
    }
    c.strokeStyle = '#5a2b14'; c.lineWidth = 7;
    for (let i = -3; i <= 6; i++) {
      c.beginPath(); c.moveTo(i * cw, 0); c.lineTo(i * cw + W, H); c.stroke();
      c.beginPath(); c.moveTo(i * cw, H); c.lineTo(i * cw + W, 0); c.stroke();
    }
    c.strokeStyle = '#df9c5e'; c.lineWidth = 3;
    for (let i = -3; i <= 6; i++) {
      c.beginPath(); c.moveTo(i * cw + 5, 0); c.lineTo(i * cw + W + 5, H); c.stroke();
    }
    // Recessed leather-covered buttons at diamond intersections
    for (let r = 1; r < rows; r++) for (let k = 1; k < cols; k++) {
      const bx = k * cw, by = r * ch;
      c.fillStyle = '#47210f'; c.beginPath(); c.arc(bx, by, 14, 0, 7); c.fill();
      c.fillStyle = '#8b4620'; c.beginPath(); c.arc(bx - 2, by - 2, 9, 0, 7); c.fill();
      c.fillStyle = '#e5a76c'; c.beginPath(); c.arc(bx - 5, by - 5, 3, 0, 7); c.fill();
    }
    // Perimeter saddle-stitch border
    c.strokeStyle = '#5a2b14'; c.lineWidth = 10; c.strokeRect(12, 12, W - 24, H - 24);
    c.setLineDash([12, 8]); c.strokeStyle = '#f2c084'; c.lineWidth = 3; c.strokeRect(24, 24, W - 48, H - 48);
    c.setLineDash([]);
  });
  const matLeatherTuft = toon('#ffffff', { map: tuftTex });
  const matLeather   = toon('#a45628');
  const matPiping    = toon('#e09a58');
  const matTuft      = toon('#542914');
  const matRubber    = toon('#3c4352');
  const matIndigo    = toon('#365794');
  const matPillow    = toon('#fbf9f3');
  const matNavy      = toon('#284476');
  const matCream     = toon('#f8eed8');
  const matIron      = pbr ? pbr.metal('iron', { color: '#465266' }) : toon('#465266');
  const matSteel     = pbr ? pbr.metal('steel', { color: '#dce6f4', rough: 0.22 }) : toon('#dce6f4');
  const matBrass     = pbr ? pbr.metal('brass', { color: '#f0be38' }) : toon('#f0be38');
  const matGlass     = new THREE.MeshStandardMaterial({ color: isNight ? '#8eb4f0' : '#bfe2ff', transparent: true, opacity: 0.22, roughness: 0.12, metalness: 0.12, depthWrite: false });
  const matBulb      = new THREE.MeshBasicMaterial({ color: '#fff8de', toneMapped: false });
  const matBulbHot   = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });

  const root = new THREE.Group();
  root.name = 'street_connected_world';
  scene.add(root);

  // ===================================================================================
  // 1. GROUND: ROAD (z = -0.06) + SIDEWALK (z = 0.00) + CURB + ACROSS-THE-STREET HOUSES
  // ===================================================================================
  addBox(root, 48, 12, 0.20, 1.0, -10.2, -0.26, matRoad, 'street_asphalt_road', 'ground', { cast: false });
  const matLane = toon('#f0c64e');
  for (let x = -18; x <= 20; x += 3.6) {
    addBox(root, 1.8, 0.16, 0.012, x, -7.2, -0.06, matLane, `road_dash_${x}`, 'ground', { cast: false });
  }
  addBox(root, 40, 4.4, 0.12, 1.0, -2.1, -0.12, matSidewalk, 'sidewalk_pavers', 'ground', { cast: false });
  addBox(root, 40, 0.24, 0.15, 1.0, -4.25, -0.14, matCurb, 'sidewalk_curb', 'stone', { cast: false });

  const bgCols = ['#c49a6c', '#6e8cb4', '#d8a66a', '#5f8a7c', '#b8825a'];
  for (let i = 0; i < 6; i++) {
    const bx = -14 + i * 6.0;
    const bh = 6.2 + (i % 3) * 1.3;
    const bm = relief ? relief('brick', isNight ? '#3d5a8a' : bgCols[i % bgCols.length], { size: 1.5 }) : toon(bgCols[i % bgCols.length]);
    addBox(root, 5.6, 4.0, bh, bx, -17.5, -0.06, bm, `bg_house_${i}`, 'brick');
    addBox(root, 5.8, 4.2, 0.35, bx, -17.5, bh - 0.06, matRoof, `bg_house_cornice_${i}`, 'roof', { cast: false });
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

  const checkTex = canvasTex(THREE, 512, 512, (c, W, H) => {
    const n = 8, s = W / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      c.fillStyle = (i + j) % 2 === 0 ? (isNight ? '#b8d0f4' : '#fcf0d2') : (isNight ? '#4e76b8' : '#2d6bc4');
      c.fillRect(i * s, j * s, s, s);
    }
  });
  checkTex.wrapS = checkTex.wrapT = THREE.RepeatWrapping;
  checkTex.repeat.set(3, 3);
  const matCheckFloor = toon('#ffffff', { map: checkTex });
  addBox(barber, 8.0, 6.2, 0.06, -8.0, 3.1, -0.03, matCheckFloor, 'barber_checkered_floor', 'stone', { cast: false });

  // Walls: cast: false on sun-blocking side/upper headers & roof so 32° sun floods the interior! (A3)
  addBox(barber, 8.0, 0.24, 3.85, -8.0, 6.08, 0.0, matShopWall, 'barber_wall_back', 'plaster', { cast: false });
  addBox(barber, 0.24, 6.2, 3.85, -11.88, 3.1, 0.0, matShopWall, 'barber_wall_left', 'plaster', { cast: false });
  addBox(barber, 0.24, 6.2, 3.85, -4.0, 3.1, 0.0, matShopWall, 'barber_wall_right', 'plaster', { cast: false });
  // Mint wainscoting along lower barbershop walls (vivid day palette)
  addBox(barber, 7.6, 0.06, 0.98, -8.0, 5.93, 0.03, matMintTrim, 'barber_wainscot_back', 'wood', { cast: false });
  addBox(barber, 0.06, 5.8, 0.98, -11.73, 3.1, 0.03, matMintTrim, 'barber_wainscot_left', 'wood', { cast: false });
  addBox(barber, 0.06, 5.8, 0.98, -4.15, 3.1, 0.03, matMintTrim, 'barber_wainscot_right', 'wood', { cast: false });

  addBox(barber, 0.90, 0.26, 3.85, -11.55, 0.13, 0.0, matBrickWarm, 'barber_front_pier_l', 'brick', { cast: false });
  addBox(barber, 0.65, 0.26, 3.85, -6.12, 0.13, 0.0, matBrickWarm, 'barber_front_pier_m', 'brick', { cast: false });
  addBox(barber, 0.60, 0.26, 3.85, -4.30, 0.13, 0.0, matBrickWarm, 'barber_front_pier_r', 'brick', { cast: false });
  addBox(barber, 4.70, 0.26, 0.78, -8.78, 0.13, 0.0, matMintTrim, 'barber_window_sill', 'wood', { cast: false });
  addBox(barber, 8.0, 0.30, 0.92, -8.0, 0.13, 2.93, matMintTrim, 'barber_front_header', 'wood', { cast: false });
  addBox(barber, 4.65, 0.04, 2.12, -8.78, 0.13, 0.79, matGlass, 'barber_front_glass', 'glass', { cast: false });
  // Bright cream interior ceiling liner + exterior roof (BOTH cast: false!)
  addBox(barber, 7.8, 5.9, 0.06, -8.0, 3.1, 3.79, matCeilingIn, 'barber_ceiling_liner', 'plaster', { cast: false, recv: false });
  addBox(barber, 8.2, 6.4, 0.30, -8.0, 3.1, 3.85, matRoof, 'barber_ceiling_roof', 'roof', { cast: false, recv: false });
  addBox(barber, 7.6, 0.85, 0.18, -8.0, -0.40, 3.05, matNavy, 'barber_awning_canopy', 'cloth', { rx: 0.26, cast: false });

  // Interior lighting (A3 + A6: bright warm daylight fill + front sidewalk sky bounce; lifted night floor & warm pendant pool)
  if (!isNight) {
    const bFill = new THREE.PointLight(isGolden ? '#ffd699' : '#fff4de', 3.4, 14.0, 1.05);
    bFill.position.copy(B2T([-8.0, 2.0, 2.75]));
    barber.add(bFill);
    // A6: soft front sidewalk sky-bounce lifts deepest awning/braid shadows on day exterior lineup (f_02495 p1 >= 0.08)
    const bSideFill = new THREE.PointLight(isGolden ? '#ffdca6' : '#eaf4ff', 2.9, 16.0, 1.0);
    bSideFill.position.copy(B2T([-8.0, -3.2, 2.10]));
    barber.add(bSideFill);
  } else {
    const bMoon = new THREE.PointLight('#7daef0', 2.6, 15.0, 1.0);
    bMoon.position.copy(B2T([-8.0, 0.8, 2.35]));
    barber.add(bMoon);
    const pLight = new THREE.PointLight('#ffd478', 5.6, 13.0, 1.1);
    pLight.position.copy(B2T([-8.0, 3.2, 2.55]));
    barber.add(pLight);
    const bFloor = new THREE.PointLight('#ffdca8', 3.4, 10.0, 1.0);
    bFloor.position.copy(B2T([-8.0, 2.0, 1.20]));
    barber.add(bFloor);
  }

  const barberSign = canvasPlane(THREE, 4.6, 0.64, 'BARBER SHOP', (c, W, H) => {
    c.fillStyle = '#22365c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d8a632'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#f6f4ef'; c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BARBER SHOP', W / 2, H / 2 + 3);
  }, 'barber_fascia_sign', 'wood');
  barberSign.position.copy(B2T([-8.0, -0.05, 3.40]));
  barber.add(barberSign);

  // Spinning vintage NAVY-GOLD-CREAM Barber Pole at [-6.1, -0.55, 0.0] (ZERO RED!)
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
  const poleSpin = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.94, 20), toon('#ffffff', { map: poleTex }));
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

  // A3 REBUILT & REPOSITIONED BARBER CHAIR ([-8.0, 3.85, 0.03] so Guy & Barber stand beside/in front with ZERO occlusion!)
  // Sculpted real parts: stepped chrome pedestal, hydraulic pump T-pedal, quilted tufted leather seat & backrest,
  // rolled bolster piping cylinders, curved chrome loop armrests with rear brackets & leather pads, angled calf pad,
  // ribbed flip-down chrome footrest with rubber tread strips, and twin-rod contoured headrest.
  const chair = new THREE.Group();
  chair.name = 'barber_chair_seat';
  chair.position.copy(B2T([-8.0, 3.85, 0.03]));
  barber.add(chair);
  // 1. Stepped cast-chrome pedestal + brass knurled ring + ribbed hydraulic column + T-bar pump pedal
  addCyl(chair, 0.37, 0.42, 0.055, 24, 0, 0, 0.0, matSteel, 'chair_chrome_base_lower', 'metal');
  addCyl(chair, 0.31, 0.35, 0.032, 24, 0, 0, 0.055, matSteel, 'chair_chrome_base_upper', 'metal');
  addCyl(chair, 0.355, 0.365, 0.016, 24, 0, 0, 0.052, matBrass, 'chair_base_brass_ring', 'metal');
  addCyl(chair, 0.082, 0.098, 0.40, 18, 0, 0, 0.08, matSteel, 'chair_hydraulic_stem', 'metal');
  addCyl(chair, 0.115, 0.115, 0.045, 18, 0, 0, 0.10, matBrass, 'chair_hydraulic_collar', 'metal');
  // Hydraulic foot pump lever + rubber pedal bar (extends to rear-right)
  addCyl(chair, 0.018, 0.018, 0.36, 10, 0.24, 0.18, 0.18, matSteel, 'chair_pump_arm', 'metal', [0, 0, Math.PI / 2 - 0.16]);
  addCyl(chair, 0.024, 0.024, 0.16, 10, 0.40, 0.21, 0.16, matRubber, 'chair_pump_pedal_rubber', 'metal', [Math.PI / 2, 0, 0]);
  // 2. Upholstered seat frame + quilted diamond-tufted seat cushion + rolled front/side piping bolsters
  addBox(chair, 0.62, 0.56, 0.05, 0, 0, 0.44, matSteel, 'chair_seat_chassis', 'metal');
  addBox(chair, 0.64, 0.54, 0.14, 0, 0, 0.49, matLeatherTuft, 'chair_seat_cushion', 'cloth');
  addCyl(chair, 0.070, 0.070, 0.64, 14, 0, -0.27, 0.49, matLeather, 'chair_seat_front_roll', 'cloth', [0, 0, Math.PI / 2]);
  addCyl(chair, 0.022, 0.022, 0.65, 12, 0, -0.28, 0.60, matPiping, 'chair_seat_piping_front', 'cloth', [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    addCyl(chair, 0.020, 0.020, 0.54, 12, s * 0.32, 0.0, 0.61, matPiping, `chair_seat_piping_${s > 0 ? 'r' : 'l'}`, 'cloth', [Math.PI / 2, 0, 0]);
  }
  // 3. Contoured diamond-tufted backrest + rolled wing bolsters + curved top piping + chrome back shell
  addBox(chair, 0.60, 0.13, 0.60, 0, 0.24, 0.62, matLeatherTuft, 'chair_backrest_tufted', 'cloth', { rx: 0.08 });
  addBox(chair, 0.62, 0.04, 0.58, 0, 0.31, 0.63, matSteel, 'chair_back_chrome_shell', 'metal', { rx: 0.08 });
  addCyl(chair, 0.048, 0.048, 0.60, 14, 0, 0.21, 0.61, matLeather, 'chair_back_lumbar_roll', 'cloth', [0, 0, Math.PI / 2]);
  addCyl(chair, 0.042, 0.042, 0.62, 14, 0, 0.24, 1.19, matLeather, 'chair_back_top_roll', 'cloth', [0, 0, Math.PI / 2]);
  addCyl(chair, 0.020, 0.020, 0.63, 12, 0, 0.19, 1.22, matPiping, 'chair_back_top_piping', 'cloth', [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    addCyl(chair, 0.050, 0.054, 0.60, 14, s * 0.30, 0.22, 0.62, matLeather, `chair_back_wing_${s > 0 ? 'r' : 'l'}`, 'cloth', [0.08, 0, 0]);
    addCyl(chair, 0.018, 0.018, 0.61, 10, s * 0.31, 0.18, 0.62, matPiping, `chair_back_wing_piping_${s > 0 ? 'r' : 'l'}`, 'cloth', [0.08, 0, 0]);
  }
  // 4. Twin telescoping chrome headrest rods + brass lock collar + curved bolstered headrest
  for (const hx of [-0.075, 0.075]) {
    addCyl(chair, 0.016, 0.016, 0.20, 10, hx, 0.26, 1.20, matSteel, `chair_headrest_rod_${hx > 0 ? 'r' : 'l'}`, 'metal');
    addCyl(chair, 0.024, 0.024, 0.03, 10, hx, 0.26, 1.23, matBrass, `chair_headrest_collar_${hx > 0 ? 'r' : 'l'}`, 'metal');
  }
  addBox(chair, 0.30, 0.11, 0.16, 0, 0.26, 1.35, matLeatherTuft, 'chair_headrest_pad', 'cloth');
  addCyl(chair, 0.056, 0.056, 0.31, 14, 0, 0.25, 1.38, matLeather, 'chair_headrest_roll', 'cloth', [0, 0, Math.PI / 2]);
  addCyl(chair, 0.016, 0.016, 0.32, 10, 0, 0.20, 1.44, matPiping, 'chair_headrest_piping', 'cloth', [0, 0, Math.PI / 2]);
  // 5. Curved chrome loop armrests + side brackets + padded stitched leather arm toppers
  for (const s of [-1, 1]) {
    addCyl(chair, 0.022, 0.022, 0.30, 12, s * 0.35, -0.22, 0.50, matSteel, `chair_arm_front_tube_${s > 0 ? 'r' : 'l'}`, 'metal');
    addCyl(chair, 0.022, 0.022, 0.32, 12, s * 0.35,  0.18, 0.50, matSteel, `chair_arm_rear_tube_${s > 0 ? 'r' : 'l'}`, 'metal');
    addBox(chair, 0.042, 0.44, 0.032, s * 0.35, -0.02, 0.54, matSteel, `chair_arm_lower_rail_${s > 0 ? 'r' : 'l'}`, 'metal');
    addBox(chair, 0.080, 0.48, 0.040, s * 0.35, -0.02, 0.78, matSteel, `chair_arm_chrome_top_${s > 0 ? 'r' : 'l'}`, 'metal');
    addCyl(chair, 0.040, 0.040, 0.42, 12, s * 0.35, -0.02, 0.81, matLeather, `chair_arm_leather_pad_${s > 0 ? 'r' : 'l'}`, 'cloth', [Math.PI / 2, 0, 0]);
    addCyl(chair, 0.014, 0.014, 0.43, 10, s * 0.35, -0.02, 0.81, matBrass, `chair_arm_brass_trim_${s > 0 ? 'r' : 'l'}`, 'metal', [Math.PI / 2, 0, 0]);
  }
  // 6. Articulated calf-rest pad + twin chrome support arms + ribbed footrest plate + rubber treads + front bumper
  addBox(chair, 0.50, 0.06, 0.24, 0, -0.34, 0.28, matLeather, 'chair_calf_pad', 'cloth', { rx: -0.34 });
  addBox(chair, 0.52, 0.03, 0.25, 0, -0.31, 0.28, matSteel, 'chair_calf_backing', 'metal', { rx: -0.34 });
  for (const fx of [-0.20, 0.20]) {
    addCyl(chair, 0.018, 0.018, 0.30, 10, fx, -0.36, 0.14, matSteel, `chair_foot_arm_${fx > 0 ? 'r' : 'l'}`, 'metal', [0.85, 0, 0]);
  }
  addBox(chair, 0.46, 0.24, 0.032, 0, -0.49, 0.13, matSteel, 'chair_footrest_plate', 'metal', { rx: -0.10 });
  for (const ry of [-0.43, -0.49, -0.55]) {
    addBox(chair, 0.38, 0.026, 0.016, 0, ry, 0.16, matRubber, `chair_foot_tread_${ry}`, 'metal', { rx: -0.10 });
  }
  addCyl(chair, 0.020, 0.020, 0.44, 12, 0, -0.61, 0.13, matBrass, 'chair_foot_front_bumper', 'metal', [0, 0, Math.PI / 2]);

  // Overhead brass pendant lamp (re-centered over chair & foreground action)
  addCyl(barber, 0.014, 0.014, 0.78, 8, -8.0, 3.55, 3.05, matBrass, 'barber_pendant_rod', 'metal', [0, 0, 0], { cast: false });
  addCyl(barber, 0.08, 0.34, 0.22, 18, -8.0, 3.55, 2.88, matBrass, 'barber_pendant_shade', 'metal', [0, 0, 0], { cast: false });
  const barberBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), matBulb);
  barberBulb.name = 'barber_pendant_globe';
  barberBulb.userData.role = 'lamp';
  barberBulb.position.copy(B2T([-8.0, 3.55, 2.84]));
  barber.add(barberBulb);

  // Back-wall barber counter + framed mirror + barbicide jar + tonic + dynamic calendar
  addBox(barber, 5.2, 0.62, 0.88, -8.0, 5.62, 0.03, matOak, 'barber_back_counter', 'wood');
  addBox(barber, 5.3, 0.68, 0.06, -8.0, 5.62, 0.91, matCream, 'barber_counter_marble', 'stone');
  addBox(barber, 2.20, 0.08, 1.48, -8.35, 5.91, 1.18, matWalnut, 'barber_mirror_frame', 'wood');
  addBox(barber, 1.98, 0.04, 1.28, -8.35, 5.87, 1.28, toon(isNight ? '#8ab2e6' : '#9ed0f8'), 'barber_mirror_glass', 'glass', { cast: false });
  addCyl(barber, 0.065, 0.065, 0.24, 12, -9.4, 5.55, 0.97, toon('#3aa8e6'), 'barber_jar_blue', 'glass');
  addCyl(barber, 0.055, 0.055, 0.20, 12, -9.15, 5.55, 0.97, toon('#eab842'), 'barber_tonic_amber', 'glass');
  addCyl(barber, 0.048, 0.048, 0.18, 12, -8.92, 5.55, 0.97, toon('#52bd9f'), 'barber_tonic_mint', 'glass');

  const drawCal = (ctx2, W, H, yr) => {
    ctx2.fillStyle = '#fbf6e8'; ctx2.fillRect(0, 0, W, H);
    ctx2.fillStyle = '#22365c'; ctx2.fillRect(0, 0, W, H * 0.26);
    ctx2.strokeStyle = INK; ctx2.lineWidth = 10; ctx2.strokeRect(5, 5, W - 10, H - 10);
    ctx2.fillStyle = '#f6f4ef'; ctx2.font = '900 44px sans-serif'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
    ctx2.fillText('CALENDAR', W / 2, H * 0.14);
    ctx2.fillStyle = INK; ctx2.font = '900 122px sans-serif';
    ctx2.fillText(yr, W / 2, H * 0.62);
  };
  const initCalYear = state === 'delays' ? '2026' : state === 'night_cut' ? 'NOV 19' : '2013';
  const calCanvas = document.createElement('canvas');
  calCanvas.width = 512; calCanvas.height = 620;
  drawCal(calCanvas.getContext('2d'), 512, 620, initCalYear);
  const calTex = new THREE.CanvasTexture(calCanvas);
  calTex.colorSpace = THREE.SRGBColorSpace;
  const barberCal = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.12), new THREE.MeshBasicMaterial({ map: calTex, side: THREE.DoubleSide }));
  barberCal.name = 'barber_wall_calendar';
  barberCal.userData.role = 'cloth';
  barberCal.userData.text = initCalYear;
  barberCal.position.copy(B2T([-6.35, 5.92, 1.88]));
  barber.add(barberCal);
  let lastCalYear = initCalYear;

  // A1 FIX: Floor heap of 13 years of cut hair — Guy's neutral charcoal hair family (#2a222b lifted for night,
  // ZERO purple tint!), textured with overlapping S-wave locks, dark ink dividers, and crisp lit-side sheen streaks
  // matching cast/guy_hair.mjs, plus 18 sculpted curved floor locks radiating onto the checkered tiles.
  const hairMound = new THREE.Group();
  hairMound.name = 'barber_hair_mound';
  hairMound.visible = state === 'night_cut';
  barber.add(hairMound);

  const hairLocksTex = canvasTex(THREE, 512, 512, (c, W, H) => {
    // Neutral charcoal-slate base (zero purple/violet chroma!)
    c.fillStyle = isNight ? '#3c3a3e' : '#302e32';
    c.fillRect(0, 0, W, H);
    // Layered S-wave hair lock bands with dark ink borders and lit-side silver-charcoal sheen
    for (let row = 0; row < 12; row++) {
      const y0 = row * (H / 12);
      const shade = row % 3 === 0 ? '#4a484d' : row % 3 === 1 ? '#363438' : '#58565b';
      c.fillStyle = shade;
      c.beginPath();
      c.moveTo(0, y0);
      for (let x = 0; x <= W; x += 32) {
        c.lineTo(x, y0 + Math.sin(x * 0.032 + row * 1.1) * 14);
      }
      c.lineTo(W, y0 + 54);
      c.lineTo(0, y0 + 54);
      c.closePath();
      c.fill();
      // Dark ink lock divider
      c.strokeStyle = '#1f1b1e';
      c.lineWidth = 6.5;
      c.beginPath();
      for (let x = 0; x <= W; x += 16) {
        const yy = y0 + Math.sin(x * 0.032 + row * 1.1) * 14;
        if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
      }
      c.stroke();
      // Lit-side sheen streak (same visual grammar as cast/guy_hair.mjs)
      c.strokeStyle = isNight ? '#8b8f96' : '#73767d';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const sx = ((row * 97 + k * 170) % (W - 90)) + 20;
        const sy = y0 + 18 + Math.sin(sx * 0.032 + row * 1.1) * 10;
        c.beginPath();
        c.moveTo(sx, sy);
        c.quadraticCurveTo(sx + 28, sy - 8, sx + 58, sy + 2);
        c.stroke();
      }
    }
    // Fine ink hair strand cross-lines for crisp graphic texture
    c.strokeStyle = '#241e22';
    c.lineWidth = 3.2;
    for (let s = 0; s < 36; s++) {
      const sx = (s * 73) % W, sy = (s * 41) % H;
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo(sx + 38, sy + (s % 2 ? 16 : -14), sx + 74, sy + 6);
      c.stroke();
    }
  });
  hairLocksTex.wrapS = hairLocksTex.wrapT = THREE.RepeatWrapping;
  hairLocksTex.repeat.set(2, 2);

  const matHairLocks = toon('#ffffff', { map: hairLocksTex });
  const matHairDark  = toon(isNight ? '#333136' : '#2a282c');
  const matHairSheen = toon(isNight ? '#757982' : '#64676e');

  // Sculpted low wavy central hair mounds (textured with locks + ink + sheen, NO smooth purple blobs)
  const moundSpecs = [
    [-8.00, 3.60, 0.96, 0.16, 0.92, 0.0],
    [-8.48, 3.12, 0.62, 0.13, 0.78, 0.45],
    [-7.50, 3.15, 0.60, 0.12, 0.76, -0.35],
    [-8.02, 2.72, 0.68, 0.12, 0.66, 0.15],
    [-8.62, 3.92, 0.58, 0.11, 0.72, 0.80],
    [-7.36, 3.94, 0.56, 0.11, 0.70, -0.70],
  ];
  moundSpecs.forEach(([px, py, rad, h, sz, rotY], idx) => {
    const g = new THREE.SphereGeometry(rad, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const m = new THREE.Mesh(g, matHairLocks);
    m.name = `floor_hair_heap_${idx}`;
    m.userData.role = 'cloth';
    m.scale.set(1.0, h / rad, sz);
    m.rotation.y = rotY;
    m.position.copy(B2T([px, py, 0.032]));
    m.castShadow = false;
    m.receiveShadow = true;
    hairMound.add(m);
  });

  // 18 sculpted tapered floor hair locks & curled wisps radiating out across the checkered floor
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = 0.72 + (i % 4) * 0.18;
    const lx = -8.00 + Math.cos(ang) * dist * 1.08;
    const ly = 3.38 + Math.sin(ang) * dist * 0.92;
    const len = 0.34 + (i % 3) * 0.12;
    const rBase = 0.068 + (i % 2) * 0.022;
    const lockM = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, rBase, len, 10),
      i % 4 === 0 ? matHairSheen : i % 2 === 0 ? matHairLocks : matHairDark
    );
    lockM.name = `floor_hair_lock_${i}`;
    lockM.userData.role = 'cloth';
    lockM.position.copy(B2T([lx, ly, 0.055 + (i % 3) * 0.018]));
    lockM.rotation.set(Math.PI / 2 - 0.14, 0, -ang + Math.PI / 2 + (i % 2 ? 0.25 : -0.25));
    lockM.scale.set(1.25, 1.0, 0.45);
    hairMound.add(lockM);
  }

  // ===================================================================================
  // 3. GUY'S BEDROOM (x = -4.0 .. +3.6, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const bedroom = new THREE.Group();
  bedroom.name = 'zone_bedroom';
  root.add(bedroom);

  addBox(bedroom, 7.6, 6.2, 0.06, -0.2, 3.1, -0.03, matOak, 'bedroom_oak_floor', 'wood', { cast: false });
  // A4 Woven patterned teal-and-gold bedroom rug (z = +0.06, zero z-fighting)
  const rugTex = canvasTex(THREE, 256, 256, (c, W, H) => {
    c.fillStyle = '#366f80'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#e6b842'; c.fillRect(0, 18, W, 16); c.fillRect(0, H - 34, W, 16);
    c.fillStyle = '#f4efe4'; c.fillRect(0, 44, W, 8); c.fillRect(0, H - 52, W, 8);
    c.strokeStyle = '#244d5a'; c.lineWidth = 6;
    for (let y = 76; y < H - 64; y += 26) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); }
  });
  addBox(bedroom, 3.2, 2.4, 0.03, 0.75, 3.65, 0.03, toon('#ffffff', { map: rugTex }), 'bedroom_teal_rug', 'cloth', { cast: false });

  // Walls + bright interior ceiling liner (cast: false so 32° sun lights bedroom brightly — A3)
  addBox(bedroom, 7.6, 0.24, 3.85, -0.2, 6.08, 0.0, matBedWall, 'bedroom_wall_back', 'plaster', { cast: false });
  addBox(bedroom, 7.4, 0.06, 0.16, -0.2, 5.93, 0.03, matCream, 'bedroom_baseboard_back', 'wood', { cast: false });
  addBox(bedroom, 0.22, 1.6, 3.85, 3.6, 0.8, 0.0, matBedWall, 'bedroom_div_front', 'plaster', { cast: false });
  addBox(bedroom, 0.22, 1.4, 3.85, 3.6, 5.5, 0.0, matBedWall, 'bedroom_div_back', 'plaster', { cast: false });
  addBox(bedroom, 0.22, 3.2, 1.15, 3.6, 3.2, 2.70, matBedWall, 'bedroom_div_header', 'plaster', { cast: false });
  addBox(bedroom, 1.60, 0.26, 3.85, -3.20, 0.13, 0.0, matBrickWarm, 'bedroom_front_pier_l', 'brick', { cast: false });
  addBox(bedroom, 1.40, 0.26, 3.85, 2.90, 0.13, 0.0, matBrickWarm, 'bedroom_front_pier_r', 'brick', { cast: false });
  addBox(bedroom, 4.60, 0.26, 0.72, -0.10, 0.13, 0.0, matBrickWarm, 'bedroom_window_sill', 'brick', { cast: false });
  addBox(bedroom, 4.60, 0.26, 1.18, -0.10, 0.13, 2.67, matBrickWarm, 'bedroom_window_header', 'brick', { cast: false });
  // A4 Window curtains & cream sill trim on front bay window
  addBox(bedroom, 0.42, 0.12, 2.10, -2.18, 0.24, 0.65, matCream, 'bedroom_curtain_left', 'cloth', { cast: false });
  addBox(bedroom, 0.42, 0.12, 2.10,  1.98, 0.24, 0.65, matCream, 'bedroom_curtain_right', 'cloth', { cast: false });
  addBox(bedroom, 7.4, 5.9, 0.06, -0.2, 3.1, 3.79, matBedCeil, 'bedroom_ceiling_liner', 'plaster', { cast: false, recv: false });
  addBox(bedroom, 7.8, 6.4, 0.30, -0.2, 3.1, 3.85, matRoof, 'bedroom_ceiling_roof', 'roof', { cast: false, recv: false });

  // Interior bedroom light (A4: Rick night = deep blue moonlight + small white-hot bulb + ONE warm bedside lamp pool)
  if (!isNight) {
    const bdFill = new THREE.PointLight(isGolden ? '#ffd89e' : '#fff5e0', 2.8, 14.0, 1.1);
    bdFill.position.copy(B2T([0.1, 2.0, 2.75]));
    bedroom.add(bdFill);
  } else {
    const bdMoon = new THREE.PointLight('#6a96e0', 1.35, 15.0, 1.1);
    bdMoon.position.copy(B2T([0.6, 1.2, 2.65]));
    bedroom.add(bdMoon);
  }

  // A4 Bed & Bright White Pillow + Bedside Nightstand + Glowing Lamp + Alarm Clock (always staged!)
  addBox(bedroom, 1.42, 2.15, 0.36, -2.05, 4.55, 0.03, matWalnut, 'bed_frame_wood', 'wood');
  addBox(bedroom, 1.46, 0.12, 0.94, -2.05, 5.62, 0.03, matWalnut, 'bed_headboard', 'wood');
  addBox(bedroom, 1.32, 2.04, 0.24, -2.05, 4.55, 0.39, matCream, 'bed_mattress', 'cloth');
  addBox(bedroom, 1.36, 1.45, 0.26, -2.05, 4.22, 0.40, matIndigo, 'bed_quilt_indigo', 'cloth');
  addBox(bedroom, 0.92, 0.48, 0.16, -2.05, 5.18, 0.63, matPillow, 'bed_white_pillow', 'cloth');
  // Nightstand + brass bedside lamp (small white-hot bulb + warm glowing shade) + alarm clock
  addBox(bedroom, 0.56, 0.48, 0.56, -2.95, 5.25, 0.03, matOak, 'bedroom_nightstand', 'wood');
  addBox(bedroom, 0.44, 0.04, 0.16, -2.95, 4.99, 0.36, matWalnut, 'nightstand_drawer_top', 'wood');
  addCyl(bedroom, 0.09, 0.13, 0.22, 14, -2.95, 5.25, 0.59, matBrass, 'bedroom_lamp_base', 'metal');
  const lampShadeMat = isNight
    ? new THREE.MeshBasicMaterial({ color: '#ffebb0', toneMapped: false })
    : matCream;
  addCyl(bedroom, 0.12, 0.22, 0.24, 16, -2.95, 5.25, 0.81, lampShadeMat, 'bedroom_lamp_shade', 'lamp', [0, 0, 0], { cast: false });
  const bedLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), matBulbHot);
  bedLampBulb.name = 'bedroom_lamp_globe';
  bedLampBulb.userData.role = 'lamp';
  bedLampBulb.position.copy(B2T([-2.95, 5.25, 0.86]));
  bedroom.add(bedLampBulb);
  addBox(bedroom, 0.16, 0.10, 0.12, -2.72, 5.10, 0.59, toon('#32486c'), 'nightstand_alarm_clock', 'metal');

  // A4 Framed Bedroom Posters & Wall Game Shelf with Colorful Game Cases (NO RED!)
  const sunsetPoster = canvasPlane(THREE, 0.92, 1.14, 'POSTER', (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#3a6eb0'); gr.addColorStop(0.55, '#f4b45c'); gr.addColorStop(1, '#263b66');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffe99c'; c.beginPath(); c.arc(W * 0.5, H * 0.45, W * 0.22, 0, 7); c.fill();
    c.fillStyle = '#22365c'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.35, H * 0.58); c.lineTo(W * 0.68, H * 0.76); c.lineTo(W, H * 0.52); c.lineTo(W, H); c.fill();
    c.strokeStyle = '#f8f2e6'; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
  }, 'bedroom_poster_sunset', 'cloth');
  sunsetPoster.position.copy(B2T([-2.05, 5.93, 2.02]));
  bedroom.add(sunsetPoster);

  const notePoster = canvasPlane(THREE, 0.86, 0.68, '2013 -> 2016?', (c, W, H) => {
    c.fillStyle = '#fae68a'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = INK; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('2013 -> 2016?', W / 2, H * 0.42);
    c.font = '800 38px sans-serif'; c.fillStyle = '#257c7a';
    c.fillText('3 YEARS!', W / 2, H * 0.74);
  }, 'bedroom_sticky_note', 'cloth');
  notePoster.position.copy(B2T([2.35, 5.93, 2.15]));
  bedroom.add(notePoster);

  // Wall game shelf above desk with colorful upright game cases (teal, gold, cobalt, emerald — NO red)
  addBox(bedroom, 1.32, 0.26, 0.05, 2.40, 5.82, 1.48, matWalnut, 'bedroom_game_shelf', 'wood');
  const caseCols = ['#257c7a', '#e6b842', '#3a72b8', '#2e9c58', '#6c4284', '#4ca6c9', '#d4954c'];
  for (let i = 0; i < 7; i++) {
    addBox(bedroom, 0.055, 0.18, 0.24, 1.88 + i * 0.14, 5.80, 1.53, toon(caseCols[i]), `bedroom_game_case_${i}`, 'cloth');
  }

  // EXACT 1:1 SCALE PAIR ON BACK WALL (y = 5.90):
  // (A) FULL-HEIGHT WOODEN BEDROOM DOOR (1.05 m x 2.10 m) at x = -0.35
  const doorG = new THREE.Group();
  doorG.name = 'bedroom_door_unit';
  bedroom.add(doorG);
  addBox(doorG, BEDROOM_DOOR_W + 0.14, 0.10, BEDROOM_DOOR_H + 0.08, -0.35, 5.93, 0.03, matCream, 'bedroom_door_casing', 'wood');
  addBox(doorG, BEDROOM_DOOR_W, 0.06, BEDROOM_DOOR_H, -0.35, 5.89, 0.03, matOak, 'bedroom_door_leaf', 'wood');
  for (const px of [-0.22, 0.22]) {
    addBox(doorG, 0.34, 0.02, 0.72, -0.35 + px, 5.85, 1.18, matWalnut, `door_panel_top_${px}`, 'wood');
    addBox(doorG, 0.34, 0.02, 0.68, -0.35 + px, 5.85, 0.26, matWalnut, `door_panel_bot_${px}`, 'wood');
  }
  addBox(doorG, 0.14, 0.08, 0.035, -0.35 + 0.38, 5.82, 1.04, matBrass, 'door_brass_lever', 'metal');
  addCyl(doorG, 0.015, 0.015, 0.11, 8, -0.35 - 0.51, 5.86, 0.38, matBrass, 'door_hinge_bot', 'metal');
  addCyl(doorG, 0.015, 0.015, 0.11, 8, -0.35 - 0.51, 5.86, 1.65, matBrass, 'door_hinge_top', 'metal');

  // (B) DOOR-SIZED TV MOUNTED RIGHT BESIDE THE DOOR at x = +0.96 (EXACT 1:1 1.05 m x 2.10 m!)
  const tvG = new THREE.Group();
  tvG.name = 'bedroom_door_sized_tv';
  bedroom.add(tvG);
  addBox(tvG, DOOR_TV_W, 0.08, DOOR_TV_H, 0.96, 5.88, 0.03, matIron, 'door_tv_bezel_frame', 'metal');
  const tvScreenMat = showPayoff || isNight
    ? new THREE.MeshBasicMaterial({ color: '#c6e6ff', toneMapped: false })
    : toon('#34455e');
  addBox(tvG, DOOR_TV_W - 0.07, 0.02, DOOR_TV_H - 0.09, 0.96, 5.83, 0.075, tvScreenMat, 'door_tv_screen', showPayoff ? 'lamp' : 'glass', { cast: false });
  if (showPayoff) {
    const tvArt = canvasPlane(THREE, DOOR_TV_W - 0.10, DOOR_TV_H - 0.14, 'GTA VI', (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#4f8fd6'); gr.addColorStop(0.55, '#f4b56a'); gr.addColorStop(1, '#2a3d66');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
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

  // Payoff console + GTA VI case + PAID box + warm lamp & TV bounce lights (A3)
  if (showPayoff) {
    addBox(bedroom, 0.44, 0.26, 0.13, 0.28, 5.20, 0.03, matCream, 'payoff_new_console', 'metal');
    addBox(bedroom, 0.36, 0.03, 0.025, 0.28, 5.06, 0.10, new THREE.MeshBasicMaterial({ color: '#4cf0ff', toneMapped: false }), 'payoff_console_led', 'lamp');
    const gameCase = canvasPlane(THREE, 0.24, 0.32, 'GTA VI', (c, W, H) => {
      c.fillStyle = '#3876b8'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f2b85c'; c.fillRect(0, H * 0.55, W, H * 0.45);
      c.fillStyle = '#ffffff'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('GTA', W / 2, H * 0.32); c.fillText('VI', W / 2, H * 0.72);
    }, 'payoff_gtavi_case', 'cloth');
    gameCase.position.copy(B2T([0.76, 5.18, 0.20]));
    bedroom.add(gameCase);

    addBox(bedroom, 0.44, 0.32, 0.26, -0.32, 4.92, 0.03, toon('#d09b5e'), 'payoff_paid_box', 'wood');
    const paidLbl = canvasPlane(THREE, 0.26, 0.14, 'PAID', (c, W, H) => {
      c.fillStyle = '#faf4e6'; c.fillRect(0, 0, W, H);
      c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
      c.fillStyle = '#2e9c58'; c.font = '900 78px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('PAID', W / 2, H / 2 + 4);
    }, 'payoff_paid_label', 'cloth');
    paidLbl.position.copy(B2T([-0.32, 4.75, 0.16]));
    bedroom.add(paidLbl);

    // A4 ONE WARM BEDSIDE LAMP POOL (Rick night finish): visible brass standing lamp in the alcove between bed & door
    // (x = -1.16, y = 5.50 — inside f_02065 & S6 framing, 0.95 m behind Guy) with white-hot bulb, glowing warm shade,
    // soft additive golden wall wash + floor pool + light cone, and warm PointLights driving mean brightness >= 0.31
    // against deep twilight-blue walls (never flat daytime blue).
    addCyl(bedroom, 0.14, 0.17, 0.04, 18, -1.16, 5.50, 0.03, matBrass, 'bedroom_floor_lamp_base', 'metal');
    addCyl(bedroom, 0.020, 0.024, 1.48, 12, -1.16, 5.50, 0.07, matBrass, 'bedroom_floor_lamp_stem', 'metal');
    const flShadeMat = new THREE.MeshBasicMaterial({ color: '#ffebb0', toneMapped: false });
    addCyl(bedroom, 0.14, 0.24, 0.28, 18, -1.16, 5.50, 1.50, flShadeMat, 'bedroom_floor_lamp_shade', 'lamp', [0, 0, 0], { cast: false });
    const flBulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), matBulbHot);
    flBulb.name = 'bedroom_floor_lamp_globe';
    flBulb.userData.role = 'lamp';
    flBulb.position.copy(B2T([-1.16, 5.50, 1.55]));
    bedroom.add(flBulb);

    const warmPoolTex = canvasTex(THREE, 256, 256, (c, W, H) => {
      const rg = c.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.49);
      rg.addColorStop(0.0, 'rgba(255, 224, 138, 0.88)');
      rg.addColorStop(0.45, 'rgba(255, 190, 88, 0.44)');
      rg.addColorStop(1.0, 'rgba(255, 170, 64, 0.0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
    });
    const warmWallWash = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.8),
      new THREE.MeshBasicMaterial({ map: warmPoolTex, transparent: true, opacity: 0.50, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    warmWallWash.name = 'bedroom_lamp_wall_glow';
    warmWallWash.userData.role = 'lamp';
    warmWallWash.position.copy(B2T([-1.08, 5.91, 1.52]));
    bedroom.add(warmWallWash);

    const warmFloorPool = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.8),
      new THREE.MeshBasicMaterial({ map: warmPoolTex, transparent: true, opacity: 0.44, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    warmFloorPool.name = 'bedroom_lamp_floor_glow';
    warmFloorPool.userData.role = 'lamp';
    warmFloorPool.rotation.x = -Math.PI / 2;
    warmFloorPool.position.copy(B2T([-0.95, 4.45, 0.072]));
    bedroom.add(warmFloorPool);

    const coneTex = canvasTex(THREE, 128, 256, (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0.0, 'rgba(255, 232, 152, 0.68)');
      gr.addColorStop(0.6, 'rgba(255, 196, 92, 0.25)');
      gr.addColorStop(1.0, 'rgba(255, 175, 64, 0.0)');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
    });
    const lampCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 1.35, 1.35, 24, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    lampCone.name = 'bedroom_lamp_light_cone';
    lampCone.userData.role = 'lamp';
    lampCone.position.copy(B2T([-1.16, 5.50, 0.88]));
    bedroom.add(lampCone);

    const bedLight = new THREE.PointLight('#ffc45c', 7.4, 12.5, 1.0);
    bedLight.position.copy(B2T([-1.16, 4.85, 1.56]));
    bedroom.add(bedLight);
    const bedFloorWarm = new THREE.PointLight('#ffd478', 4.2, 9.5, 1.0);
    bedFloorWarm.position.copy(B2T([-0.85, 4.10, 1.10]));
    bedroom.add(bedFloorWarm);
    const tvBounce = new THREE.PointLight('#98ceff', 3.2, 10.5, 1.0);
    tvBounce.position.copy(B2T([0.92, 4.45, 1.25]));
    bedroom.add(tvBounce);
  }

  // Gaming Desk against shared right wall (x = +2.45, y = 3.40) + chair + GTA V box + monitor
  addBox(bedroom, 1.36, 0.72, 0.06, 2.45, 3.40, 0.72, matOak, 'gaming_desk_top', 'wood');
  for (const lx of [-0.60, 0.60]) for (const ly of [-0.28, 0.28]) {
    addBox(bedroom, 0.06, 0.06, 0.70, 2.45 + lx, 3.40 + ly, 0.03, matIron, `desk_leg_${lx}_${ly}`, 'metal');
  }
  addBox(bedroom, 0.64, 0.06, 0.40, 2.55, 3.62, 0.86, matIron, 'gaming_monitor_bezel', 'metal');
  addBox(bedroom, 0.58, 0.02, 0.34, 2.55, 3.58, 0.89, toon('#5fb8d8'), 'gaming_monitor_screen', 'glass', { cast: false });
  const gtavSign = canvasPlane(THREE, 0.26, 0.34, 'GTA V', (c, W, H) => {
    c.fillStyle = '#2e8858'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
    c.fillStyle = '#ffffff'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GTA', W / 2, H * 0.34); c.fillText('V', W / 2, H * 0.72);
  }, 'desk_gtav_box', 'cloth');
  gtavSign.position.copy(B2T([2.02, 3.48, 0.95]));
  bedroom.add(gtavSign);
  // A4 Gaming desk stool/chair tucked beside desk
  addCyl(bedroom, 0.22, 0.24, 0.05, 14, 2.52, 2.62, 0.03, matIron, 'desk_chair_base', 'metal');
  addCyl(bedroom, 0.04, 0.04, 0.42, 10, 2.52, 2.62, 0.08, matSteel, 'desk_chair_stem', 'metal');
  addBox(bedroom, 0.44, 0.42, 0.08, 2.52, 2.62, 0.48, toon('#2e4b6e'), 'desk_chair_seat', 'cloth');

  // ===================================================================================
  // 4. OPEN SHOP COUNTER BAY (x = +3.6 .. +6.4, y = 0.0 .. +6.2, interior floor z = +0.03)
  // ===================================================================================
  const counterBay = new THREE.Group();
  counterBay.name = 'zone_counter_bay';
  root.add(counterBay);

  addBox(counterBay, 2.8, 6.2, 0.06, 5.0, 3.1, -0.03, matCheckFloor, 'counter_bay_floor', 'stone', { cast: false });
  addBox(counterBay, 2.8, 0.24, 3.85, 5.0, 6.08, 0.0, matShopWall, 'counter_bay_wall_back', 'plaster', { cast: false });
  addBox(counterBay, 0.24, 6.2, 3.85, 6.4, 3.1, 0.0, matShopWall, 'counter_bay_wall_right', 'plaster', { cast: false });
  addBox(counterBay, 2.8, 0.26, 0.90, 5.0, 0.13, 0.0, matMintTrim, 'counter_bay_front_sill', 'wood', { cast: false });
  addBox(counterBay, 2.8, 0.26, 0.95, 5.0, 0.13, 2.90, matMintTrim, 'counter_bay_front_header', 'wood', { cast: false });
  addBox(counterBay, 2.7, 5.9, 0.06, 5.0, 3.1, 3.79, matCeilingIn, 'counter_bay_ceiling_liner', 'plaster', { cast: false, recv: false });
  addBox(counterBay, 3.0, 6.4, 0.30, 5.0, 3.1, 3.85, matRoof, 'counter_bay_roof', 'roof', { cast: false, recv: false });

  if (!isNight) {
    const cFill = new THREE.PointLight('#fff4de', 2.4, 12.0, 1.1);
    cFill.position.copy(B2T([5.0, 2.2, 2.75]));
    counterBay.add(cFill);
  }

  addBox(counterBay, 2.2, 0.68, 0.90, 5.0, 3.35, 0.03, matSteel, 'shop_service_counter', 'metal');
  addBox(counterBay, 0.42, 0.34, 0.32, 4.35, 3.35, 0.93, matIron, 'shop_cash_register', 'metal');
  addBox(counterBay, 0.32, 0.16, 0.42, 5.95, 5.88, 1.48, matBrass, 'shop_time_clock', 'metal');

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
  addBox(gameStore, 7.6, 0.24, 3.85, 10.2, 6.08, 0.0, matBedWall, 'gamestore_wall_back', 'plaster', { cast: false });
  addBox(gameStore, 0.24, 6.2, 3.85, 13.88, 3.1, 0.0, matBrickGame, 'gamestore_wall_right', 'brick', { cast: false });
  addBox(gameStore, 0.80, 0.26, 3.85, 6.80, 0.13, 0.0, matBrickGame, 'gamestore_front_pier_l', 'brick', { cast: false });
  addBox(gameStore, 1.40, 0.26, 3.85, 13.10, 0.13, 0.0, matBrickGame, 'gamestore_front_pier_r', 'brick', { cast: false });
  addBox(gameStore, 5.20, 0.26, 0.72, 9.80, 0.13, 0.0, matNavy, 'gamestore_window_sill', 'wood', { cast: false });
  addBox(gameStore, 7.6, 0.30, 0.95, 10.2, 0.13, 2.90, matNavy, 'gamestore_front_header', 'wood', { cast: false });
  addBox(gameStore, 5.15, 0.04, 2.16, 9.80, 0.13, 0.73, matGlass, 'gamestore_front_glass', 'glass', { cast: false });
  addBox(gameStore, 7.8, 6.4, 0.30, 10.2, 3.1, 3.85, matRoof, 'gamestore_roof', 'roof', { cast: false, recv: false });

  const gameFascia = canvasPlane(THREE, 4.6, 0.64, 'GAME STORE', (c, W, H) => {
    c.fillStyle = '#263b66'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#f2c94c'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#f6f4ef'; c.font = '900 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GAME STORE', W / 2, H / 2 + 4);
  }, 'gamestore_fascia_sign', 'wood');
  gameFascia.position.copy(B2T([9.8, -0.05, 3.38]));
  gameStore.add(gameFascia);

  addCyl(gameStore, 0.34, 0.34, 0.08, 24, 13.0, -0.04, 2.48, matBrass, 'midnight_clock_rim', 'metal', [Math.PI / 2, 0, 0]);
  const clockFace = canvasPlane(THREE, 0.58, 0.58, '12:00', (c, W, H) => {
    c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.46, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 14; c.stroke();
    c.fillStyle = INK; c.font = '900 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('12', W / 2, H * 0.22);
    c.strokeStyle = INK; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2, H * 0.28); c.stroke();
  }, 'midnight_clock_face', isNight ? 'lamp' : 'cloth');
  clockFace.position.copy(B2T([13.0, -0.09, 2.48]));
  gameStore.add(clockFace);

  // A5 Lifted window posters (z = 2.04 / 1.98) so sidewalk characters NEVER cover the headline!
  const drawMainPoster = (ctx2, W, H, mode) => {
    const bg = mode === 'delays_nov' || mode === 'delays_may' ? '#e59226' : mode === 'night_cut' ? '#2e9c58' : '#3568a8';
    ctx2.fillStyle = bg; ctx2.fillRect(0, 0, W, H);
    ctx2.strokeStyle = INK; ctx2.lineWidth = 16; ctx2.strokeRect(10, 10, W - 20, H - 20);
    ctx2.fillStyle = mode.startsWith('delays') ? INK : '#ffffff';
    ctx2.font = '900 58px sans-serif'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
    if (mode === 'delays_nov') {
      ctx2.fillText('DELAYED AGAIN', W / 2, H * 0.34);
      ctx2.fillStyle = '#faf5e8'; ctx2.fillRect(36, H * 0.54, W - 72, H * 0.30);
      ctx2.fillStyle = INK; ctx2.font = '900 72px sans-serif';
      ctx2.fillText('-> NOV 19', W / 2, H * 0.69);
    } else if (mode === 'delays_may') {
      ctx2.fillText('DELAYED', W / 2, H * 0.34);
      ctx2.fillStyle = '#faf5e8'; ctx2.fillRect(36, H * 0.54, W - 72, H * 0.30);
      ctx2.fillStyle = INK; ctx2.font = '900 68px sans-serif';
      ctx2.fillText('-> MAY 2026', W / 2, H * 0.69);
    } else if (mode === 'night_cut') {
      ctx2.fillText('GTA VI', W / 2, H * 0.34);
      ctx2.fillStyle = '#f2c94c'; ctx2.font = '900 78px sans-serif';
      ctx2.fillText('OUT NOW', W / 2, H * 0.68);
    } else {
      ctx2.fillText('GTA VI', W / 2, H * 0.34);
      ctx2.fillStyle = '#f2c94c'; ctx2.font = '900 84px sans-serif';
      ctx2.fillText('2025', W / 2, H * 0.68);
    }
  };
  const initPosterMode = state === 'night_cut' ? 'night_cut' : state === 'delays' ? 'delays_nov' : '2013';
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512; pCanvas.height = 336;
  drawMainPoster(pCanvas.getContext('2d'), 512, 336, initPosterMode);
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;
  const posterMain = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.48), new THREE.MeshBasicMaterial({ map: pTex, side: THREE.DoubleSide }));
  posterMain.name = 'gamestore_poster_main';
  posterMain.userData.role = isNight ? 'lamp' : 'cloth';
  posterMain.userData.text = initPosterMode === 'night_cut' ? 'GTA VI — OUT NOW' : initPosterMode === 'delays_nov' ? 'DELAYED AGAIN -> NOV 19' : 'GTA VI — 2025';
  posterMain.position.copy(B2T([9.55, 0.25, 2.04]));
  gameStore.add(posterMain);
  let lastPosterMode = initPosterMode;

  const subTitle = state === 'night_cut' ? 'MIDNIGHT LAUNCH' : state === 'delays' ? 'MAY 2026' : 'GTA V OUT NOW';
  const posterSub = canvasPlane(THREE, 1.40, 0.98, subTitle, (c, W, H) => {
    c.fillStyle = state === 'delays' ? '#f2b844' : '#f4efe4'; c.fillRect(0, 0, W, H);
    c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = INK; c.font = '900 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(state === 'delays' ? 'MAY 2026' : state === 'night_cut' ? 'NOV 19' : 'GTA V', W / 2, H * 0.50);
  }, 'gamestore_poster_sub', 'cloth');
  posterSub.position.copy(B2T([11.55, 0.25, 1.98]));
  if (state === 'delays') posterSub.rotation.z = -0.14;
  gameStore.add(posterSub);

  if (isNight) {
    const winLight = new THREE.PointLight('#ffde96', 4.6, 12.0, 1.0);
    winLight.position.copy(B2T([9.8, -1.6, 2.1]));
    gameStore.add(winLight);
    const sideMoon = new THREE.PointLight('#9bc4ff', 3.6, 16.0, 1.0);
    sideMoon.position.copy(B2T([10.4, -3.8, 2.5]));
    gameStore.add(sideMoon);
  } else if (isGolden) {
    // A6: warm interior & sidewalk bounce lifts darkest 1% behind storefront window & under hair (f_00645 p1 >= 0.08)
    const gsWarmIn = new THREE.PointLight('#ffd48c', 3.6, 12.0, 1.0);
    gsWarmIn.position.copy(B2T([9.8, 1.8, 2.2]));
    gameStore.add(gsWarmIn);
    const gsSideWarm = new THREE.PointLight('#ffd196', 3.0, 15.0, 1.0);
    gsSideWarm.position.copy(B2T([9.8, -3.3, 1.9]));
    gameStore.add(gsSideWarm);
  }

  // ===================================================================================
  // 6. FOREGROUND WIPE OBJECTS: STREETLAMPS, MULLION, OAK TREE (moved clear right!), BUS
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
      const sl = new THREE.PointLight('#d6e6ff', 3.0, 12, 1.4);
      sl.position.copy(B2T([lx, ly, 3.85]));
      lg.add(sl);
    }
    return lg;
  };
  buildLamp(-2.2, -3.2, 'wipe_lamp_1');
  buildLamp(7.4, -3.2, 'wipe_lamp_2');

  addCyl(root, 0.065, 0.065, 3.10, 10, 8.2, -0.45, 0.0, matIron, 'wipe_mullion_post', 'metal');

  // A5 FIX: Boulevard Oak Tree moved from [11.2, -3.2] -> [13.8, -3.1] so "GAME STORE" sign is 100% clear!
  if (trees && trees.tree) {
    trees.tree({ kind: 'oak', at: [13.8, -3.1, 0.0], height: 5.4, seed: 17 });
  } else {
    addCyl(root, 0.22, 0.28, 2.6, 10, 13.8, -3.1, 0.0, matWalnut, 'wipe_tree_trunk', 'wood');
    const cr = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), toon('#4c7a3c'));
    cr.name = 'wipe_tree_crown';
    cr.userData.role = 'foliage';
    cr.position.copy(B2T([13.8, -3.1, 3.4]));
    root.add(cr);
  }

  // Drivable City Bus (Y3 wipe on road y = -5.6, amber-blue transit livery — ZERO RED!)
  const bus = new THREE.Group();
  bus.name = 'wipe_city_bus';
  bus.position.copy(B2T([-22.0, -5.6, 0.0]));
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

  const anchors = {
    chair:         [-8.0, 3.85, 0.65],
    barber_door:   [-5.2, 0.0, 1.05],
    barber_pole:   [-6.1, -0.55, 1.50],
    desk:          [2.45, 3.40, 0.78],
    controller:    [2.25, 3.25, 0.80],
    pillow:        [-2.05, 5.18, 0.72],
    bedroom_door:  [-0.35, 5.89, 1.08],
    tv:            [0.96, 5.86, 1.08],
    counter:       [5.0, 3.35, 0.93],
    game_window:   [9.55, 0.25, 2.04],
    midnight_clock:[13.0, -0.09, 2.48],
    hair_mound:    [-8.0, 3.38, 0.22],
    wipe_lamp_1:   [-2.2, -3.2, 1.5],
    wipe_pier_1:   [-3.2, 0.13, 1.5],
    wipe_mullion:  [8.2, -0.45, 1.5],
    wipe_lamp_2:   [7.4, -3.2, 1.5],
    wipe_tree_1:   [13.8, -3.1, 1.5],
    wipe_bus:      [-22.0, -5.6, 1.5],
  };

  const room_bounds = {
    barbershop:  { min: [-11.75, 0.25, 0.15], max: [-4.15, 5.90, 3.65] },
    bedroom:     { min: [-3.85,  0.25, 0.15], max: [ 3.45, 5.90, 3.65] },
    counter_bay: { min: [ 3.75,  0.25, 0.15], max: [ 6.25, 5.90, 3.65] },
    game_store:  { min: [ 6.55,  0.25, 0.15], max: [13.70, 5.90, 3.65] },
  };

  const isPreview = !!(film && film.end && film.end > 2200);

  function update(f, t) {
    // World secondary life: barber pole spins smoothly (CB_RULES 5)
    poleSpin.rotation.y = t * 1.8;

    // City bus parks off-left except Y3 wipe window (f612..f650)
    if (!isPreview && f >= 612 && f <= 650) {
      const u = (f - 612) / 38;
      bus.position.copy(B2T([-10 + u * 26, -5.6, 0.0]));
    } else {
      bus.position.copy(B2T([-22.0, -5.6, 0.0]));
    }

    // Dynamic story state updates in full film.json (1982 frames)
    if (!isPreview) {
      const wantCal = state === 'night_cut' ? 'NOV 19'
        : state === 'delays' ? '2026'
        : f >= 629 ? '2025'
        : f >= 387 ? '2019'
        : f >= 261 ? '2016'
        : '2013';
      if (wantCal !== lastCalYear) {
        drawCal(calCanvas.getContext('2d'), 512, 620, wantCal);
        calTex.needsUpdate = true;
        barberCal.userData.text = wantCal;
        lastCalYear = wantCal;
      }

      const wantPoster = state === 'night_cut' ? 'night_cut'
        : state === 'delays' ? (f >= 901 ? 'delays_nov' : 'delays_may')
        : '2013';
      if (wantPoster !== lastPosterMode) {
        drawMainPoster(pCanvas.getContext('2d'), 512, 336, wantPoster);
        pTex.needsUpdate = true;
        lastPosterMode = wantPoster;
      }

      if (state === 'night_cut') {
        hairMound.visible = f >= 1291;
      }
    }
  }

  return { update, anchors, room_bounds };
}
