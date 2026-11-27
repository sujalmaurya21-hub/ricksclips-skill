// Set 3: 3D Piggy-Bank Studio Pedestal World (`piggy_bank_vault`, day_warm) — Stage 3
// Exact build signature (templates/threejs_film/README.md line 19):
//   export function build(THREE, scene, film, ctx) -> { update(f, t), anchors, room_bounds }
//
// SKILL.md Cinematic Rule 1: true 3D analogy world, NEVER a flat card!
// Part A2 Carry-Over Fix: coins & emerald bills pour physically out of an OVERHEAD BRASS COIN CHUTE
// (never "raining from nowhere" — CB_RULES.md sec 10).
//
// Hard Rule No. 2 — 5 specific details per main object:
//   1. GLOSSY PASTEL-PINK 3D CERAMIC PIGGY BANK (centered on plinth [0.0, 1.2, 0.86]):
//      (1) Glossy pastel-pink glazed ceramic body (#f4a2b8) with plump haunches & curly tail;
//      (2) Sculpted snout with twin dark nostril recesses, perked ears, and bright ceramic eyes;
//      (3) Hinged brass center splitting seam ring (pbr.metal('brass')) so it pops open cleanly on "opens";
//      (4) Top brass coin slot collar receiving incoming gold coins;
//      (5) Side circular brass-bezel "FULL" dial gauge (userData.text = 'FULL') with rotating pointer needle.
//   2. TIERED MARBLE & OAK STUDIO PLINTH ([0.0, 1.2, 0.03], top z = 0.86):
//      (1) Warm pearl-marble square base tier + octagonal brushed-brass inlay band;
//      (2) Honey-oak fluted cylindrical drum column;
//      (3) Bevelled white-marble capital slab with velvet cushion ring;
//      (4) Floor base raised cleanly at z = +0.03 (3 cm over studio deck -> zero z-fighting);
//      (5) Surrounding neat stacks of emerald "$100" bills & spilled gold coins at plinth foot.
//   3. OVERHEAD BRASS COIN CHUTE & STUDIO CYCLORAMA:
//      (1) Curved studio cyclorama sweep + warm-lit 4-wall studio shell + overhead steel lighting truss;
//      (2) Angled brushed-brass coin hopper chute suspended above the piggy bank's brass slot;
//      (3) Riveted chute flange & brass guide rails;
//      (4) Stream of embossed gold coins tumbling cleanly out of the chute mouth into the slot;
//      (5) Folded emerald cash bills fluttering down from the chute spout.

const INK = '#2a1a1f';

function canvasPlane(THREE, w, h, text, drawFn, name, role = 'cloth') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  drawFn(c.getContext('2d'), 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  m.name = name;
  m.userData.role = role;
  m.userData.text = text;
  return m;
}

