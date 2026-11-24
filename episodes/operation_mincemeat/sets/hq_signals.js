// SET hq_signals.js — T5 HQ & Signals ("...copies seedha German afsaron tak pahunch gayin. Udhar Angrez message bhejne lage... usi code mein... Dushman ko lag raha tha secret lag gaya... jaanboojhkar galat... sach maana!")
// Place: hq_signals | Light: cold_hq (multi-zone: cold_steel_hq -> warm_signals_amber -> radio_tube_green -> warm_turn_reveal -> cold_steel_hq)
// Coordinates: plan metres, Z up, +Y toward back wall, -Y toward camera corridor (strictly forward along +X from x = -0.8 to x = +38.0).
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: ocean channel -2.20 m, bunker subfloor -0.08 m, concrete/timber floors 0.000 m, rug +0.022 m, floor conduits +0.028 m outside standing pads, all maps/papers/plaques >= +0.008 m proud.
//  - light-pops-in-one-frame: practical lamps breathe slowly (freq <= 2.3 rad/s, amp <= 0.024); all mood shifts & red-pin dust wipe ramp smoothly over >= 5-18 frames.
//  - vertical-frame-narrow-hfov: ribbed concrete vaults (z=4.35 m), rooftop radio mast (z=6.8 m), giant cracked padlock portal (z=2.45 m), and towering Mediterranean war-room map (z=3.9 m) fill 9:16; camera corridor y in [-9.6, -1.2] kept clear (padlock halves split cleanly open!).
//  - dispose-null-breaks-video-renders: never overwrite .dispose; headless-safe canvas textures; deterministic seeded PRNG.

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 19430504 — Signals intercept date)
  let seed = 19430504;
  const R0 = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const rr = (a, b) => a + (b - a) * R0();
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Mesh naming + Blender --export-lock role/material tagging
  const counts = {};
  const add = (m, name, role, o = {}) => {
    counts[name] = (counts[name] || 0) + 1;
    m.name = counts[name] > 1 ? `${name}_${String(counts[name]).padStart(2, '0')}` : name;
    m.userData.role = role;
    if (o.mat) m.userData.mat = o.mat;
    if (o.noExport) m.userData.noExport = true;
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.recv ?? true;
    (o.parent || scene).add(m);
    return m;
  };

  // Material helpers (kit3d PBR/relief upgrade when available, clean toon fallback otherwise)
  const metalMat = (kind, col, o = {}) => {
    if (ctx.pbr && ctx.pbr.metal) return ctx.pbr.metal(kind, { color: col, toon: col, ...o });
    return toon(col);
  };
  const relMat = (kind, col, o = {}) => {
    if (ctx.relief) return ctx.relief(kind, col, o);
    return toon(col);
  };
  const basicMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });

  // Plan-space geometry helpers (bottom-center pivoted at [x, y, z])
  const box = (name, role, w, d, h, at, mat, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? toon(mat) : mat);
    m.position.copy(V(at[0], at[1], at[2] + h / 2));
    if (o.rotZ) m.rotation.y = o.rotZ;
    if (o.rotX) m.rotation.x = o.rotX;
    if (o.rotY) m.rotation.z = o.rotY;
    return add(m, name, role, o);
  };
  const cyl = (name, role, r, h, at, mat, o = {}) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 12),
      typeof mat === 'string' ? toon(mat) : mat
    );
    m.position.copy(V(at[0], at[1], at[2] + h / 2));
    if (o.rotX) m.rotation.x = o.rotX;
    if (o.rotZ) m.rotation.y = o.rotZ;
    if (o.rotY) m.rotation.z = o.rotY;
    return add(m, name, role, o);
  };
  const bar = (a, b, r, mat, name, role = 'metal', o = {}) => {
    const pA = V(a[0], a[1], a[2]);
    const pB = V(b[0], b[1], b[2]);
    const dir = pB.clone().sub(pA);
    const len = Math.max(dir.length(), 1e-4);
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, o.seg ?? 8),
      typeof mat === 'string' ? toon(mat) : mat
    );
    m.position.copy(pA).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return add(m, name, role, o);
  };

  // Headless-safe canvas texture builder
  const mkCanvasTex = (w, h, drawFn) => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const glowTex = mkCanvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.28, 'rgba(255,255,255,0.48)');
    gr.addColorStop(0.62, 'rgba(255,255,255,0.10)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const makeGlow = (col, scale, op, at, parent = scene) => {
    if (!glowTex) return null;
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    s.scale.setScalar(scale);
    s.position.copy(V(at[0], at[1], at[2]));
    s.userData.noExport = true;
    s.userData.baseOp = op;
    parent.add(s);
    return s;
  };

  // World Stamp 3: SOS (glowing amber radio wave pulse badge)
  const sosTex = mkCanvasTex(256, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#ffbe55';
    g.lineWidth = 8;
    g.strokeRect(14, 16, w - 28, h - 32);
    g.fillStyle = '#ffe08a';
    g.font = 'bold 64px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SOS', w / 2, h / 2 + 4);
  });

  // World Stamp 1 reuse: Stolen TOP SECRET invasion letter + bold crimson X false target diagram (Zone 4 macro)
  const falseTargetTex = mkCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f2e8cf';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c93832';
    g.lineWidth = 5;
    g.strokeRect(24, 18, w - 48, 44);
    g.fillStyle = '#c93832';
    g.font = 'bold 28px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TOP SECRET', w / 2, 41);
    // Stylized sea + two islands (real vs decoy marked with big crimson X!)
    g.fillStyle = '#6c92a8';
    g.fillRect(24, 78, w - 48, 152);
    g.fillStyle = '#b6a77c';
    g.beginPath();
    g.arc(82, 165, 26, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(178, 138, 30, 0, Math.PI * 2);
    g.fill();
    // Big bold crimson X over the decoy eastern target!
    g.strokeStyle = '#c93832';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(154, 114);
    g.lineTo(202, 162);
    g.moveTo(202, 114);
    g.lineTo(154, 162);
    g.stroke();
  });

  // Towering Mediterranean War-Room Wall Map (Zone 5 — pure stylized geography, zero real names)
  const warMapTex = mkCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#2d4b5e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#476a80';
    g.lineWidth = 2;
    for (let x = 0; x < w; x += 48) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    // Stylized land masses (southern Europe coast, real island left-center, decoy island right!)
    g.fillStyle = '#c9b88e';
    g.fillRect(0, 0, w, 66);
    g.fillRect(140, 48, 86, 52);
    g.fillRect(320, 42, 110, 74);
    g.beginPath();
    g.arc(198, 146, 32, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(374, 152, 38, 0, Math.PI * 2);
    g.fill();
    // False dashed invasion arrows curving toward the decoy island!
    g.strokeStyle = '#c93832';
    g.lineWidth = 6;
    g.setLineDash([14, 10]);
    g.beginPath();
    g.moveTo(96, 224);
    g.quadraticCurveTo(240, 195, 368, 156);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(374, 152, 46, 0, Math.PI * 2);
    g.stroke();
  });

  // Glossy darkroom photocopy strip texture (Zone 1)
  const photoCopyTex = mkCanvasTex(128, 160, (g, w, h) => {
    g.fillStyle = '#22262e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#d4dbe0';
    g.fillRect(10, 12, w - 20, h - 24);
    g.fillStyle = '#3c4650';
    for (let y = 26; y < h - 24; y += 16) g.fillRect(20, y, w - 40, 5);
  });

  // Shared LOOK_BIBLE v2 palette materials
  const bunkerConcrete = relMat('stone', '#434d52', { scale: 2.0, seed: 91 });
  const bunkerDark = relMat('stone', '#2e363c', { scale: 2.0, seed: 92 });
  const bunkerFloor = relMat('stone', '#384148', { scale: 2.0, seed: 93 });
  const steelCold = metalMat('iron', '#354452', { seed: 94, rough: 0.44 });
  const darkIron = metalMat('iron', '#1f2832', { seed: 95, rough: 0.54 });
  const walnutWood = relMat('wood', '#4a3020', { scale: 1.6, seed: 96 });
  const oakTimber = relMat('wood', '#6c4d33', { scale: 1.8, seed: 97 });
  const rugClaret = relMat('cloth', '#5e2434', { scale: 1.2, seed: 98 });
  const brassMat = metalMat('brass', '#e2ae3b', { seed: 99, rough: 0.22 });
  const brassDark = metalMat('brass', '#9b7124', { seed: 100, rough: 0.34 });
  const crimsonMat = toon('#c93832');
  const velvetRed = relMat('cloth', '#8f2226', { scale: 1.0, seed: 101 });
  const tubeGreenMat = basicMat('#4de07a', { fog: false });
  const amberGlowMat = basicMat('#ffbe55', { fog: false });
  const porcelainWhite = toon('#f4efe4');
  const creamPaper = toon('#efe5ce');

  // =========================================================================
  // 1. NIGHT CHANNEL SKY DOME & DEPTH FOG (Bridges Britain -> German HQ)
  // =========================================================================
  scene.fog = new THREE.Fog('#162338', 11.0, 145.0);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader:
      'varying vec3 vDir; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 zen = vec3(0.05, 0.09, 0.19);
        vec3 mid = vec3(0.11, 0.19, 0.34);
        vec3 hor = vec3(0.20, 0.30, 0.48);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.28, h));
        col = mix(col, zen, smoothstep(0.24, 0.78, h));
        float cl = noise(vec2(atan(d.x, max(-d.z, 0.001)) * 3.0, h * 6.0));
        col = mix(col, vec3(0.18, 0.28, 0.44), smoothstep(0.55, 0.75, cl) * 0.45 * smoothstep(0.05, 0.3, h));
        if (d.y < 0.0) col = vec3(0.06, 0.11, 0.21);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 32, 18), skyMat);
  skyDome.name = 'sky_channel_night_dome';
  skyDome.userData.role = 'sky';
  skyDome.userData.noExport = true;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Night channel ocean plane far below the channel crossing (z = -2.20 m -> ZERO floor z-fight!)
  const channelSea = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 120, 24, 18),
    new THREE.MeshPhysicalMaterial({ color: '#11253d', roughness: 0.26, metalness: 0.14, clearcoat: 0.65 })
  );
  channelSea.rotation.x = -Math.PI / 2;
  channelSea.position.copy(V(18, 12, -2.20));
  add(channelSea, 'night_channel_sea', 'water', { cast: false, recv: true });

  // 110 instanced night stars & 64 channel-sea glints enriching the 4.85 s SOS channel flight
  {
    const starCount = 110;
    const starIM = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.18, 0), basicMat('#dceaff', { fog: false }), starCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    for (let i = 0; i < starCount; i++) {
      const az = rr(-Math.PI * 0.7, Math.PI * 0.7);
      const el = rr(0.24, 0.78);
      const r = 175;
      m4.compose(V(18 + Math.sin(az) * Math.cos(el) * r, Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r), q0, sc.setScalar(rr(0.5, 1.35)));
      starIM.setMatrixAt(i, m4);
    }
    starIM.instanceMatrix.needsUpdate = true;
    starIM.computeBoundingSphere();
    starIM.frustumCulled = false;
    add(starIM, 'channel_night_stars', 'fx', { cast: false, recv: false, noExport: true });

    const glintCount = 64;
    const glintIM = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.1, 0.03, 0.16),
      basicMat('#7da8db', { transparent: true, opacity: 0.42 }),
      glintCount
    );
    for (let i = 0; i < glintCount; i++) {
      m4.compose(V(rr(8, 28), rr(-4, 42), -2.08), q0, sc.set(rr(0.6, 2.2), 1, rr(0.8, 1.4)));
      glintIM.setMatrixAt(i, m4);
    }
    glintIM.instanceMatrix.needsUpdate = true;
    glintIM.computeBoundingSphere();
    glintIM.frustumCulled = false;
    add(glintIM, 'channel_sea_glints', 'water', { cast: false, recv: false });
  }

  // Global base directional skylight & cool bunker fill
  const keyBase = new THREE.DirectionalLight('#7ea8d4', 1.05);
  keyBase.position.copy(V(16, -8, 22));
  scene.add(keyBase);
  const hemiBase = new THREE.HemisphereLight('#5e7fa8', '#1a1e2e', 0.52);
  scene.add(hemiBase);

  // =========================================================================
  // 2. ZONE 1 (x = 0.0): COLD GERMAN HQ ENTRY & DARKROOM PHOTO-COPY LINE (PERIOD #2)
  //    Station 0 ('copies'): pos [-0.8, -2.42, 1.06] -> aim [0.0, 0.0, 1.25]
  //    Commander stands at [0.0, 0.0, 0.0] (concrete floor top z = 0.000 m)
  // =========================================================================
  const z1 = new THREE.Group();
  z1.name = 'zone1_german_darkroom_hq';
  scene.add(z1);

  box('z1_subfloor', 'stone', 7.4, 7.6, 0.45, [0.0, 0.2, -0.53], bunkerDark, { parent: z1, cast: false });
  box('z1_concrete_floor', 'stone', 7.2, 7.4, 0.08, [0.0, 0.2, -0.08], bunkerFloor, { parent: z1, cast: false, mat: 'stone' });
  box('z1_back_wall', 'stone', 7.4, 0.35, 4.35, [0.0, 2.95, 0.0], bunkerConcrete, { parent: z1 });
  box('z1_left_wall', 'stone', 0.35, 7.6, 4.35, [-3.65, 0.2, 0.0], bunkerConcrete, { parent: z1 });
  box('z1_ceiling', 'stone', 7.4, 7.6, 0.22, [0.0, 0.2, 4.25], bunkerDark, { parent: z1, cast: false });
  for (const px of [-2.8, -0.8, 1.2, 3.0]) {
    box('z1_concrete_rib', 'stone', 0.32, 0.36, 4.25, [px, 2.72, 0.0], bunkerDark, { parent: z1 });
    box('z1_ceiling_beam', 'stone', 0.32, 6.8, 0.28, [px, 0.2, 3.98], bunkerDark, { parent: z1 });
  }
  // Raised floor steel cable conduits along back wall (outside actor standing pad!)
  bar([-3.2, 1.95, 0.028], [3.2, 1.95, 0.028], 0.028, darkIron, 'z1_floor_conduit', 'metal', { parent: z1 });

  // PERIOD DETAIL #2: Darkroom Photo-Copy Drying Clips & Glossy B&W Copies hanging behind desk!
  bar([-2.2, 1.78, 2.68], [2.2, 1.78, 2.68], 0.010, darkIron, 'darkroom_drying_wire', 'metal', { parent: z1 });
  const photoMat = photoCopyTex ? new THREE.MeshBasicMaterial({ map: photoCopyTex, side: THREE.DoubleSide }) : basicMat('#d4dbe0');
  const hangingCopies = [];
  for (let i = 0; i < 9; i++) {
    const px = -1.85 + i * 0.46;
    const clip = box('darkroom_drying_clip', 'wood', 0.03, 0.03, 0.08, [px, 1.78, 2.62], oakTimber, { parent: z1 });
    const copy = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), photoMat);
    copy.position.copy(V(px, 1.78, 2.42));
    add(copy, 'darkroom_photo_copy', 'cloth', { parent: z1, cast: false });
    hangingCopies.push({ mesh: copy, ph: i * 0.65, clip });
  }
  // Cold steel intelligence table + developing photo trays + PRACTICAL LIGHT #1: Cold Steel Banker's Lamp
  box('z1_steel_bench', 'metal', 2.45, 0.85, 0.06, [0.95, 1.45, 0.78], steelCold, { parent: z1 });
  for (const [lx, ly] of [
    [-0.18, 1.1],
    [2.08, 1.1],
    [-0.18, 1.8],
    [2.08, 1.8],
  ]) {
    box('z1_bench_leg', 'metal', 0.07, 0.07, 0.78, [lx, ly, 0.0], darkIron, { parent: z1 });
  }
  for (const tx of [0.35, 0.92, 1.48]) {
    box('darkroom_photo_tray', 'metal', 0.44, 0.34, 0.06, [tx, 1.42, 0.84], '#cfd7de', { parent: z1 });
    box('darkroom_tray_fluid', 'water', 0.38, 0.28, 0.015, [tx, 1.42, 0.88], '#2b4b63', { parent: z1, cast: false });
  }
  // Cold Steel Banker Lamp (Practical #1)
  cyl('z1_lamp_base', 'metal', 0.11, 0.04, [-0.05, 1.45, 0.84], darkIron, { parent: z1 });
  bar([-0.05, 1.45, 0.88], [-0.05, 1.32, 1.38], 0.016, steelCold, 'z1_lamp_stem', 'metal', { parent: z1 });
  box('z1_lamp_shade', 'metal', 0.34, 0.16, 0.10, [-0.05, 1.28, 1.34], steelCold, { parent: z1 });
  const z1Light = new THREE.PointLight('#9fd0ff', 4.8, 8.5, 1.4);
  z1Light.position.copy(V(0.0, 0.85, 1.65));
  scene.add(z1Light);
  const z1Glow = makeGlow('#9fd0ff', 1.4, 0.46, [-0.05, 1.28, 1.32]);

  // =========================================================================
  // 3. ZONE 2 (x = 7.5): WARM BRITISH SIGNALS ALCOVE, MORSE KEY, TEAPOT & COZY,
  //    ROOFTOP TRANSMITTER MAST & PRACTICAL LIGHT #3 (warm_signals_amber)
  //    Station 1 ('message'): pos [7.25, -1.88, 1.12] -> aim [7.5, 0.0, 1.31]
  //    Planner stands at [7.5, 0.0, 0.0] (timber floor top z = 0.000 m)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.name = 'zone2_british_signals';
  scene.add(z2);

  box('z2_subfloor', 'stone', 6.4, 6.8, 0.45, [7.5, 0.2, -0.53], '#241a14', { parent: z2, cast: false });
  box('z2_timber_floor', 'wood', 6.2, 6.6, 0.08, [7.5, 0.2, -0.08], oakTimber, { parent: z2, cast: false, mat: 'wood_grain' });
  box('z2_whitehall_rug', 'cloth', 3.4, 2.4, 0.022, [7.5, 0.25, 0.0], rugClaret, { parent: z2, cast: false });
  box('z2_back_wall', 'wood', 6.4, 0.30, 4.2, [7.5, 2.75, 0.0], walnutWood, { parent: z2 });
  box('z2_ceiling_beam', 'wood', 6.4, 0.34, 0.34, [7.5, 1.4, 3.85], walnutWood, { parent: z2 });

  // Mahogany British Telegraph Desk (y = +0.58 m — cleanly right in front of Planner / side-framed!)
  box('signals_desk_top', 'wood', 2.25, 0.82, 0.07, [7.55, 0.72, 0.76], walnutWood, { parent: z2, mat: 'wood_grain' });
  box('signals_desk_ped_l', 'wood', 0.44, 0.72, 0.76, [6.68, 0.72, 0.0], walnutWood, { parent: z2 });
  box('signals_desk_ped_r', 'wood', 0.44, 0.72, 0.76, [8.42, 0.72, 0.0], walnutWood, { parent: z2 });

  // Brass Morse Telegraph Key ([7.25, 0.56, 0.83]) with live animated spark glow!
  box('morse_key_plinth', 'wood', 0.24, 0.14, 0.035, [7.25, 0.56, 0.83], oakTimber, { parent: z2 });
  const morseLever = box('morse_key_arm', 'metal', 0.18, 0.035, 0.025, [7.25, 0.56, 0.875], brassMat, { parent: z2 });
  cyl('morse_key_knob', 'metal', 0.032, 0.028, [7.18, 0.56, 0.90], '#1d1e24', { parent: z2 });
  const morseSpark = makeGlow('#ffd26e', 0.68, 0.75, [7.31, 0.56, 0.89]);

  // HUMOR TOUCH #1: Neat Porcelain Teapot & Knitted Claret Tea Cozy inches from the "frantic" Morse key!
  const teaGroup = new THREE.Group();
  teaGroup.name = 'signals_teapot_and_cozy';
  teaGroup.position.copy(V(8.02, 0.58, 0.83));
  scene.add(teaGroup);
  cyl('tea_tray', 'metal', 0.20, 0.015, [0, 0, 0], brassDark, { parent: teaGroup });
  const cozy = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), rugClaret);
  cozy.scale.set(1, 0.95, 1);
  cozy.position.copy(V(-0.04, 0, 0.105));
  add(cozy, 'teapot_knitted_cozy', 'cloth', { parent: teaGroup });
  const cozyPom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), toon('#e8b83a'));
  cozyPom.position.copy(V(-0.04, 0, 0.215));
  add(cozyPom, 'teapot_cozy_pompom', 'cloth', { parent: teaGroup });
  cyl('teapot_spout', 'cloth', 0.020, 0.10, [-0.15, 0, 0.08], porcelainWhite, { parent: teaGroup, rotY: 0.7 });
  cyl('porcelain_teacup', 'cloth', 0.044, 0.055, [0.11, -0.04, 0.016], porcelainWhite, { parent: teaGroup, r2: 0.052 });

  // PRACTICAL LIGHT #3: British Brass Cage Desk Lamp + Rooftop Radio Transmission Mast Beacon!
  cyl('z2_lamp_base', 'metal', 0.11, 0.04, [6.75, 0.88, 0.83], brassDark, { parent: z2 });
  bar([6.75, 0.88, 0.87], [6.95, 0.78, 1.42], 0.018, brassMat, 'z2_lamp_arm', 'metal', { parent: z2 });
  cyl('z2_lamp_shade', 'metal', 0.15, 0.14, [6.98, 0.76, 1.32], brassMat, { parent: z2, r2: 0.05 });
  const z2Light = new THREE.PointLight('#ffb742', 5.4, 8.8, 1.4);
  z2Light.position.copy(V(7.45, 0.45, 1.68));
  scene.add(z2Light);
  const z2Glow = makeGlow('#ffbe55', 1.65, 0.56, [6.98, 0.76, 1.32]);

  // Towering Rooftop Signals Antenna Mast rising above Zone 2 right roof (z = 2.2..6.8 m!)
  const mast = new THREE.Group();
  mast.name = 'british_rooftop_radio_mast';
  mast.position.copy(V(9.6, 1.8, 0.0));
  scene.add(mast);
  cyl('radio_mast_tower', 'metal', 0.12, 6.4, [0, 0, 0.2], darkIron, { parent: mast, r2: 0.04 });
  for (const cz of [4.2, 5.2, 6.0]) {
    bar([-0.95, 0, cz], [0.95, 0, cz], 0.024, brassDark, 'radio_mast_arm', 'metal', { parent: mast });
  }
  const mastBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), amberGlowMat);
  mastBeacon.position.copy(V(0, 0, 6.65));
  add(mastBeacon, 'radio_mast_beacon', 'lamp', { parent: mast, cast: false });
  const mastGlow = makeGlow('#ffbe55', 2.4, 0.68, [9.6, 1.8, 6.65]);

  // =========================================================================
  // 4. ZONE 3 (x in [11.0, 23.8]): CHANNEL CROSSING, AMBER 'SOS' RADIO WAVE,
  //    GIANT CRACKED IRON PADLOCK PORTAL (Piece 11) & GREEN RADIO INTERCEPT CONSOLE
  //    Wave spline: [7.5, 0.2, 1.5] -> [13.8, -0.5, 3.0] -> [20.8, 0.0, 2.0] -> [26.5, 0.0, 1.25]
  // =========================================================================
  const wavePosAt = u => {
    const k = clamp(u, 0, 1);
    const ik = 1 - k;
    // Smooth cubic Bezier matching film.json subject_path
    const p0 = [7.5, 0.2, 1.5],
      p1 = [13.8, -0.5, 3.2],
      p2 = [20.8, 0.0, 2.2],
      p3 = [26.5, 0.0, 1.35];
    const x = ik * ik * ik * p0[0] + 3 * ik * ik * k * p1[0] + 3 * ik * k * k * p2[0] + k * k * k * p3[0];
    const y = ik * ik * ik * p0[1] + 3 * ik * ik * k * p1[1] + 3 * ik * k * k * p2[1] + k * k * k * p3[1];
    const z = ik * ik * ik * p0[2] + 3 * ik * ik * k * p1[2] + 3 * ik * k * k * p2[2] + k * k * k * p3[2];
    return [x, y, z];
  };

  // 42 instanced pulsing amber SOS radio-wave rings arching across the dark channel!
  const waveCount = 42;
  const waveIM = new THREE.InstancedMesh(
    new THREE.TorusGeometry(0.32, 0.032, 8, 18),
    basicMat('#ffbe55', { transparent: true, opacity: 0.82, fog: false }),
    waveCount
  );
  waveIM.frustumCulled = false;
  add(waveIM, 'sos_amber_wave_rings', 'fx', { cast: false, recv: false, noExport: true });

  // World Stamp 3: Glowing 'SOS' badge riding the wave crest!
  const sosBadgeMat = sosTex
    ? new THREE.MeshBasicMaterial({ map: sosTex, transparent: true, side: THREE.DoubleSide, fog: false })
    : basicMat('#ffbe55', { fog: false });
  const sosBadge = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.72), sosBadgeMat);
  sosBadge.position.copy(V(13.8, -0.5, 3.1));
  add(sosBadge, 'world_stamp_sos_pulse', 'fx', { cast: false, recv: false, noExport: true });
  const sosLight = new THREE.PointLight('#ffbe55', 5.2, 10.5, 1.4);
  sosLight.position.copy(V(13.8, -0.5, 3.1));
  scene.add(sosLight);

  // GIANT CRACKED IRON PADLOCK PORTAL (Piece 11 at [19.8, -2.2, 2.35] — splits cleanly apart for camera pass-through!)
  const padlockPortal = new THREE.Group();
  padlockPortal.name = 'cracked_padlock_portal';
  padlockPortal.position.copy(V(19.8, -2.2, 2.35));
  scene.add(padlockPortal);
  const lockHalfL = new THREE.Group();
  const lockHalfR = new THREE.Group();
  padlockPortal.add(lockHalfL);
  padlockPortal.add(lockHalfR);

  // Left & Right cracked forged-iron body halves + fractured U-shackle + glowing green keyhole interior
  box('padlock_body_left', 'metal', 0.92, 0.42, 1.48, [-0.48, 0, -0.74], darkIron, { parent: lockHalfL, mat: 'metal' });
  box('padlock_body_right', 'metal', 0.92, 0.42, 1.48, [0.48, 0, -0.74], darkIron, { parent: lockHalfR, mat: 'metal' });
  box('padlock_rim_left', 'metal', 0.16, 0.48, 1.54, [-0.88, 0, -0.77], brassDark, { parent: lockHalfL });
  box('padlock_rim_right', 'metal', 0.16, 0.48, 1.54, [0.88, 0, -0.77], brassDark, { parent: lockHalfR });
  const shackleL = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 10, 18, Math.PI * 0.46), steelCold);
  shackleL.rotation.z = Math.PI * 0.54;
  shackleL.position.copy(V(-0.04, 0, 0.72));
  add(shackleL, 'padlock_shackle_left', 'metal', { parent: lockHalfL });
  const shackleR = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 10, 18, Math.PI * 0.46), steelCold);
  shackleR.position.copy(V(0.04, 0, 0.72));
  add(shackleR, 'padlock_shackle_right', 'metal', { parent: lockHalfR });
  // Glowing green fracture edge inside the split seam!
  box('padlock_crack_glow_l', 'lamp', 0.05, 0.44, 1.42, [-0.02, 0, -0.71], tubeGreenMat, { parent: lockHalfL, cast: false });
  box('padlock_crack_glow_r', 'lamp', 0.05, 0.44, 1.42, [0.02, 0, -0.71], tubeGreenMat, { parent: lockHalfR, cast: false });
  const padlockLight = new THREE.PointLight('#4de07a', 4.8, 9.5, 1.4);
  padlockLight.position.copy(V(19.8, -2.2, 2.35));
  scene.add(padlockLight);
  const padlockGlow = makeGlow('#4de07a', 2.8, 0.52, [19.8, -2.2, 2.35]);

  // 28 instanced flying fractured iron padlock shards exploding outward as padlock splits!
  const shardCount = 28;
  const shardIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.095, 0), darkIron, shardCount);
  const shardData = [];
  for (let i = 0; i < shardCount; i++) {
    const ang = (i / shardCount) * Math.PI * 2 + rr(-0.15, 0.15);
    shardData.push({
      dx: Math.cos(ang) * rr(0.8, 2.4),
      dy: rr(-0.6, 0.6),
      dz: Math.sin(ang) * rr(0.8, 2.2),
      spin: rr(-3, 3),
      sz: rr(0.55, 1.45),
    });
  }
  shardIM.frustumCulled = false;
  add(shardIM, 'padlock_fracture_shards', 'metal', { parent: padlockPortal });

  // PERIOD DETAIL #1 + PRACTICAL LIGHT #2: German Vacuum-Tube Radio Intercept Console ([22.6, 1.45, 0.0])
  const radioBunker = new THREE.Group();
  radioBunker.name = 'german_radio_intercept_console';
  radioBunker.position.copy(V(22.6, 1.45, 0.0));
  scene.add(radioBunker);
  box('radio_console_cabinet', 'metal', 2.2, 0.92, 1.28, [0, 0, 0.0], darkIron, { parent: radioBunker });
  box('radio_console_rack', 'metal', 2.05, 0.55, 0.78, [0, 0.15, 1.28], steelCold, { parent: radioBunker });
  // 12 Glowing Green Glass Vacuum-Tube Valves + Brass Frequency Dials + Oscillating Meter Needles!
  const meterNeedles = [];
  for (let i = 0; i < 12; i++) {
    const vx = -0.82 + i * 0.15;
    cyl('vacuum_tube_valve', 'lamp', 0.028, 0.14, [vx, -0.06, 1.32], tubeGreenMat, { parent: radioBunker, cast: false });
  }
  for (let i = 0; i < 4; i++) {
    const dx = -0.68 + i * 0.45;
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), basicMat('#d9ffe3'));
    dial.position.copy(V(dx, -0.14, 1.68));
    add(dial, 'radio_frequency_dial', 'glass', { parent: radioBunker, cast: false });
    const ndl = box('radio_meter_needle', 'metal', 0.012, 0.010, 0.085, [dx, -0.15, 1.66], crimsonMat, {
      parent: radioBunker,
      cast: false,
    });
    meterNeedles.push(ndl);
  }
  const radioGreenLight = new THREE.PointLight('#4de07a', 4.6, 7.8, 1.5);
  radioGreenLight.position.copy(V(22.6, 0.85, 1.65));
  scene.add(radioGreenLight);
  const radioGreenGlow = makeGlow('#4de07a', 1.8, 0.48, [22.6, 1.25, 1.55]);

  // =========================================================================
  // 5. ZONE 4 (x in [24.2, 33.2]): GERMAN COMMAND HALL (x=26.5), TROPHY PILLOW,
  //    MACRO FALSE-TARGET TABLE (x=30.0) & PLANNER REVEAL ALCOVE (x=31.0)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.name = 'zone4_german_command_and_reveal';
  scene.add(z4);

  box('z4_subfloor', 'stone', 18.8, 8.0, 0.45, [32.0, 0.4, -0.53], bunkerDark, { parent: z4, cast: false });
  box('z4_concrete_floor', 'stone', 18.6, 7.8, 0.08, [32.0, 0.4, -0.08], bunkerFloor, { parent: z4, cast: false, mat: 'stone' });
  box('z4_back_wall', 'stone', 18.8, 0.35, 4.4, [32.0, 3.05, 0.0], bunkerConcrete, { parent: z4 });
  box('z4_ceiling', 'stone', 18.8, 8.0, 0.22, [32.0, 0.4, 4.32], bunkerDark, { parent: z4, cast: false });
  // Ribbed concrete fortress columns & ceiling ribs spanning Zone 4 -> Zone 5 (x = 23..41)
  for (let x = 23.6; x <= 40.8; x += 2.85) {
    box('hq_concrete_pilaster', 'stone', 0.38, 0.42, 4.32, [x, 2.78, 0.0], bunkerDark, { parent: z4 });
    box('hq_ceiling_rib', 'stone', 0.36, 7.2, 0.30, [x, 0.4, 4.02], bunkerDark, { parent: z4 });
  }
  // Raised steel conduit runs & floor grate channels along back perimeter (strictly outside standing spots!)
  bar([23.2, 2.25, 0.028], [41.0, 2.25, 0.028], 0.032, darkIron, 'hq_floor_conduit', 'metal', { parent: z4 });

  // HUMOR TOUCH #2: Commander's Oversized Trophy Spotlight & Crimson Velvet Pillow Waiting for the Stolen Letter ([25.55, 0.85, 0])
  const trophy = new THREE.Group();
  trophy.name = 'commander_trophy_pedestal';
  trophy.position.copy(V(25.55, 0.85, 0.0));
  scene.add(trophy);
  cyl('trophy_pedestal_col', 'stone', 0.24, 0.82, [0, 0, 0.0], bunkerDark, { parent: trophy });
  box('trophy_pedestal_top', 'metal', 0.62, 0.56, 0.06, [0, 0, 0.82], brassMat, { parent: trophy });
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.38), velvetRed);
  pillow.position.copy(V(0, 0, 0.92));
  add(pillow, 'trophy_velvet_pillow', 'cloth', { parent: trophy });
  for (const [tx, ty] of [
    [-0.22, -0.18],
    [0.22, -0.18],
    [-0.22, 0.18],
    [0.22, 0.18],
  ]) {
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), brassMat);
    tassel.position.copy(V(tx, ty, 0.90));
    add(tassel, 'pillow_gold_tassel', 'metal', { parent: trophy });
  }
  const trophySpot = new THREE.PointLight('#ffd270', 4.6, 6.8, 1.4);
  trophySpot.position.copy(V(26.3, 0.2, 2.45));
  scene.add(trophySpot);
  const trophyGlow = makeGlow('#ffcf68', 1.85, 0.45, [26.5, 0.15, 1.45]);

  // 36 instanced orbiting golden trophy sparkles radiating around Commander's stolen letter ('secret_glow')
  const sparkCount = 36;
  const sparkIM = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(0.036, 0),
    basicMat('#ffe182', { transparent: true, opacity: 0.85, fog: false }),
    sparkCount
  );
  const sparkData = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkData.push({ ang: (i / sparkCount) * Math.PI * 2, rad: rr(0.42, 1.15), z: rr(0.85, 2.05), sp: rr(0.8, 1.9) });
  }
  sparkIM.frustumCulled = false;
  add(sparkIM, 'stolen_secret_sparkles', 'fx', { cast: false, recv: false, noExport: true });

  // Station 4 ('hamle', 54 mm Macro 'O'): Steel Tactical Drafting Table at [30.0, 0.15, 0.86] with False Target Letter!
  box('macro_table_top', 'metal', 1.55, 0.95, 0.07, [30.0, 0.22, 0.80], steelCold, { parent: z4 });
  for (const [lx, ly] of [
    [29.32, -0.18],
    [30.68, -0.18],
    [29.32, 0.62],
    [30.68, 0.62],
  ]) {
    box('macro_table_leg', 'metal', 0.08, 0.08, 0.80, [lx, ly, 0.0], darkIron, { parent: z4 });
  }
  const ftMat = falseTargetTex ? new THREE.MeshBasicMaterial({ map: falseTargetTex }) : basicMat('#f2e8cf');
  const falsePaper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.48), ftMat);
  falsePaper.position.copy(V(30.0, 0.16, 0.885));
  falsePaper.rotation.x = 0.26; // Slightly tilted toward 54 mm lens at [29.5, -1.52, 1.26] for crisp read!
  falsePaper.rotation.y = -0.14;
  add(falsePaper, 'macro_false_target_letter', 'cloth', { parent: z4 });
  box('macro_paper_clip_dossier', 'cloth', 0.36, 0.26, 0.025, [30.42, 0.35, 0.87], '#9c8662', {
    parent: z4,
    rotZ: 0.22,
  });

  // Station 5 ('jaanboojhkar', Planner Reveal at [31.0, 0.1, 0.0]): Warm Reveal Chalkboard with Giant Crimson 'X'!
  box('planner_reveal_board', 'wood', 2.25, 0.12, 1.48, [31.35, 2.35, 1.05], walnutWood, { parent: z4 });
  box('planner_reveal_slate', 'stone', 2.05, 0.06, 1.28, [31.35, 2.28, 1.15], '#233630', { parent: z4, cast: false });
  bar([30.85, 2.24, 1.45], [31.85, 2.24, 2.15], 0.042, crimsonMat, 'reveal_crimson_x_a', 'cloth', { parent: z4, cast: false });
  bar([31.85, 2.24, 1.45], [30.85, 2.24, 2.15], 0.042, crimsonMat, 'reveal_crimson_x_b', 'cloth', { parent: z4, cast: false });
  const warmTurnLight = new THREE.PointLight('#ffbe5e', 4.8, 7.2, 1.5);
  warmTurnLight.position.copy(V(31.1, -0.35, 2.15));
  scene.add(warmTurnLight);

  // =========================================================================
  // 6. ZONE 5 (x = 38.0): PERIOD DETAIL #3 — TOWERING WOODEN MEDITERRANEAN
  //    WAR-ROOM WALL MAP, CARVED FLEET MARKERS & GIANT CRIMSON PIN SLAM!
  //    Station 6 ('sach'/'maana'): pos [37.65, -2.45, 1.04] -> aim [38.0, 0.0, 1.24]
  // =========================================================================
  const mapRoom = new THREE.Group();
  mapRoom.name = 'zone5_war_room_map';
  scene.add(mapRoom);

  // Towering Wooden-Framed Mediterranean Wall Map ([38.0, 2.55, 0.85..3.85])
  box('warmap_oak_frame', 'wood', 4.85, 0.18, 2.75, [38.0, 2.68, 0.85], walnutWood, { parent: mapRoom });
  const wmMat = warMapTex ? new THREE.MeshBasicMaterial({ map: warMapTex }) : basicMat('#2d4b5e');
  const wmPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 2.45), wmMat);
  wmPlane.position.copy(V(38.0, 2.56, 2.22)); // 3 cm proud of frame back — ZERO z-fight!
  add(wmPlane, 'towering_med_war_map', 'cloth', { parent: mapRoom, cast: false });

  // Horizontal War-Room Map Plotting Table ([38.0, 1.38, 0.0..0.82]) + 36 carved wooden fleet & army markers!
  box('warmap_table_base', 'wood', 3.4, 1.25, 0.78, [38.0, 1.42, 0.0], walnutWood, { parent: mapRoom });
  box('warmap_table_felt', 'cloth', 3.15, 1.05, 0.02, [38.0, 1.42, 0.78], '#2d4b5e', { parent: mapRoom, cast: false });
  {
    const pieceCount = 36;
    const pieceIM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.055, 0.14, 6), toon('#ffffff'), pieceCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    const pCols = [new THREE.Color('#c93832'), new THREE.Color('#e2ae3b'), new THREE.Color('#3b536b')];
    for (let i = 0; i < pieceCount; i++) {
      const mx = 36.65 + (i % 9) * 0.34 + rr(-0.08, 0.08);
      const my = 1.05 + Math.floor(i / 9) * 0.24 + rr(-0.05, 0.05);
      m4.compose(V(mx, my, 0.87), q0, sc.setScalar(rr(0.8, 1.25)));
      pieceIM.setMatrixAt(i, m4);
      pieceIM.setColorAt(i, pCols[i % 3]);
    }
    pieceIM.instanceMatrix.needsUpdate = true;
    if (pieceIM.instanceColor) pieceIM.instanceColor.needsUpdate = true;
    pieceIM.computeBoundingSphere();
    pieceIM.frustumCulled = false;
    add(pieceIM, 'carved_war_map_markers', 'wood', { parent: mapRoom });
  }

  // Oversized Glossy Crimson Map Pin slamming onto the decoy island on 'maana' (frames 1668..1686)!
  const redPin = new THREE.Group();
  redPin.name = 'giant_crimson_map_pin';
  redPin.position.copy(V(39.05, 2.25, 2.22));
  scene.add(redPin);
  cyl('red_pin_spike', 'metal', 0.022, 0.32, [0, 0, -0.16], steelCold, { parent: redPin, rotX: Math.PI / 2 });
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), crimsonMat);
  pinHead.position.copy(V(0, -0.22, 0));
  add(pinHead, 'red_pin_head', 'cloth', { parent: redPin });

  // Smooth crimson pin-slam dust ring on 'maana' (4-frame fade-in — zero pop!)
  const pinDustMat = basicMat('#d9413b', { transparent: true, opacity: 0, depthWrite: false });
  const pinDust = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.42, 24), pinDustMat);
  pinDust.position.copy(V(39.05, 2.48, 2.22));
  pinDust.visible = false;
  add(pinDust, 'red_pin_slam_dust', 'fx', { cast: false, recv: false, noExport: true });

  const z5Light = new THREE.PointLight('#8ebde8', 5.2, 9.5, 1.4);
  z5Light.position.copy(V(38.0, 0.65, 2.95));
  scene.add(z5Light);

  // =========================================================================
  // 7. HIGH-DENSITY PERIMETER DETAILS & FLOATING BUNKER/CHANNEL MOTES (G1/G2)
  // =========================================================================
  // 260 instanced concrete wall rivets / reinforcement bolt plates across all HQ concrete bays
  {
    const boltCount = 260;
    const boltIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), darkIron, boltCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    let idx = 0;
    const xRanges = [
      [-3.2, 3.2],
      [23.2, 40.6],
    ];
    for (const [xa, xb] of xRanges) {
      for (let x = xa; x <= xb && idx < boltCount; x += 0.95) {
        for (const z of [0.45, 1.35, 2.25, 3.15, 3.85]) {
          if (idx >= boltCount) break;
          m4.compose(V(x, 2.84, z), q0, sc);
          boltIM.setMatrixAt(idx++, m4);
        }
      }
    }
    boltIM.count = idx;
    boltIM.instanceMatrix.needsUpdate = true;
    boltIM.computeBoundingSphere();
    boltIM.frustumCulled = false;
    add(boltIM, 'bunker_wall_bolt_plates', 'metal', { cast: false });
  }

  // 140 instanced drifting atmospheric motes spanning all 5 zones (blue dust / warm sparks / green glow)
  const moteCount = 140;
  const moteIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.022, 5, 4),
    basicMat('#cfe0f5', { transparent: true, opacity: 0.34, depthWrite: false }),
    moteCount
  );
  const moteData = [];
  for (let i = 0; i < moteCount; i++) {
    moteData.push({
      x: rr(-3.0, 41.0),
      y: rr(-2.2, 2.4),
      z: rr(0.35, 3.85),
      sp: rr(0.24, 0.65),
      ph: rr(0, Math.PI * 2),
      sz: rr(0.6, 1.6),
    });
  }
  moteIM.frustumCulled = false;
  add(moteIM, 'hq_signals_air_motes', 'fx', { cast: false, recv: false, noExport: true });

  // Pre-allocated animation scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();

  // Exact T5 frame cues from voice/words.json (30 fps)
  // 'copies'=1062, 'message'=1170, 'code'=1307, 'dushman'=1395, 'secret'=1486, 'hamle'=1554, 'jaanboojhkar'=1585, 'sach'=1667, 'maana'=1674
  const F_SOS_START = 1230;
  const F_SOS_END = 1395;
  const F_LOCK_CRACK = 1322;
  const F_MAANA = 1672;

  return {
    anchors: {
      german_hq: [0.0, 1.45, 1.4],
      signals_room: [7.5, 0.58, 1.1],
      morse_key: [7.25, 0.56, 0.88],
      teapot: [8.02, 0.58, 0.92],
      sos_pulse: f => wavePosAt((f - F_SOS_START) / (F_SOS_END - F_SOS_START)),
      cracked_padlock: [19.8, -2.2, 2.35],
      radio_bunker: [22.6, 1.45, 1.4],
      trophy_pillow: [25.55, 0.85, 0.96],
      wrong_target: [30.0, 0.16, 0.90],
      wall_map: [38.0, 2.55, 2.22],
      red_pin: [39.05, 2.25, 2.22],
    },
    update: (f, t) => {
      // 1. Slow, smooth practical lamp breathing (freq <= 2.3 rad/s, amp <= 0.024 -> ZERO flicker!)
      const b1 = 0.98 + 0.022 * Math.sin(t * 1.85);
      const b2 = 0.98 + 0.024 * Math.sin(t * 2.15 + 0.9);
      z1Light.intensity = 4.8 * b1;
      z2Light.intensity = 5.4 * b2;
      radioGreenLight.intensity = 4.6 * b1;
      trophySpot.intensity = 4.6 * b2;
      warmTurnLight.intensity = 4.8 * b1;
      z5Light.intensity = 5.2 * b2;
      if (z1Glow) z1Glow.material.opacity = z1Glow.userData.baseOp * b1;
      if (z2Glow) z2Glow.material.opacity = z2Glow.userData.baseOp * b2;
      if (radioGreenGlow) radioGreenGlow.material.opacity = radioGreenGlow.userData.baseOp * b1;
      if (trophyGlow) trophyGlow.material.opacity = trophyGlow.userData.baseOp * b2;
      if (mastGlow) mastGlow.material.opacity = 0.48 + 0.28 * Math.sin(t * 2.2);

      // Gentle sway on Zone 1 darkroom photo-copy prints
      for (const hc of hangingCopies) {
        hc.mesh.rotation.x = Math.sin(t * 1.5 + hc.ph) * 0.06;
      }

      // 2. British Morse key rhythmic tapping & warm amber spark pulses
      const tap = Math.max(0, Math.sin(t * 8.5));
      morseLever.rotation.z = -tap * 0.14;
      if (morseSpark) {
        morseSpark.material.opacity = 0.25 + 0.65 * tap;
        morseSpark.scale.setScalar(0.45 + 0.42 * tap);
      }

      // 3. Glowing amber SOS radio wave arching across the dark channel!
      const uWave = clamp((f - F_SOS_START) / (F_SOS_END - F_SOS_START), 0, 1);
      const head = wavePosAt(uWave);
      sosBadge.position.copy(V(head[0], head[1], head[2] + 0.55));
      sosLight.position.copy(V(head[0], head[1], head[2]));
      for (let i = 0; i < waveCount; i++) {
        const frac = i / (waveCount - 1);
        const p = wavePosAt(frac);
        const pulse = 0.65 + 0.55 * Math.sin(t * 5.2 - frac * 14.0);
        const waveVis = frac <= uWave + 0.08 ? 1.0 : 0.18;
        _p.set(p[0], p[2] + Math.sin(frac * 18.0 - t * 6.0) * 0.12, -p[1]);
        _e.set(0, Math.PI / 2, 0);
        _q.setFromEuler(_e);
        _sc.setScalar(pulse * waveVis);
        _m4.compose(_p, _q, _sc);
        waveIM.setMatrixAt(i, _m4);
      }
      waveIM.instanceMatrix.needsUpdate = true;

      // 4. Giant Cracked Iron Padlock Portal splitting cleanly open on 'code' (frames 1322..1368)!
      const crack = smoothstep(F_LOCK_CRACK, F_LOCK_CRACK + 42, f);
      lockHalfL.position.copy(V(-crack * 1.55, 0, -crack * 0.18));
      lockHalfL.rotation.z = crack * 0.34;
      lockHalfR.position.copy(V(crack * 1.55, 0, -crack * 0.18));
      lockHalfR.rotation.z = -crack * 0.34;
      padlockLight.intensity = (3.4 + 3.2 * crack) * b1;
      if (padlockGlow) padlockGlow.material.opacity = (0.35 + 0.42 * crack) * b1;

      for (let i = 0; i < shardCount; i++) {
        const d = shardData[i];
        _p.set(d.dx * crack, d.dz * crack, -d.dy * crack);
        _e.set(d.spin * crack, d.spin * crack * 0.7, 0);
        _q.setFromEuler(_e);
        _sc.setScalar(d.sz * (0.15 + 0.85 * crack));
        _m4.compose(_p, _q, _sc);
        shardIM.setMatrixAt(i, _m4);
      }
      shardIM.instanceMatrix.needsUpdate = true;

      // Oscillating green radio intercept meter needles
      for (let i = 0; i < meterNeedles.length; i++) {
        meterNeedles[i].rotation.z = Math.sin(t * (2.2 + i * 0.55) + i) * 0.65;
      }

      // 5. Orbiting golden trophy sparkles around Commander's stolen secret letter (Zone 4)
      for (let i = 0; i < sparkCount; i++) {
        const d = sparkData[i];
        const a = d.ang + t * d.sp;
        const sx = 26.5 + Math.cos(a) * d.rad;
        const sy = 0.05 + Math.sin(a) * d.rad * 0.55;
        const sz = d.z + Math.sin(t * 2.0 + i) * 0.14;
        const s = 0.65 + 0.45 * Math.sin(t * 3.0 + i);
        _p.set(sx, sz, -sy);
        _e.set(t, t * 1.2, 0);
        _q.setFromEuler(_e);
        _sc.setScalar(s);
        _m4.compose(_p, _q, _sc);
        sparkIM.setMatrixAt(i, _m4);
      }
      sparkIM.instanceMatrix.needsUpdate = true;

      // 6. Giant Crimson Map Pin slamming onto decoy island + smooth dust wipe on 'maana' (frames 1672..1686)
      const pinU = smoothstep(F_MAANA - 6, F_MAANA + 4, f);
      redPin.position.copy(V(39.05, 1.65 + 0.82 * pinU, 2.22));
      const dfPin = f - F_MAANA;
      if (dfPin >= 0 && dfPin <= 18) {
        pinDust.visible = true;
        const fi = clamp((dfPin + 1) / 4, 0, 1);
        const fo = clamp(1 - Math.max(0, dfPin - 5) / 13, 0, 1);
        pinDustMat.opacity = 0.72 * fi * fo;
        pinDust.scale.setScalar(0.8 + dfPin * 0.24);
      } else {
        pinDust.visible = false;
      }

      // 7. Continuous drifting bunker & channel air motes
      for (let i = 0; i < moteCount; i++) {
        const d = moteData[i];
        const mx = d.x + Math.sin(t * d.sp + d.ph) * 0.32;
        const my = d.y + Math.cos(t * d.sp * 0.75 + d.ph) * 0.22;
        const mz = d.z + Math.sin(t * d.sp * 0.8 + d.ph) * 0.16;
        _p.set(mx, mz, -my);
        _q.identity();
        _sc.setScalar(d.sz);
        _m4.compose(_p, _q, _sc);
        moteIM.setMatrixAt(i, _m4);
      }
      moteIM.instanceMatrix.needsUpdate = true;
    },
  };
}
