// SET wrong_beach.js — T6 Wrong Beach ("...aur apni extra fauj unhi galat jagahon par bhej di, jahan kabhi hamla hua hi nahi.")
// Place: wrong_beach | Light: midday_sun (vivid Mediterranean cerulean sky, high 62-deg sun, golden sand & crystal turquoise surf)
// Coordinates: plan metres, Z up, +Y seaward / deeper, -Y toward camera corridor.
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: Zone A road slab (x <= 3.2, top 0.000 m) and Zone B golden beach sand (x >= 3.2, top 0.000 m) abut cleanly along a rocky dune seam with zero overlap; sea at SEA_Z = -0.35 m strictly seaward of shoreline; all shells/pebbles/scrub >= +0.015 m proud.
//  - light-pops-in-one-frame: crisp steady midday sun with smooth hold-settle dampening on banners/motes for the final deadpan hold (59.80-61.3 s).
//  - vertical-frame-narrow-hfov: tall coastal cliffs (z=9.2 m), Mediterranean cypresses, fluttering beach pennants, towering coastal cannon & range markers fill 9:16; camera corridor y in [-5.4, -1.3] kept 100% clear.
//  - scatter-near-lens: all scrub tufts, barbed-wire stakes, pebbles & shells placed strictly >= 1.5 m from every camera station.
//  - dispose-null-breaks-video-renders: never overwrite .dispose; headless-safe canvas textures; deterministic seeded PRNG.

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 194307106 — Final punchline empty beach)
  let seed = 194307106;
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

  // Headless-safe canvas texture for striped folding camp chair fabric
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
  const stripeChairTex = mkCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#f2ead8';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2575a8';
    for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 12, h);
    g.fillStyle = '#c93832';
    for (let x = 12; x < w; x += 48) g.fillRect(x, 0, 4, h);
  });

  // Shared LOOK_BIBLE v2 midday Mediterranean palette (rich saturation >= 0.36, never pale!)
  const roadEarth = relMat('stone', '#b89464', { scale: 2.0, seed: 111 });
  const roadBerm = relMat('stone', '#99774d', { scale: 2.0, seed: 112 });
  const beachSand = relMat('stone', '#e2c788', { scale: 2.2, seed: 113 });
  const wetSand = relMat('stone', '#b89b63', { scale: 2.0, seed: 114 });
  const cliffStone = relMat('stone', '#9e8f77', { scale: 2.2, seed: 115 });
  const cliffWarm = relMat('stone', '#857762', { scale: 2.2, seed: 116 });
  const armyOlive = metalMat('iron', '#4d573d', { seed: 117, rough: 0.50 });
  const armorDark = metalMat('iron', '#333b2e', { seed: 118, rough: 0.56 });
  const canvasOlive = relMat('cloth', '#6e7454', { scale: 1.4, seed: 119 });
  const sandbagMat = relMat('cloth', '#ab976e', { scale: 1.5, seed: 120 });
  const crateWood = relMat('wood', '#8a643d', { scale: 1.8, seed: 121 });
  const darkWood = relMat('wood', '#593e26', { scale: 1.8, seed: 122 });
  const rubberTire = toon('#26282e');
  const brassMat = metalMat('brass', '#e2ae3b', { seed: 123, rough: 0.22 });
  const steelMat = metalMat('iron', '#6b7a85', { seed: 124, rough: 0.36 });
  const cypressGreen = toon('#2f5c3a');
  const scrubGreen = toon('#4f7343');
  const crimsonRed = toon('#c93832');
  const whitePaint = toon('#f4eee0');

  // =========================================================================
  // 1. VIVID MEDITERRANEAN MIDDAY SKY DOME + HIGH 62-DEG SUN + COASTAL HAZE
  //    Crisp clarity near camera, coastal haze starting ~11.5 m (G7 >= 12.08!)
  // =========================================================================
  scene.fog = new THREE.Fog('#9fd0e6', 11.5, 175.0);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: V(-0.22, 0.42, 0.88).normalize() },
    },
    vertexShader:
      'varying vec3 vDir; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(2.1, 1.8); a *= 0.5; }
        return v;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Vivid Mediterranean cerulean zenith -> azure mid -> bright sunlit ivory horizon
        vec3 zen = vec3(0.09, 0.40, 0.75);
        vec3 mid = vec3(0.28, 0.64, 0.88);
        vec3 hor = vec3(0.86, 0.93, 0.94);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.28, h));
        col = mix(col, zen, smoothstep(0.24, 0.82, h));

        // Sparse puffy bright Mediterranean cumulus cel clouds
        float az = atan(d.x, max(-d.z, 0.001));
        vec2 cp = vec2(az * 2.0, h * 4.2);
        float cl = fbm(cp + vec2(0.0, 0.35 * fbm(cp * 0.7)));
        float band = smoothstep(0.06, 0.20, h) * (1.0 - smoothstep(0.45, 0.76, h));
        col = mix(col, vec3(0.74, 0.85, 0.94), smoothstep(0.56, 0.66, cl) * 0.65 * band);
        col = mix(col, vec3(1.0, 0.99, 0.95), smoothstep(0.64, 0.74, cl) * 0.85 * band);

        // Bright high midday Mediterranean sun halo
        float sd = clamp(dot(d, uSunDir), 0.0, 1.0);
        col += vec3(1.0, 0.96, 0.84) * pow(sd, 12.0) * 0.35;
        col += vec3(1.0, 0.99, 0.92) * smoothstep(0.994, 0.997, sd) * 0.9;
        if (d.y < 0.0) col = vec3(0.16, 0.58, 0.70);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 36, 20), skyMat);
  skyDome.name = 'sky_midday_mediterranean';
  skyDome.userData.role = 'sky';
  skyDome.userData.noExport = true;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // High crisp midday Mediterranean sun (elev ~62 deg) + bright golden-sand / turquoise-sea bounce
  const sunKey = new THREE.DirectionalLight('#fff6df', 2.15);
  sunKey.position.copy(V(-8, -12, 26));
  scene.add(sunKey);
  const hemiLight = new THREE.HemisphereLight('#7bc6f2', '#d8be86', 0.82);
  scene.add(hemiLight);

  // =========================================================================
  // 2. CRYSTAL-CLEAR TURQUOISE MEDITERRANEAN SEA (SEA_Z = -0.35 m, DEAD EMPTY!)
  // =========================================================================
  const SEA_Z = -0.35;
  const seaGeo = new THREE.PlaneGeometry(240, 180, 56, 44);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.attributes.position;
  const seaBaseY = new Float32Array(seaPos.count);
  for (let i = 0; i < seaPos.count; i++) {
    const px = seaPos.getX(i);
    const pz = seaPos.getZ(i);
    const w = Math.sin(px * 0.24 + pz * 0.18) * 0.06 + Math.cos(px * 0.14 - pz * 0.22) * 0.04;
    seaBaseY[i] = w;
    seaPos.setY(i, w);
  }
  seaGeo.computeVertexNormals();
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: '#2090a8',
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.copy(V(10, 94.0, SEA_Z)); // Starts cleanly at y = +4.0 m — ZERO beach sand z-fight!
  add(seaMesh, 'empty_turquoise_sea', 'water', { cast: false, recv: true, mat: 'water' });

  // 180 instanced sparkling turquoise sun glints & gentle white surf-line ripples across the empty sea
  const glintCount = 180;
  const glintIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.028, 0.16),
    basicMat('#f2fbff', { transparent: true, opacity: 0.62 }),
    glintCount
  );
  const glintData = [];
  {
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < glintCount; i++) {
      const isSurf = i < 42;
      const gx = rr(-4, 34);
      const gy = isSurf ? rr(3.8, 5.4) : rr(5.6, 56.0);
      const gz = SEA_Z + (isSurf ? 0.10 : 0.08);
      const len = isSurf ? rr(1.2, 3.2) : rr(0.45, 1.8);
      const ph = rr(0, Math.PI * 2);
      glintData.push({ x: gx, y: gy, z: gz, len, ph, isSurf });
      e.set(0, rr(-0.12, 0.12), 0);
      q.setFromEuler(e);
      m4.compose(V(gx, gy, gz), q, sc.set(len, 1, isSurf ? 1.4 : 0.8));
      glintIM.setMatrixAt(i, m4);
    }
    glintIM.instanceMatrix.needsUpdate = true;
    glintIM.computeBoundingSphere();
    glintIM.frustumCulled = false;
    add(glintIM, 'mediterranean_sea_sparkles', 'water', { cast: false, recv: false });
  }

  // =========================================================================
  // 3. ZONE A (LEFT, x <= 3.2): SUN-BAKED ROCKY COASTAL ROAD + THUNDERING CONVOY
  //    Station 0 ('fauj'): pos [-3.4, -4.4, 1.12] -> aim [-0.8, 2.5, 1.65]
  //    Convoy path: [-0.5, 16.0, 0] -> [-1.2, 4.0, 0] -> [-2.5, -2.0, 0]
  // =========================================================================
  const roadGroup = new THREE.Group();
  roadGroup.name = 'zone_a_coastal_convoy_road';
  scene.add(roadGroup);

  // Single clean coastal road earth slab (x in [-11.5, +3.2], y in [-7.5, +24.0], top z = 0.000 m!)
  box('coastal_road_slab', 'stone', 14.7, 31.5, 0.65, [-4.15, 8.25, -0.65], roadEarth, {
    parent: roadGroup,
    cast: false,
    mat: 'stone',
  });
  // Raised dusty road shoulder berms flanking the convoy track (top z = +0.08 m, outside tire path)
  box('road_berm_west', 'stone', 1.4, 28.0, 0.09, [-4.35, 8.0, 0.0], roadBerm, { parent: roadGroup, cast: false });
  box('road_berm_east', 'stone', 1.2, 26.0, 0.08, [2.35, 7.5, 0.0], roadBerm, { parent: roadGroup, cast: false });

  // Tall sun-baked Mediterranean limestone cliffs framing left side of road (z up to 9.2 m!)
  for (const [cx, cy, cw, cd, ch] of [
    [-8.5, 2.5, 6.2, 9.5, 6.8],
    [-9.2, 11.5, 7.4, 10.5, 8.6],
    [-7.8, 20.5, 8.2, 9.2, 9.4],
  ]) {
    box('roadside_limestone_cliff', 'stone', cw, cd, ch, [cx, cy, -0.2], cliffStone, {
      parent: roadGroup,
      rotZ: rr(-0.12, 0.12),
      mat: 'stone',
    });
  }
  // Slender Mediterranean Cypress Trees perched along upper cliff ridge (strong 9:16 vertical rhythm!)
  for (const [tx, ty, tz, th] of [
    [-5.8, 4.8, 5.2, 3.6],
    [-6.2, 9.2, 6.4, 4.2],
    [-5.5, 14.6, 6.8, 3.8],
    [-4.8, 21.0, 7.2, 4.0],
  ]) {
    cyl('cypress_trunk', 'wood', 0.14, 1.1, [tx, ty, tz], darkWood, { parent: roadGroup });
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.62, th, 8), cypressGreen);
    crown.position.copy(V(tx, ty, tz + 1.1 + th * 0.45));
    add(crown, 'mediterranean_cypress', 'foliage', { parent: roadGroup });
  }

  // PERIOD DETAIL #1: Thundering 1943 Military Convoy (Riveted Armored Tank + 2 Canvas Supply Trucks!)
  const buildTank = name => {
    const g = new THREE.Group();
    g.name = name;
    // Lower chassis & sloped riveted steel glacis hull
    box(`${name}_hull`, 'metal', 2.05, 4.15, 0.88, [0, 0, 0.46], armyOlive, { parent: g, mat: 'metal' });
    box(`${name}_glacis`, 'metal', 1.95, 0.95, 0.56, [0, -2.15, 0.52], armyOlive, { parent: g, rotX: 0.36 });
    // Armored side track skirts + 10 spinning road wheels
    const wheels = [];
    for (const sx of [-1.06, 1.06]) {
      box(`${name}_track_belt`, 'metal', 0.36, 4.35, 0.72, [sx, 0, 0.08], armorDark, { parent: g });
      for (let w = 0; w < 5; w++) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 10), rubberTire);
        wh.rotation.z = Math.PI / 2;
        wh.position.copy(V(sx, -1.55 + w * 0.78, 0.32));
        add(wh, `${name}_road_wheel`, 'metal', { parent: g });
        wheels.push(wh);
      }
    }
    // Squat riveted hexagonal turret + main gun barrel pointing forward (-Y toward camera!)
    box(`${name}_turret`, 'metal', 1.38, 1.55, 0.68, [0, -0.15, 1.34], armorDark, { parent: g, mat: 'metal' });
    cyl(`${name}_cupola`, 'metal', 0.32, 0.22, [0.22, 0.25, 2.02], armyOlive, { parent: g });
    bar([0, -0.88, 1.66], [0, -3.25, 1.72], 0.072, armorDark, `${name}_cannon`, 'metal', { parent: g });
    cyl(`${name}_radio_whip`, 'metal', 0.015, 1.65, [-0.55, 0.45, 2.02], armorDark, { parent: g });
    g.userData.wheels = wheels;
    scene.add(g);
    return g;
  };

  const buildTruck = name => {
    const g = new THREE.Group();
    g.name = name;
    // Steel chassis, engine hood & front cab facing -Y (rolling down track toward camera!)
    box(`${name}_chassis`, 'metal', 1.78, 4.65, 0.36, [0, 0, 0.46], armorDark, { parent: g });
    box(`${name}_hood`, 'metal', 1.35, 1.15, 0.78, [0, -1.78, 0.82], armyOlive, { parent: g });
    box(`${name}_cab`, 'metal', 1.68, 1.05, 1.32, [0, -0.78, 0.82], armyOlive, { parent: g });
    box(`${name}_windshield`, 'glass', 1.42, 0.08, 0.48, [0, -1.32, 1.52], basicMat('#9ecae6'), { parent: g, cast: false });
    // Arched olive canvas cargo bed & wooden side slats
    box(`${name}_bed_sides`, 'wood', 1.82, 2.65, 0.56, [0, 1.02, 0.82], crateWood, { parent: g });
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 2.58, 12, 1, false, 0, Math.PI), canvasOlive);
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.copy(V(0, 1.02, 1.38));
    add(canopy, `${name}_canvas_canopy`, 'cloth', { parent: g });
    // Warm sunlit headlights + 4 spinning tires
    for (const sx of [-0.56, 0.56]) {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), basicMat('#ffe29c'));
      hl.position.copy(V(sx, -2.38, 1.02));
      add(hl, `${name}_headlight`, 'lamp', { parent: g, cast: false });
    }
    const wheels = [];
    for (const sx of [-0.94, 0.94]) {
      for (const sy of [-1.58, 1.42]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), rubberTire);
        wh.rotation.z = Math.PI / 2;
        wh.position.copy(V(sx, sy, 0.42));
        add(wh, `${name}_tire`, 'cloth', { parent: g });
        wheels.push(wh);
      }
    }
    g.userData.wheels = wheels;
    scene.add(g);
    return g;
  };

  const tankLead = buildTank('convoy_tank_lead');
  const truckA = buildTruck('convoy_supply_truck_a');
  const truckB = buildTruck('convoy_supply_truck_b');

  // 48 instanced billowing ochre road dust clouds kicked up behind convoy vehicles
  const dustCount = 48;
  const dustIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.45, 7, 5),
    basicMat('#d9be8c', { transparent: true, opacity: 0.42, depthWrite: false }),
    dustCount
  );
  const dustData = [];
  for (let i = 0; i < dustCount; i++) {
    dustData.push({ vIdx: i % 3, phase: (i / dustCount) + rr(0, 0.08), jx: rr(-0.85, 0.85), sz: rr(0.65, 1.65) });
  }
  dustIM.frustumCulled = false;
  add(dustIM, 'convoy_road_dust', 'fx', { cast: false, recv: false, noExport: true });

  // =========================================================================
  // 4. ZONE B (RIGHT, x >= 3.2): SUNLIT GOLDEN EMPTY BEACH, SANDBAG GUN PIT,
  //    TRIPOD SPOTTING SCOPE, RANGE MARKERS, FOLDING CHAIR & LONE SEAGULL!
  //    Commander stands at [6.2, 0.0, 0.0] (golden sand top z = 0.000 m!)
  //    Stations 1 & 2: pos [6.0,-1.74,1.18] -> pull-back [7.75,-2.9,1.08]
  // =========================================================================
  const beachGroup = new THREE.Group();
  beachGroup.name = 'zone_b_empty_med_beach';
  scene.add(beachGroup);

  // Single clean golden Mediterranean beach slab (x in [3.2, +32.0], y in [-6.5, +4.2], top z = 0.000 m!)
  box('golden_beach_sand', 'stone', 28.8, 10.7, 0.65, [17.6, -1.15, -0.65], beachSand, {
    parent: beachGroup,
    cast: false,
    mat: 'stone',
  });
  // Gently sloping wet golden-tan surf foreshore dipping smoothly below SEA_Z (-0.35 m)
  box('beach_wet_foreshore', 'stone', 28.8, 3.6, 0.25, [17.6, 5.4, -0.36], wetSand, {
    parent: beachGroup,
    rotX: 0.14,
    cast: false,
  });

  // Natural rocky dune divider seam along x = 3.2 m (clean architectural break between road & beach!)
  for (let i = 0; i < 6; i++) {
    const ry = -2.2 + i * 2.1 + rr(-0.3, 0.3);
    const rrSize = rr(0.55, 1.25);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rrSize, 0), cliffWarm);
    rock.scale.set(1.2, 0.62, 1.4);
    rock.position.copy(V(3.2 + rr(-0.3, 0.3), ry, rrSize * 0.22));
    add(rock, 'dune_divider_rock', 'stone', { parent: beachGroup });
  }

  // PERIOD DETAIL #2: Stacked Burlap Sandbag Gun Pit (96 instanced sandbags!) + Massive Coastal Cannon + Tripod Scope
  {
    const bagCount = 96;
    const bagIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.16, 0.26), sandbagMat, bagCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const cols = [new THREE.Color('#b09c72'), new THREE.Color('#9c8962'), new THREE.Color('#bfa97c')];
    let idx = 0;
    // Semi-circular sandbag arc behind/flanking Commander ([6.2,0,0]) facing the empty sea (+Y)
    for (let layer = 0; layer < 4; layer++) {
      for (let k = 0; k < 24 && idx < bagCount; k++) {
        const ang = -0.25 + (k / 23) * (Math.PI + 0.5);
        const rad = 2.45 + (layer % 2) * 0.08;
        const bx = 5.4 + Math.cos(ang) * rad;
        const by = 0.85 + Math.sin(ang) * rad * 0.68;
        // Keep a clean sightline opening directly behind Commander's waist at x in [5.6, 6.8], y < 1.2
        if (bx > 5.5 && bx < 7.0 && by < 1.35) continue;
        const bz = 0.08 + layer * 0.155;
        e.set(0, -ang + Math.PI / 2, 0);
        q.setFromEuler(e);
        m4.compose(V(bx, by, bz), q, sc.set(rr(0.92, 1.08), 1, rr(0.92, 1.08)));
        bagIM.setMatrixAt(idx, m4);
        bagIM.setColorAt(idx, cols[idx % 3]);
        idx++;
      }
    }
    bagIM.count = idx;
    bagIM.instanceMatrix.needsUpdate = true;
    if (bagIM.instanceColor) bagIM.instanceColor.needsUpdate = true;
    bagIM.computeBoundingSphere();
    bagIM.frustumCulled = false;
    add(bagIM, 'beach_sandbag_pit', 'cloth', { parent: beachGroup });
  }

  // Massive Coastal Anti-Invasion Cannon aiming fiercely at the utterly empty sea ([4.55, 1.35, 0.0])!
  const cannon = new THREE.Group();
  cannon.name = 'beach_coastal_cannon';
  cannon.position.copy(V(4.55, 1.35, 0.0));
  scene.add(cannon);
  cyl('cannon_base_ring', 'metal', 0.68, 0.28, [0, 0, 0.0], armorDark, { parent: cannon });
  box('cannon_carriage', 'metal', 0.92, 1.15, 0.72, [0, 0, 0.28], armyOlive, { parent: cannon });
  box('cannon_gun_shield', 'metal', 1.48, 0.12, 1.25, [0, 0.42, 0.45], armyOlive, { parent: cannon, rotX: -0.18 });
  bar([0, -0.35, 1.12], [0, 2.35, 1.42], 0.11, armorDark, 'cannon_long_barrel', 'metal', { parent: cannon });
  cyl('cannon_muzzle', 'metal', 0.145, 0.24, [0, 2.35, 1.42], armorDark, { parent: cannon, rotX: Math.PI / 2 + 0.12 });

  // Tripod Spotting Scope beside Commander ([7.45, 0.72, 0.0..1.38])
  const scope = new THREE.Group();
  scope.name = 'tripod_spotting_scope';
  scope.position.copy(V(7.45, 0.72, 0.0));
  scene.add(scope);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.3;
    bar([0, 0, 1.28], [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.0], 0.020, darkWood, 'tripod_leg', 'wood', {
      parent: scope,
    });
  }
  cyl('scope_mount_brass', 'metal', 0.06, 0.10, [0, 0, 1.25], brassMat, { parent: scope });
  bar([0, -0.22, 1.38], [0, 0.42, 1.44], 0.052, brassMat, 'spotting_scope_tube', 'metal', { parent: scope });

  // Wooden Ammo Crates & Gleaming Brass Artillery Shell Casings
  box('beach_ammo_crate_a', 'wood', 0.76, 0.46, 0.38, [4.85, 0.15, 0.0], crateWood, { parent: beachGroup, rotZ: 0.24 });
  box('beach_ammo_crate_b', 'wood', 0.68, 0.42, 0.34, [4.88, 0.18, 0.38], armyOlive, { parent: beachGroup, rotZ: -0.08 });
  for (const [sx, sy] of [
    [5.42, 0.36],
    [5.58, 0.42],
    [5.50, 0.56],
  ]) {
    cyl('brass_artillery_shell', 'metal', 0.052, 0.42, [sx, sy, 0.0], brassMat, { parent: beachGroup });
  }

  // HUMOR TOUCH #2: Unused Striped Folding Beach Camp Chair & Shiny Thermos tucked right behind the cannon!
  const chair = new THREE.Group();
  chair.name = 'unused_beach_camp_chair';
  chair.position.copy(V(3.88, 0.18, 0.0));
  chair.rotation.y = 0.48;
  scene.add(chair);
  // Folding wooden X-frame
  bar([-0.26, -0.26, 0.0], [-0.26, 0.26, 0.72], 0.022, crateWood, 'chair_frame_a', 'wood', { parent: chair });
  bar([0.26, -0.26, 0.0], [0.26, 0.26, 0.72], 0.022, crateWood, 'chair_frame_a', 'wood', { parent: chair });
  bar([-0.26, 0.26, 0.0], [-0.26, -0.22, 0.44], 0.022, crateWood, 'chair_frame_b', 'wood', { parent: chair });
  bar([0.26, 0.26, 0.0], [0.26, -0.22, 0.44], 0.022, crateWood, 'chair_frame_b', 'wood', { parent: chair });
  const chairMat = stripeChairTex ? new THREE.MeshBasicMaterial({ map: stripeChairTex }) : basicMat('#2575a8');
  const sling = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.02, 0.86), chairMat);
  sling.position.copy(V(0, 0.02, 0.46));
  sling.rotation.x = 0.72;
  add(sling, 'chair_striped_sling', 'cloth', { parent: chair });
  // Shiny chrome & crimson thermos flask resting right beside the folding chair!
  cyl('beach_thermos_body', 'metal', 0.055, 0.26, [0.44, -0.14, 0.0], steelMat, { parent: chair });
  cyl('beach_thermos_cup', 'cloth', 0.058, 0.068, [0.44, -0.14, 0.26], crimsonRed, { parent: chair });

  // PERIOD DETAIL #3: Coastal Wooden Range-Marker Posts marching out along the surf (red-and-white!)
  for (let i = 0; i < 8; i++) {
    const rx = 2.8 + i * 2.4;
    const ry = 3.85 + (i % 2) * 1.45;
    cyl('range_marker_post', 'wood', 0.068, 1.55, [rx, ry, -0.22], whitePaint, { parent: beachGroup });
    cyl('range_marker_stripe', 'cloth', 0.072, 0.34, [rx, ry, 0.96], crimsonRed, { parent: beachGroup });
  }

  // Fluttering coastal defense pennant banners on bamboo stakes (smoothly settle to dead calm for final hold!)
  const banners = [];
  for (const [bx, by] of [
    [3.65, 2.35],
    [8.95, 2.15],
    [11.8, 2.65],
  ]) {
    cyl('beach_banner_pole', 'wood', 0.032, 2.35, [bx, by, 0.0], darkWood, { parent: beachGroup });
    const fl = box('beach_defense_banner', 'cloth', 0.75, 0.03, 0.34, [bx + 0.38, by, 1.92], crimsonRed, {
      parent: beachGroup,
      cast: false,
    });
    banners.push({ mesh: fl, ph: bx * 0.7 });
  }

  // Barbed-wire beach anti-landing stakes & coils (90 instanced wire loops, strictly >= 2.2 m from lens!)
  {
    const wireCount = 90;
    const wireIM = new THREE.InstancedMesh(new THREE.TorusGeometry(0.24, 0.015, 6, 10), armorDark, wireCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < wireCount; i++) {
      const u = i / (wireCount - 1);
      const wx = 8.4 + u * 12.5;
      const wy = 2.45 + Math.sin(u * 6.0) * 0.25;
      e.set(rr(-0.3, 0.3), rr(-0.5, 0.5), rr(-0.2, 0.2));
      q.setFromEuler(e);
      m4.compose(V(wx, wy, 0.24 + (i % 2) * 0.12), q, sc);
      wireIM.setMatrixAt(i, m4);
    }
    wireIM.instanceMatrix.needsUpdate = true;
    wireIM.computeBoundingSphere();
    wireIM.frustumCulled = false;
    add(wireIM, 'beach_barbed_wire', 'metal', { parent: beachGroup });

    for (let p = 0; p < 7; p++) {
      const px = 8.6 + p * 2.0;
      bar([px - 0.18, 2.45, 0.0], [px + 0.18, 2.45, 0.78], 0.032, darkWood, 'beach_wire_stake', 'wood', {
        parent: beachGroup,
      });
      bar([px + 0.18, 2.45, 0.0], [px - 0.18, 2.45, 0.78], 0.032, darkWood, 'beach_wire_stake', 'wood', {
        parent: beachGroup,
      });
    }
  }

  // Clustered coastal pebbles, shells & Mediterranean dune scrub tufts (140 instanced scatter, strictly >= 1.5 m from camera!)
  {
    const pebCount = 95;
    const pebIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.11, 0), cliffStone, pebCount);
    const scrubCount = 45;
    const scrubIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 0), scrubGreen, scrubCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const cams = [
      [-3.4, -4.4],
      [6.0, -1.74],
      [7.75, -2.9],
    ];
    const farFromCams = (x, y) => cams.every(([cx, cy]) => Math.hypot(x - cx, y - cy) >= 1.55);

    let pIdx = 0;
    for (let i = 0; i < pebCount * 2 && pIdx < pebCount; i++) {
      const px = rr(-4.5, 22.0);
      const py = rr(-4.0, 3.6);
      if (!farFromCams(px, py)) continue;
      const s = rr(0.45, 1.55);
      e.set(rr(0, 3), rr(0, 3), rr(0, 3));
      q.setFromEuler(e);
      m4.compose(V(px, py, 0.025), q, sc.set(s * 1.3, s * 0.55, s));
      pebIM.setMatrixAt(pIdx++, m4);
    }
    pebIM.count = pIdx;
    pebIM.instanceMatrix.needsUpdate = true;
    pebIM.computeBoundingSphere();
    pebIM.frustumCulled = false;
    add(pebIM, 'coastal_pebbles_and_shells', 'stone', { parent: beachGroup, cast: false });

    let sIdx = 0;
    for (let i = 0; i < scrubCount * 2 && sIdx < scrubCount; i++) {
      const sx = rr(-5.5, 18.0);
      const sy = rr(-3.2, 2.8);
      if (!farFromCams(sx, sy)) continue;
      if (sx > -2.4 && sx < 2.2) continue; // Keep road center clear for convoy
      if (Math.hypot(sx - 6.2, sy) < 1.8) continue; // Keep Commander pad clean
      const s = rr(0.55, 1.35);
      e.set(0, rr(0, 6), 0);
      q.setFromEuler(e);
      m4.compose(V(sx, sy, 0.14), q, sc.set(s * 1.35, s * 0.65, s));
      scrubIM.setMatrixAt(sIdx++, m4);
    }
    scrubIM.count = sIdx;
    scrubIM.instanceMatrix.needsUpdate = true;
    scrubIM.computeBoundingSphere();
    scrubIM.frustumCulled = false;
    add(scrubIM, 'mediterranean_dune_scrub', 'foliage', { parent: beachGroup, cast: false });
  }

  // =========================================================================
  // 5. HUMOR TOUCH #1: ONE TINY LONE SEAGULL DRIFTING SLOWLY ACROSS EMPTY HORIZON
  //    (Final hold 59.80-61.3 s: ONLY sea sparkles & this lone seagull move!)
  // =========================================================================
  const loneGull = new THREE.Group();
  loneGull.name = 'lone_horizon_seagull';
  loneGull.position.copy(V(4.5, 22.0, 5.2));
  scene.add(loneGull);
  const gBody = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), whitePaint);
  gBody.scale.set(2.2, 0.7, 0.8);
  add(gBody, 'lone_gull_body', 'cloth', { parent: loneGull, cast: false });
  const wingL = box('lone_gull_wing_l', 'cloth', 0.24, 0.75, 0.04, [0, 0.42, 0.04], whitePaint, {
    parent: loneGull,
    cast: false,
  });
  const wingR = box('lone_gull_wing_r', 'cloth', 0.24, 0.75, 0.04, [0, -0.42, 0.04], whitePaint, {
    parent: loneGull,
    cast: false,
  });

  // Pre-allocated animation scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();

  // Exact T6 frame cues from voice/words.json (30 fps)
  // 'aur'=1690, 'fauj'=1716, 'jagahon'=1745, 'hamla'=1795 (final hold 1795..1838!)
  const F_T6_START = 1688;
  const F_HOLD = 1795;

  const convoyPosAt = u => {
    const k = clamp(u, 0, 1);
    const ik = 1 - k;
    // Smooth quadratic spline along film.json [-0.5, 16.0] -> [-1.2, 4.0] -> [-2.5, -2.0]
    return [
      ik * ik * -0.5 + 2 * ik * k * -1.2 + k * k * -2.5,
      ik * ik * 16.0 + 2 * ik * k * 4.0 + k * k * -2.0,
      0.0,
    ];
  };

  return {
    anchors: {
      convoy: f => convoyPosAt((f - F_T6_START) / 72),
      cannon: [4.55, 1.35, 1.15],
      camp_chair: [3.88, 0.18, 0.45],
      spotting_scope: [7.45, 0.72, 1.35],
      empty_sea: [6.2, 18.0, 0.5],
      seagull: f => [2.4 + clamp((f - 1740) / 105, 0, 1) * 7.8, 22.0, 5.2],
    },
    update: (f, t) => {
      // Smoothly quiet down banners as the comedic final hold ('hamla', f >= 1795) arrives!
      const holdCalm = 1.0 - smoothstep(F_HOLD - 14, F_HOLD + 4, f);

      // 1. Thundering convoy rolling along Zone A coastal track + spinning wheels & dust clouds
      const uConvoy = clamp((f - F_T6_START) / 78, 0, 1.25);
      const vehs = [
        { g: tankLead, lag: 0.0 },
        { g: truckA, lag: 0.28 },
        { g: truckB, lag: 0.56 },
      ];
      for (const v of vehs) {
        const p = convoyPosAt(clamp(uConvoy - v.lag, 0, 1));
        v.g.position.copy(V(p[0], p[1], Math.abs(Math.sin(t * 14.0 + v.lag * 8)) * 0.02 * holdCalm));
        v.g.rotation.y = 0.09;
        if (v.g.userData.wheels) {
          for (const wh of v.g.userData.wheels) wh.rotation.x = t * 9.5;
        }
      }
      for (let i = 0; i < dustCount; i++) {
        const d = dustData[i];
        const age = (d.phase + t * 0.65) % 1.0;
        const v = vehs[d.vIdx].g;
        const dx = v.position.x + d.jx * (0.4 + age * 1.4);
        const dy = 0.35 + age * 2.1;
        const dz = v.position.z - (1.8 + age * 3.8);
        const s = d.sz * (0.45 + age * 1.5) * (1 - age * 0.35);
        _p.set(dx, dy, dz);
        _q.identity();
        _sc.setScalar(Math.max(0.05, s));
        _m4.compose(_p, _q, _sc);
        dustIM.setMatrixAt(i, _m4);
      }
      dustIM.instanceMatrix.needsUpdate = true;

      // 2. Gentle Mediterranean turquoise sea shimmer & surf glints (continues softly through final hold!)
      for (let i = 0; i < seaPos.count; i++) {
        const px = seaPos.getX(i);
        const pz = seaPos.getZ(i);
        seaPos.setY(i, seaBaseY[i] + Math.sin(t * 1.25 + px * 0.22 + pz * 0.16) * 0.045);
      }
      seaPos.needsUpdate = true;

      for (let i = 0; i < glintCount; i++) {
        const d = glintData[i];
        const bob = Math.sin(t * 1.4 + d.ph) * 0.03;
        const drift = d.isSurf ? Math.sin(t * 1.1 + d.ph) * 0.14 : Math.sin(t * 0.5 + d.ph) * 0.18;
        _p.set(d.x + drift, d.z + bob, -d.y);
        _q.identity();
        _sc.set(d.len, 1, d.isSurf ? 1.3 : 0.85);
        _m4.compose(_p, _q, _sc);
        glintIM.setMatrixAt(i, _m4);
      }
      glintIM.instanceMatrix.needsUpdate = true;

      // 3. Beach banners flutter gently early in T6, settling to dead stillness on the final hold!
      for (const b of banners) {
        b.mesh.rotation.y = Math.sin(t * 4.2 + b.ph) * 0.22 * holdCalm;
      }

      // 4. Lone tiny seagull drifting lazily across the totally empty horizon through the final hold!
      const gU = clamp((f - 1740) / 105, 0, 1);
      const gx = 2.4 + gU * 7.8;
      const gz = 5.2 + Math.sin(t * 1.6) * 0.18;
      loneGull.position.copy(V(gx, 22.0, gz));
      const flap = Math.sin(t * 3.8) * 0.28;
      wingL.rotation.x = flap;
      wingR.rotation.x = -flap;
    },
  };
}