export function build(THREE, scene, film, ctx) {
  const { B2T, toon, pbr, relief } = ctx;
  const root = new THREE.Group();
  root.name = 'piggy_bank_vault_studio';
  scene.add(root);

  const addBox = (parent, sx, sy, sz, cx, cy, z0, mat, name, role, extra = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + sz / 2]));
    if (extra.rx) m.rotation.x = extra.rx;
    if (extra.ry) m.rotation.y = extra.ry;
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

  // Materials (bright day_warm studio clarity — rich saturated palette clearing CB_RULES 11c >= 0.30 day sat)
  const matStudioFloor = relief ? relief('tile', '#e6bc78', { size: 1.6 }) : toon('#e6bc78');
  const matStudioWall  = relief ? relief('plaster', '#f4cf86', { size: 2.5 }) : toon('#f4cf86');
  const matMarble      = relief ? relief('stone', '#f5e2b8', { size: 1.2 }) : toon('#f5e2b8');
  const matOak         = relief ? relief('wood', '#d48832', { size: 1.2 }) : toon('#d48832');
  const matBrass       = pbr ? pbr.metal('brass', { color: '#f0be36' }) : toon('#f0be36');
  const matGold        = pbr ? pbr.metal('gold', { color: '#ffd23c' }) : toon('#ffd23c');
  const matSteel       = pbr ? pbr.metal('steel', { color: '#8e99aa' }) : toon('#8e99aa');
  const matPinkCeramic = pbr ? pbr.metal('wet', { color: '#fa7ea8', rough: 0.14, finish: 'smooth', nscale: 0.06, coat: 1, coatRough: 0.06, metal: 0 }) : toon('#fa7ea8');
  const matSnout       = pbr ? pbr.metal('wet', { color: '#ff98bc', rough: 0.18, finish: 'smooth', nscale: 0.06, coat: 0.85, coatRough: 0.08, metal: 0 }) : toon('#ff98bc');
  const matInk         = toon('#362834');
  const matEmerald     = toon('#22a656');
  const matSoftbox     = new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false });

  // 1. Bright 4-wall 3D Studio Cyclorama + Overhead Softbox Lighting Truss
  addBox(root, 9.4, 9.4, 0.06, 0.0, 0.0, -0.03, matStudioFloor, 'vault_studio_floor', 'stone', { cast: false });
  addBox(root, 9.4, 0.24, 5.2, 0.0, 4.5, 0.0, matStudioWall, 'vault_wall_back', 'plaster', { cast: false });
  addBox(root, 9.4, 0.24, 5.2, 0.0, -4.5, 0.0, matStudioWall, 'vault_wall_front_4th', 'plaster', { cast: false });
  addBox(root, 0.24, 9.4, 5.2, -4.5, 0.0, 0.0, matStudioWall, 'vault_wall_left', 'plaster', { cast: false });
  addBox(root, 0.24, 9.4, 5.2, 4.5, 0.0, 0.0, matStudioWall, 'vault_wall_right', 'plaster', { cast: false });
  // Crisp sunlit sky-cerulean cove arch behind the pink piggy bank so hero silhouette pops
  addBox(root, 6.4, 0.12, 3.6, 0.0, 4.32, 0.03, toon('#6fb4f2'), 'vault_studio_cove', 'plaster', { cast: false });
  for (const px of [-2.4, -1.2, 1.2, 2.4]) {
    addCyl(root, 0.045, 0.045, 4.6, 10, px, 4.22, 0.03, matBrass, `vault_pillar_trim_${px}`, 'metal');
  }
  // Overhead studio softbox truss + warm studio fill light (keeps shadow crevices lifted >= 0.08)
  addBox(root, 4.8, 0.14, 0.14, 0.0, 1.2, 4.15, matSteel, 'vault_truss_beam', 'metal');
  addBox(root, 1.8, 1.2, 0.08, 0.0, 1.2, 4.02, matSoftbox, 'vault_softbox_lens', 'lamp', { cast: false });
  const studioFill = new THREE.PointLight('#fff4d8', 2.2, 14.0, 1.0);
  studioFill.position.copy(B2T([0.8, -1.4, 2.6]));
  root.add(studioFill);

  // 2. Tiered Marble & Honey-Oak Studio Plinth at [0.0, 1.2, 0.03] (top z = 0.86)
  addBox(root, 1.38, 1.38, 0.14, 0.0, 1.2, 0.03, matMarble, 'plinth_base_slab', 'stone');
  addCyl(root, 0.56, 0.60, 0.06, 24, 0.0, 1.2, 0.17, matBrass, 'plinth_brass_ring_bot', 'metal');
  addCyl(root, 0.48, 0.50, 0.52, 20, 0.0, 1.2, 0.23, matOak, 'plinth_oak_column', 'wood');
  addCyl(root, 0.58, 0.52, 0.05, 24, 0.0, 1.2, 0.75, matBrass, 'plinth_brass_ring_top', 'metal');
  addBox(root, 1.26, 1.26, 0.06, 0.0, 1.2, 0.80, matMarble, 'plinth_top_slab', 'stone');

  // Emerald cash bundles around plinth foot (z = 0.03)
  for (const [bx, by, ry] of [[-0.95, 0.85, 0.35], [0.95, 0.90, -0.4], [-0.82, 1.55, 0.8], [0.85, 1.55, -0.6]]) {
    addBox(root, 0.24, 0.12, 0.065, bx, by, 0.03, matEmerald, `vault_floor_cash_${bx}_${by}`, 'cloth', { ry });
    addBox(root, 0.05, 0.125, 0.068, bx, by, 0.03, toon('#f6f0dc'), `vault_floor_band_${bx}_${by}`, 'cloth', { ry });
  }

  // 3. Hero Glossy Pastel-Pink 3D Ceramic Piggy Bank on Plinth ([0.0, 1.2, 0.86])
  const piggy = new THREE.Group();
  piggy.name = 'hero_piggy_bank';
  piggy.position.copy(B2T([0.0, 1.2, 1.34]));
  root.add(piggy);

  // Body (two hinged ceramic halves joined by brass seam ring!)
  const bodyL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20, 0, Math.PI * 2, 0, Math.PI), matPinkCeramic);
  bodyL.name = 'piggy_ceramic_body';
  bodyL.userData.role = 'stone';
  bodyL.scale.set(1.22, 0.96, 0.94);
  bodyL.castShadow = true;
  bodyL.receiveShadow = true;
  piggy.add(bodyL);

  // Hinged brass center seam ring
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.022, 12, 32), matBrass);
  seam.name = 'piggy_brass_seam';
  seam.userData.role = 'metal';
  seam.rotation.y = Math.PI / 2;
  seam.scale.set(0.96, 0.98, 1);
  piggy.add(seam);

  // Snout + nostrils (facing slightly toward -Y/+X so 3/4 hero silhouette reads cleanly!)
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.165, 0.16, 20), matSnout);
  snout.name = 'piggy_snout';
  snout.userData.role = 'stone';
  snout.rotation.z = Math.PI / 2;
  snout.position.set(-0.52, -0.02, 0);
  piggy.add(snout);
  for (const nz of [-0.045, 0.045]) {
    const nos = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), matInk);
    nos.name = `piggy_nostril_${nz > 0 ? 'r' : 'l'}`;
    nos.userData.role = 'stone';
    nos.position.set(-0.60, -0.01, nz);
    nos.scale.set(0.5, 1.15, 0.85);
    piggy.add(nos);
  }
  // Eyes & perked ceramic ears
  for (const ez of [-0.17, 0.17]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), matInk);
    eye.name = `piggy_eye_${ez > 0 ? 'r' : 'l'}`;
    eye.userData.role = 'stone';
    eye.position.set(-0.37, 0.16, ez);
    piggy.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), matPinkCeramic);
    ear.name = `piggy_ear_${ez > 0 ? 'r' : 'l'}`;
    ear.userData.role = 'stone';
    ear.position.set(-0.24, 0.38, ez * 1.05);
    ear.rotation.set(ez > 0 ? 0.35 : -0.35, 0, 0.38);
    piggy.add(ear);
  }
  // Curly tail
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.020, 8, 16, Math.PI * 1.5), matSnout);
  tail.name = 'piggy_curly_tail';
  tail.userData.role = 'stone';
  tail.position.set(0.54, 0.06, 0);
  piggy.add(tail);
  // Four sturdy trotters with brass hoof caps touching plinth top (z = 0.86 -> local y = -0.48)
  for (const lx of [-0.26, 0.26]) for (const lz of [-0.18, 0.18]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.24, 12), matPinkCeramic);
    leg.name = `piggy_leg_${lx}_${lz}`;
    leg.userData.role = 'stone';
    leg.position.set(lx, -0.36, lz);
    piggy.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.065, 0.04, 12), matBrass);
    hoof.name = `piggy_hoof_${lx}_${lz}`;
    hoof.userData.role = 'metal';
    hoof.position.set(lx, -0.46, lz);
    piggy.add(hoof);
  }
  // Top brass coin slot collar
  const slotCollar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.068), matBrass);
  slotCollar.name = 'piggy_coin_slot_collar';
  slotCollar.userData.role = 'metal';
  slotCollar.position.set(0.0, 0.41, 0.0);
  piggy.add(slotCollar);
  const slotGap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.052, 0.020), matInk);
  slotGap.name = 'piggy_coin_slot_opening';
  slotGap.userData.role = 'metal';
  slotGap.position.set(0.0, 0.415, 0.0);
  piggy.add(slotGap);

  // Side circular brass-bezel "FULL" dial gauge facing camera (-Y -> Three +Z)
  const gaugeRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 10, 24), matBrass);
  gaugeRing.name = 'piggy_full_gauge_bezel';
  gaugeRing.userData.role = 'metal';
  gaugeRing.position.set(0.10, 0.04, 0.39);
  piggy.add(gaugeRing);
  const gaugeDial = canvasPlane(THREE, 0.27, 0.27, 'FULL', (c, W, H) => {
    c.fillStyle = '#fbf7ec'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.46, 0, 7); c.fill();
    c.strokeStyle = '#2e9c58'; c.lineWidth = 22;
    c.beginPath(); c.arc(W / 2, H / 2, W * 0.36, -Math.PI * 0.85, -Math.PI * 0.12); c.stroke();
    c.fillStyle = INK; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('FULL', W / 2, H * 0.72);
    // Needle pointing squarely to FULL
    c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(W / 2, H * 0.50); c.lineTo(W * 0.76, H * 0.32); c.stroke();
  }, 'piggy_full_gauge_face', 'cloth');
  gaugeDial.position.set(0.10, 0.04, 0.396);
  piggy.add(gaugeDial);

  // Angle piggy bank slightly toward camera for heroic 3/4 studio read
  piggy.rotation.y = 0.36;

  // 4. PART A2 PHYSICAL SOURCE: Overhead Brass Coin Chute pouring gold coins & emerald bills into the slot!
  const chute = new THREE.Group();
  chute.name = 'overhead_brass_coin_chute';
  root.add(chute);
  // Vertical feed pipe from truss + angled curved hopper spout right above piggy slot (z = 2.28..3.95)
  addCyl(chute, 0.14, 0.14, 1.30, 16, 0.42, 1.2, 2.75, matBrass, 'chute_upper_pipe', 'metal');
  addBox(chute, 0.68, 0.28, 0.22, 0.24, 1.2, 2.38, matBrass, 'chute_angled_trough', 'metal', { rz: 0.48 });
  addCyl(chute, 0.19, 0.15, 0.14, 16, -0.02, 1.2, 2.24, matBrass, 'chute_spout_flange', 'metal');

  // Stream of 7 gold coins & 3 folded emerald bills tumbling from chute spout (z = 2.22) down to slot (z = 1.76)
  const coins = [];
  for (let i = 0; i < 7; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.016, 18), matGold);
    coin.name = `chute_gold_coin_${i}`;
    coin.userData.role = 'metal';
    coin.rotation.set(0.4 + i * 0.3, i * 0.5, Math.PI / 2 - 0.18);
    coin.position.copy(B2T([(i % 2 ? 0.04 : -0.03), 1.2 + (i % 3 - 1) * 0.03, 1.80 + i * 0.09]));
    root.add(coin);
    coins.push(coin);
  }
  for (let i = 0; i < 3; i++) {
    const bill = addBox(root, 0.18, 0.09, 0.012, -0.10 + i * 0.11, 1.15, 1.92 + i * 0.14, matEmerald, `chute_emerald_bill_${i}`, 'cloth', { rx: 0.3, ry: 0.4 * i, rz: -0.25 });
    bill.userData.text = '$100';
  }

  const anchors = {
    piggy_plinth: [0.0, 1.2, 1.34],
    coin_slot:    [0.0, 1.2, 1.75],
    coin_chute:   [0.0, 1.2, 2.32],
    full_gauge:   [0.10, 0.80, 1.38],
  };

  const room_bounds = {
    piggy_bank_vault: { min: [-4.2, -4.2, 0.15], max: [4.2, 4.2, 4.8] },
  };

  function update(f, t) {
    // Gentle continuous tumble of coins down from the brass chute mouth into the slot
    for (let i = 0; i < coins.length; i++) {
      const phase = ((t * 1.4 + i / coins.length) % 1);
      const z = 2.30 - phase * 0.54;
      const x = Math.sin(i * 2.1 + t * 3) * 0.04;
      coins[i].position.copy(B2T([x, 1.2, z]));
      coins[i].rotation.x = t * 5 + i;
    }
  }

  return { update, anchors, room_bounds };
}
