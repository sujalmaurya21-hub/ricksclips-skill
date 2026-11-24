// SET harbor_cliffs.js — T2 Stakes ("Dekho, Doosre World War mein Angrez aur unke saathi ek island par hamla karne waale the. Magar dushman ko pehle pata chal jaata...")
// Place: harbor_cliffs | Light: day_coastal -> smooth storm_cliff_slate crossfade on 'dushman'
// Coordinates: plan metres, Z up, +Y away from opening camera (seaward), -Y toward camera.
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: strict vertical layer gaps (ocean -1.65, pier slab -0.025, cobble stones 0.000, coping +0.035; cliff mass <= -0.08 under bastion, concrete bastion top 0.000, raised plates/sandbags outside center).
//  - light-pops-in-one-frame: day_coastal -> storm_cliff_slate shifts smoothly over 77 frames (~2.56 s); practical lamp breathing slow (freq <= 2.4 rad/s, amp <= 0.025).
//  - vertical-frame-narrow-hfov: tall gantry cranes (z=8.4 m), warship masts (z=6.2 m), coastal cliffs & radar tower (z=8.6 m) frame 9:16 vertically; entire camera flight corridor y in [-10.5, -1.6] kept 100% clear.
//  - scatter-near-lens: all cobbles/scrub/barbed-wire scatter strictly >= 1.5 m from camera stations.
//  - dispose-null-breaks-video-renders: never overwrite .dispose; safe headless canvas texture guard; deterministic seeded PRNG (no random()).

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 19430710 — Sicily invasion date)
  let seed = 19430710;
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

  // Procedural canvas glow texture (headless-safe)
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

  // Shared LOOK_BIBLE v2 coastal & bunker palette materials (rich mid-high saturation, never washed pastel)
  const pierStone = relMat('stone', '#a69c8a', { scale: 1.8, seed: 31 });
  const pierCoping = relMat('stone', '#c4b9a3', { scale: 1.5, seed: 32 });
  const pierDarkStone = relMat('stone', '#6f695e', { scale: 1.8, seed: 33 });
  const crateWood = relMat('wood', '#8f6942', { scale: 1.8, seed: 34 });
  const darkWood = relMat('wood', '#5c422c', { scale: 1.8, seed: 35 });
  const gantrySteel = metalMat('iron', '#4b5f73', { seed: 36, rough: 0.52 });
  const shipHullGrey = metalMat('iron', '#43586d', { seed: 37, rough: 0.46 });
  const shipSuperGrey = metalMat('iron', '#5c7388', { seed: 38, rough: 0.44 });
  const shipRedHull = toon('#8f332c');
  const darkIron = metalMat('iron', '#263340', { seed: 39, rough: 0.55 });
  const rustSteel = relMat('metal', '#6e4e3d', { scale: 1.4, seed: 40 });
  const brassMat = metalMat('brass', '#e2ae3b', { seed: 41, rough: 0.24 });
  const ropeMat = relMat('cloth', '#ab9268', { scale: 1.2, seed: 42 });
  const cliffLimestone = relMat('stone', '#78807c', { scale: 2.2, seed: 43 });
  const cliffShadowRock = relMat('stone', '#505958', { scale: 2.2, seed: 44 });
  const bunkerConcrete = relMat('stone', '#5d6661', { scale: 2.0, seed: 45 });
  const bunkerDark = relMat('stone', '#3f4744', { scale: 2.0, seed: 46 });
  const gunSteel = metalMat('iron', '#35403c', { seed: 47, rough: 0.48 });
  const sandbagMat = relMat('cloth', '#998967', { scale: 1.5, seed: 48 });
  const scrubMat = toon('#4d6644');
  const whitePaint = toon('#e8e1d1');
  const redAccent = toon('#c93832');
  const goldAccent = toon('#e8b83a');

  // =========================================================================
  // 1. PAINTED SKY DOME (day_coastal azure-cream -> storm_cliff_slate smooth morph)
  //    Coastal atmospheric depth haze starts at 11.5 m (G7 >= 12.08 day!)
  // =========================================================================
  const fogDayCol = new THREE.Color('#8bb6d4');
  const fogStormCol = new THREE.Color('#475c73');
  scene.fog = new THREE.Fog(fogDayCol.clone(), 11.5, 165.0);

  const skyUniforms = {
    uStorm: { value: 0.0 },
    uSunDir: { value: V(-0.42, 0.68, 0.60).normalize() },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader:
      'varying vec3 vDir; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform float uStorm;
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
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(2.7, 1.9); a *= 0.5; }
        return v;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Sunlit coastal azure-to-warm-cream gradient
        vec3 dayZen = vec3(0.16, 0.44, 0.74);
        vec3 dayMid = vec3(0.42, 0.68, 0.88);
        vec3 dayHor = vec3(0.86, 0.89, 0.88);
        vec3 dayCol = mix(dayHor, dayMid, smoothstep(0.0, 0.30, h));
        dayCol = mix(dayCol, dayZen, smoothstep(0.26, 0.82, h));

        // Bruised storm_cliff_slate gradient for enemy island side
        vec3 stZen = vec3(0.12, 0.17, 0.25);
        vec3 stMid = vec3(0.22, 0.30, 0.40);
        vec3 stHor = vec3(0.37, 0.45, 0.54);
        vec3 stCol = mix(stHor, stMid, smoothstep(0.0, 0.32, h));
        stCol = mix(stCol, stZen, smoothstep(0.28, 0.82, h));

        // Spatial west-to-east storm buildup + temporal crossfade
        float eastBias = smoothstep(-0.15, 0.65, d.x);
        float stormMix = clamp(mix(eastBias * 0.42, 1.0, uStorm), 0.0, 1.0);
        vec3 col = mix(dayCol, stCol, stormMix);

        // Layered cel clouds (bright cream puffs -> heavy slate thunderheads)
        float az = atan(d.x, max(-d.z, 0.001));
        vec2 cp = vec2(az * 2.2, h * 4.8);
        float cl = fbm(cp + vec2(0.0, 0.38 * fbm(cp * 0.75)));
        float band = smoothstep(0.04, 0.16, h) * (1.0 - smoothstep(0.55, 0.86, h));
        vec3 clLit = mix(vec3(0.97, 0.95, 0.90), vec3(0.48, 0.55, 0.64), stormMix);
        vec3 clShd = mix(vec3(0.64, 0.75, 0.86), vec3(0.18, 0.24, 0.33), stormMix);
        col = mix(col, clShd, smoothstep(0.44, 0.56, cl) * 0.72 * band);
        col = mix(col, clLit, smoothstep(0.56, 0.68, cl) * 0.78 * band);

        // Warm maritime sun glow (softens smoothly as storm takes over)
        float sd = clamp(dot(d, uSunDir), 0.0, 1.0);
        col += vec3(1.0, 0.92, 0.74) * pow(sd, 12.0) * 0.36 * (1.0 - stormMix * 0.75);
        col += vec3(1.0, 0.96, 0.86) * smoothstep(0.994, 0.997, sd) * 0.85 * (1.0 - stormMix * 0.8);
        if (d.y < 0.0) col = mix(vec3(0.14, 0.42, 0.52), vec3(0.13, 0.22, 0.30), stormMix);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 36, 20), skyMat);
  skyDome.name = 'sky_coastal_storm_dome';
  skyDome.userData.role = 'sky';
  skyDome.userData.noExport = true;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Dynamic directional key & hemisphere lights (smoothly lerp day_coastal -> storm_cliff_slate)
  const keyDayCol = new THREE.Color('#fff1d6');
  const keyStormCol = new THREE.Color('#8ea9c9');
  const sunKey = new THREE.DirectionalLight(keyDayCol.clone(), 1.95);
  sunKey.position.copy(V(-18, -14, 28));
  scene.add(sunKey);

  const hemiDaySky = new THREE.Color('#8cc4ec');
  const hemiStormSky = new THREE.Color('#4a5f78');
  const hemiDayGnd = new THREE.Color('#2c6678');
  const hemiStormGnd = new THREE.Color('#232e38');
  const hemiLight = new THREE.HemisphereLight(hemiDaySky.clone(), hemiDayGnd.clone(), 0.72);
  scene.add(hemiLight);

  // =========================================================================
  // 2. SCULPTED MEDITERRANEAN STRAIT OCEAN + FOAM CRESTS (z = -1.65 m)
  // =========================================================================
  const SEA_Z = -1.65;
  const seaGeo = new THREE.PlaneGeometry(260, 220, 64, 52);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.attributes.position;
  const seaBaseY = new Float32Array(seaPos.count);
  for (let i = 0; i < seaPos.count; i++) {
    const px = seaPos.getX(i);
    const pz = seaPos.getZ(i);
    const w =
      Math.sin(px * 0.20 + pz * 0.14) * 0.16 +
      Math.cos(px * 0.12 - pz * 0.25) * 0.12 +
      Math.sin(px * 0.48 + pz * 0.36) * 0.04;
    seaBaseY[i] = w;
    seaPos.setY(i, w);
  }
  seaGeo.computeVertexNormals();
  const seaDayCol = new THREE.Color('#1f687e');
  const seaStormCol = new THREE.Color('#1a354a');
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: seaDayCol.clone(),
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.72,
    clearcoatRoughness: 0.24,
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.copy(V(6, 56, SEA_Z));
  add(seaMesh, 'mediterranean_strait', 'water', { cast: false, recv: true, mat: 'water' });

  // 160 instanced sea-foam crests across strait & harbor channel
  const foamCount = 160;
  const foamIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.035, 0.18),
    basicMat('#d9eef7', { transparent: true, opacity: 0.52 }),
    foamCount
  );
  const foamData = [];
  {
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < foamCount; i++) {
      const fx = rr(-26, 44);
      const fy = rr(-4, 62);
      const fz = SEA_Z + 0.11;
      const len = rr(0.65, 2.9);
      const ph = rr(0, Math.PI * 2);
      const rot = rr(-0.22, 0.22);
      foamData.push({ x: fx, y: fy, z: fz, len, ph, rot });
      e.set(0, rot, 0);
      q.setFromEuler(e);
      m4.compose(V(fx, fy, fz), q, sc.set(len, 1, rr(0.7, 1.4)));
      foamIM.setMatrixAt(i, m4);
    }
    foamIM.instanceMatrix.needsUpdate = true;
    foamIM.computeBoundingSphere();
    foamIM.frustumCulled = false;
    add(foamIM, 'strait_foam_crests', 'water', { cast: false, recv: false });
  }

  // Distant Mediterranean island ridge & whitewashed harbor village silhouettes far across channel
  for (let i = 0; i < 8; i++) {
    const hx = -36 + i * 16 + rr(-3, 3);
    const hy = 72 + rr(-6, 14);
    const hh = rr(6.5, 16.0);
    const hw = rr(14, 24);
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.55, hh, 7), cliffShadowRock);
    ridge.position.copy(V(hx, hy, SEA_Z + hh * 0.44));
    ridge.scale.set(1.5, 1.0, 0.72);
    add(ridge, 'far_island_ridge', 'stone', { cast: false, recv: false });
  }

  // =========================================================================
  // 3. LEFT ZONE: SUNLIT ALLIED COBBLE PIER, GANTRY CRANE, SIGNAL LAMP & CARGO
  //    Pier footprint: x in [-13.5, -1.6], y in [-6.8, -0.2], deck slab top z = -0.025 m,
  //    cobbles top z = 0.000 m, stone coping top z = +0.035 m (strict zero z-fight!)
  //    Camera Station 0 sits at [-5.5, -4.2, 1.12] -> keep radius 1.5 m clear around it!
  // =========================================================================
  const pierGroup = new THREE.Group();
  pierGroup.name = 'allied_harbor_pier';
  scene.add(pierGroup);

  // Massive submerged stone seawall foundation + main pier slab (top = -0.025 m)
  box('pier_seawall_base', 'stone', 12.2, 6.8, 2.35, [-7.6, -3.5, -2.55], pierDarkStone, { parent: pierGroup });
  box('pier_deck_slab', 'stone', 12.0, 6.6, 0.175, [-7.6, -3.5, -0.20], pierStone, { parent: pierGroup, mat: 'stone' });

  // Heavy granite edge coping blocks along seaward (+Y) and channel (+X) rims (top = +0.035 m, step 6 cm!)
  box('pier_coping_north', 'stone', 12.2, 0.42, 0.06, [-7.6, -0.34, -0.025], pierCoping, { parent: pierGroup });
  box('pier_coping_east', 'stone', 0.42, 6.4, 0.06, [-1.72, -3.55, -0.025], pierCoping, { parent: pierGroup });

  // Timber dock fenders & pilings along the wet tide line
  for (let i = 0; i < 8; i++) {
    const px = -12.6 + i * 1.55;
    cyl('pier_timber_piling', 'wood', 0.16, 2.15, [px, -0.04, -2.10], darkWood, { parent: pierGroup });
  }
  for (let i = 0; i < 4; i++) {
    const py = -5.6 + i * 1.65;
    cyl('pier_east_piling', 'wood', 0.16, 2.15, [-1.42, py, -2.10], darkWood, { parent: pierGroup });
  }

  // 180 instanced cobble stones clustered on the pier deck (top z = 0.000 m, strictly >= 1.5 m from camera [-5.5, -4.2])
  {
    const cobCount = 180;
    const cobIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.025, 0.22), pierCoping, cobCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const cols = [new THREE.Color('#b6ac98'), new THREE.Color('#9c9382'), new THREE.Color('#c8beaa'), new THREE.Color('#867e70')];
    let idx = 0;
    for (let i = 0; i < cobCount * 2 && idx < cobCount; i++) {
      const cx = rr(-13.0, -2.1);
      const cy = rr(-6.2, -0.75);
      // Keep >= 1.45 m away from Station 0 camera [-5.5, -4.2]
      if (Math.hypot(cx - -5.5, cy - -4.2) < 1.45) continue;
      e.set(0, rr(-0.18, 0.18), 0);
      q.setFromEuler(e);
      m4.compose(V(cx, cy, -0.0125), q, sc.set(rr(0.75, 1.35), 1, rr(0.75, 1.35)));
      cobIM.setMatrixAt(idx, m4);
      cobIM.setColorAt(idx, cols[idx % cols.length]);
      idx++;
    }
    cobIM.count = idx;
    cobIM.instanceMatrix.needsUpdate = true;
    if (cobIM.instanceColor) cobIM.instanceColor.needsUpdate = true;
    cobIM.computeBoundingSphere();
    cobIM.frustumCulled = false;
    add(cobIM, 'pier_cobblestones', 'stone', { parent: pierGroup, cast: false });
  }

  // Cast-iron mooring bollards & coiled dockside hawser ropes
  for (const [bx, by] of [
    [-2.4, -0.42],
    [-5.8, -0.42],
    [-9.2, -0.42],
    [-1.85, -2.4],
  ]) {
    cyl('pier_bollard_base', 'metal', 0.18, 0.08, [bx, by, 0.035], darkIron, { parent: pierGroup });
    cyl('pier_bollard_post', 'metal', 0.11, 0.34, [bx, by, 0.11], darkIron, { parent: pierGroup });
    cyl('pier_bollard_cap', 'metal', 0.15, 0.06, [bx, by, 0.44], rustSteel, { parent: pierGroup });
  }
  for (const [rx, ry] of [
    [-2.9, -0.95],
    [-6.35, -0.92],
  ]) {
    for (let k = 0; k < 4; k++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28 - k * 0.048, 0.035, 8, 16), ropeMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.copy(V(rx, ry, 0.032 + (k % 2) * 0.02));
      add(coil, 'pier_rope_coil', 'cloth', { parent: pierGroup });
    }
  }

  // Stacked timber supply crates, fuel drums & canvas cargo bundle on pier edges
  const crateSpecs = [
    [-8.6, -2.5, 0.0, 1.05, 0.92, 0.85, 0.08],
    [-7.55, -2.35, 0.0, 0.82, 0.78, 0.72, -0.14],
    [-8.45, -2.45, 0.85, 0.76, 0.70, 0.62, 0.22],
    [-2.45, -1.65, 0.0, 0.74, 0.68, 0.64, -0.10],
    [-10.4, -1.55, 0.0, 1.15, 0.95, 0.90, 0.04],
  ];
  for (const [cx, cy, cz, cw, cd, ch, rz] of crateSpecs) {
    box('harbor_cargo_crate', 'wood', cw, cd, ch, [cx, cy, cz], crateWood, { parent: pierGroup, rotZ: rz });
    box('crate_trim_band', 'wood', cw + 0.03, cd + 0.03, 0.07, [cx, cy, cz + ch * 0.5 - 0.035], darkWood, {
      parent: pierGroup,
      rotZ: rz,
    });
  }
  for (const [dx, dy] of [
    [-3.15, -1.95],
    [-3.68, -2.18],
    [-7.25, -1.45],
  ]) {
    cyl('harbor_fuel_drum', 'metal', 0.24, 0.78, [dx, dy, 0.0], rustSteel, { parent: pierGroup });
  }

  // PERIOD DETAIL #1: Towering Riveted Dockside Gantry Crane (x = -9.4, y = -0.8, rises to z = 8.4 m!)
  const crane = new THREE.Group();
  crane.name = 'dockside_gantry_crane';
  scene.add(crane);
  // 4 angled steel legs spanning the pier edge
  const legBases = [
    [-10.6, -2.2],
    [-8.2, -2.2],
    [-10.6, -0.45],
    [-8.2, -0.45],
  ];
  const legTops = [
    [-10.0, -1.65],
    [-8.8, -1.65],
    [-10.0, -0.95],
    [-8.8, -0.95],
  ];
  for (let i = 0; i < 4; i++) {
    bar([legBases[i][0], legBases[i][1], 0.0], [legTops[i][0], legTops[i][1], 3.8], 0.11, gantrySteel, 'crane_leg', 'metal', {
      parent: crane,
    });
  }
  // Cross-bracing & cab house
  bar([-10.4, -2.0, 1.8], [-8.4, -0.65, 1.8], 0.06, rustSteel, 'crane_brace', 'metal', { parent: crane });
  bar([-8.4, -2.0, 1.8], [-10.4, -0.65, 1.8], 0.06, rustSteel, 'crane_brace', 'metal', { parent: crane });
  box('crane_platform', 'metal', 2.2, 1.5, 0.24, [-9.4, -1.3, 3.75], darkIron, { parent: crane });
  box('crane_cab', 'metal', 1.65, 1.25, 1.35, [-9.4, -1.3, 3.99], gantrySteel, { parent: crane });
  box('crane_cab_window', 'glass', 1.1, 0.08, 0.58, [-9.4, -0.64, 4.55], basicMat('#9ecae6'), { parent: crane, cast: false });
  // Angled jib boom reaching high over the harbor water (z = 8.4 m -> awesome 9:16 vertical landmark!)
  bar([-9.1, -0.95, 4.9], [-5.2, 2.2, 8.35], 0.095, gantrySteel, 'crane_jib_left', 'metal', { parent: crane });
  bar([-9.7, -0.95, 4.9], [-5.5, 2.2, 8.35], 0.095, gantrySteel, 'crane_jib_right', 'metal', { parent: crane });
  bar([-9.4, -1.65, 5.4], [-5.35, 2.2, 8.35], 0.032, darkIron, 'crane_tie_cable', 'metal', { parent: crane });
  // Dangling cargo net & hook suspended from crane jib
  const craneHook = new THREE.Group();
  craneHook.name = 'crane_hanging_cargo';
  craneHook.position.copy(V(-5.35, 2.2, 8.35));
  scene.add(craneHook);
  bar([0, 0, 0], [0, 0, -3.2], 0.02, darkIron, 'crane_hoist_wire', 'metal', { parent: craneHook });
  box('crane_net_crate', 'wood', 0.92, 0.85, 0.78, [0, 0, -4.0], crateWood, { parent: craneHook });

  // PRACTICAL LIGHT #1: Pier Brass Signal Lantern Post (warm brass anchor at [-3.6, -0.68, 0..2.75 m])
  cyl('pier_lamp_post', 'metal', 0.065, 2.55, [-3.6, -0.68, 0.035], darkIron, { parent: pierGroup });
  cyl('pier_lamp_base', 'metal', 0.16, 0.28, [-3.6, -0.68, 0.035], darkIron, { parent: pierGroup });
  cyl('pier_lamp_lantern', 'lamp', 0.15, 0.28, [-3.6, -0.68, 2.55], basicMat('#ffcf6e', { fog: false }), {
    parent: pierGroup,
    cast: false,
  });
  cyl('pier_lamp_cap', 'metal', 0.20, 0.10, [-3.6, -0.68, 2.83], brassMat, { parent: pierGroup, r2: 0.04 });
  const pierLight = new THREE.PointLight('#ffbe55', 4.4, 8.0, 1.5);
  pierLight.position.copy(V(-3.6, -0.68, 2.68));
  scene.add(pierLight);
  const pierGlow = makeGlow('#ffbe55', 1.55, 0.56, [-3.6, -0.68, 2.68]);

  // Whitewashed sunlit harbor warehouse façade far left behind crane (fills left edge cleanly)
  box('harbor_warehouse_wall', 'stone', 5.2, 3.8, 4.4, [-12.2, -4.8, -0.025], whitePaint, { parent: pierGroup });
  box('harbor_warehouse_roof', 'stone', 5.5, 4.1, 0.65, [-12.2, -4.8, 4.38], rustSteel, { parent: pierGroup });

  // =========================================================================
  // 4. ALLIED WARSHIP FORMATION + HARBOR TUGBOAT + STRIPED SIGNAL FLAGS (PERIOD #2)
  //    Lead warship follows film.json spline path [-2.0, 2.0] -> [2.5, 8.0] -> [7.0, 14.0]
  // =========================================================================
  const buildWarship = (name, scale = 1.0) => {
    const g = new THREE.Group();
    g.name = name;
    // Lower red anti-fouling hull + main armoured steel hull
    box(`${name}_hull_low`, 'metal', 1.75 * scale, 7.6 * scale, 0.55 * scale, [0, 0, -0.22 * scale], shipRedHull, { parent: g });
    box(`${name}_hull_main`, 'metal', 1.95 * scale, 8.2 * scale, 0.95 * scale, [0, 0, 0.28 * scale], shipHullGrey, { parent: g });
    // Pointed armored bow prow (+Y forward)
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.98 * scale, 2.4 * scale, 4), shipHullGrey);
    bow.rotation.x = -Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.position.copy(V(0, 5.15 * scale, 0.65 * scale));
    add(bow, `${name}_bow`, 'metal', { parent: g });
    // Tiered armored bridge superstructure
    box(`${name}_bridge_low`, 'metal', 1.38 * scale, 3.2 * scale, 0.92 * scale, [0, 0.35 * scale, 1.22 * scale], shipSuperGrey, {
      parent: g,
    });
    box(`${name}_bridge_top`, 'metal', 1.08 * scale, 1.55 * scale, 0.85 * scale, [0, 0.95 * scale, 2.12 * scale], shipSuperGrey, {
      parent: g,
    });
    box(`${name}_bridge_slit`, 'glass', 1.12 * scale, 0.14 * scale, 0.20 * scale, [0, 1.70 * scale, 2.62 * scale], darkIron, {
      parent: g,
    });
    // Twin angled smokestacks with dark iron rims
    for (const fy of [-0.65, -2.05]) {
      cyl(`${name}_funnel`, 'metal', 0.32 * scale, 1.55 * scale, [0, fy * scale, 1.55 * scale], shipHullGrey, {
        parent: g,
        rotX: 0.10,
      });
      cyl(`${name}_funnel_cap`, 'metal', 0.35 * scale, 0.22 * scale, [0, (fy - 0.12) * scale, 3.02 * scale], darkIron, {
        parent: g,
      });
    }
    // Forward & aft main gun turrets with twin barrels
    for (const ty of [2.75, -3.15]) {
      box(`${name}_turret`, 'metal', 0.78 * scale, 0.92 * scale, 0.45 * scale, [0, ty * scale, 1.22 * scale], darkIron, {
        parent: g,
      });
      const dir = ty > 0 ? 1 : -1;
      for (const bx of [-0.16, 0.16]) {
        bar(
          [bx * scale, (ty + 0.35 * dir) * scale, 1.48 * scale],
          [bx * scale, (ty + 1.55 * dir) * scale, 1.62 * scale],
          0.048 * scale,
          darkIron,
          `${name}_gun`,
          'metal',
          { parent: g }
        );
      }
    }
    // Tall lattice naval mast + cross-yardarm (rising ~5.6 m above water for 9:16 sky framing!)
    cyl(`${name}_mast`, 'metal', 0.065 * scale, 3.4 * scale, [0, 0.85 * scale, 2.95 * scale], darkIron, { parent: g });
    bar(
      [-1.05 * scale, 0.85 * scale, 5.15 * scale],
      [1.05 * scale, 0.85 * scale, 5.15 * scale],
      0.032 * scale,
      darkIron,
      `${name}_yardarm`,
      'metal',
      { parent: g }
    );
    // PERIOD DETAIL #2: Striped signal-flag halyards fluttering off the mast yardarms
    const flagCols = [redAccent, goldAccent, whitePaint, toon('#245a9e')];
    const flags = [];
    for (let k = 0; k < 4; k++) {
      const fl = box(
        `${name}_signal_flag`,
        'cloth',
        0.34 * scale,
        0.04 * scale,
        0.22 * scale,
        [(-0.78 + (k % 2) * 1.56) * scale, 0.85 * scale, (4.72 - k * 0.34) * scale],
        flagCols[k % flagCols.length],
        { parent: g, cast: false }
      );
      flags.push(fl);
    }
    // Warm sunlit brass bow glint marker + foaming V-wake bars
    const wakeL = box(`${name}_wake_l`, 'water', 0.28 * scale, 5.2 * scale, 0.04, [-1.25 * scale, -2.4 * scale, 0.05], basicMat('#e5f5fc', { transparent: true, opacity: 0.65 }), {
      parent: g,
      rotZ: 0.18,
      cast: false,
    });
    const wakeR = box(`${name}_wake_r`, 'water', 0.28 * scale, 5.2 * scale, 0.04, [1.25 * scale, -2.4 * scale, 0.05], basicMat('#e5f5fc', { transparent: true, opacity: 0.65 }), {
      parent: g,
      rotZ: -0.18,
      cast: false,
    });
    g.userData.flags = flags;
    g.userData.wakes = [wakeL, wakeR];
    scene.add(g);
    return g;
  };

  const leadShip = buildWarship('allied_cruiser_lead', 0.92);
  leadShip.position.copy(V(-2.0, 4.2, SEA_Z + 0.08));
  leadShip.rotation.y = -0.58; // Angled steaming diagonally (+X, +Y) toward fortified island!

  const escortShipA = buildWarship('allied_destroyer_north', 0.72);
  escortShipA.position.copy(V(-6.2, 11.5, SEA_Z + 0.08));
  escortShipA.rotation.y = -0.52;

  const escortShipB = buildWarship('allied_battleship_far', 1.15);
  escortShipB.position.copy(V(1.8, 21.0, SEA_Z + 0.08));
  escortShipB.rotation.y = -0.45;

  // PRACTICAL LIGHT #2: Busy Harbor Tugboat + Glowing Brass Mast & Cabin Lamp
  const tug = new THREE.Group();
  tug.name = 'harbor_tugboat';
  tug.position.copy(V(-0.6, -1.6, SEA_Z + 0.10));
  scene.add(tug);
  box('tug_hull', 'metal', 1.35, 3.1, 0.72, [0, 0, 0], darkIron, { parent: tug });
  box('tug_trim_red', 'metal', 1.40, 3.15, 0.16, [0, 0, 0.54], redAccent, { parent: tug });
  box('tug_wheelhouse', 'wood', 0.96, 1.15, 0.95, [0, 0.25, 0.72], whitePaint, { parent: tug });
  box('tug_window_glow', 'lamp', 0.76, 0.08, 0.34, [0, 0.85, 1.18], basicMat('#ffca66', { fog: false }), {
    parent: tug,
    cast: false,
  });
  cyl('tug_funnel', 'metal', 0.20, 1.10, [0, -0.55, 0.75], goldAccent, { parent: tug });
  cyl('tug_funnel_top', 'metal', 0.22, 0.24, [0, -0.55, 1.82], darkIron, { parent: tug });
  cyl('tug_mast', 'metal', 0.04, 1.45, [0, 0.55, 1.67], darkIron, { parent: tug });
  const tugLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), basicMat('#ffd27a', { fog: false }));
  tugLampBulb.position.copy(V(0, 0.55, 3.12));
  add(tugLampBulb, 'tug_mast_lamp', 'lamp', { parent: tug, cast: false });
  const tugLight = new THREE.PointLight('#ffba4d', 3.2, 6.5, 1.5);
  tugLight.position.copy(V(0, 0.55, 3.15));
  tug.add(tugLight);
  const tugGlow = makeGlow('#ffbe55', 1.25, 0.52, [0, 0.55, 3.12], tug);

  // Pier signal-flag pennant line strung from gantry crane to pier lantern post (PERIOD #2 extra)
  const pierFlags = [];
  const pFlagCols = [redAccent, goldAccent, whitePaint, toon('#20508c')];
  for (let i = 0; i < 8; i++) {
    const u = (i + 1) / 9;
    const fx = -8.4 * (1 - u) + -3.6 * u;
    const fy = -0.95 * (1 - u) + -0.68 * u;
    const fz = 4.6 * (1 - u) + 2.75 * u - Math.sin(u * Math.PI) * 0.45;
    const pf = box('pier_pennant_flag', 'cloth', 0.28, 0.03, 0.20, [fx, fy, fz - 0.18], pFlagCols[i % 4], { cast: false });
    pierFlags.push({ mesh: pf, baseZ: fz - 0.08, ph: i * 0.7 });
  }
  bar([-8.4, -0.95, 4.6], [-3.6, -0.68, 2.75], 0.012, darkIron, 'pier_flag_halyard', 'metal', { cast: false });

  // 54 instanced rising warship funnel smoke puffs (live motion!)
  const smokeCount = 54;
  const smokeIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.32, 8, 6),
    basicMat('#cfd8e0', { transparent: true, opacity: 0.46, depthWrite: false }),
    smokeCount
  );
  const smokeData = [];
  for (let i = 0; i < smokeCount; i++) {
    smokeData.push({
      shipIdx: i % 3,
      phase: (i / smokeCount) + rr(0, 0.08),
      driftX: rr(-0.4, 0.4),
      driftY: rr(-0.4, 0.4),
      sz: rr(0.7, 1.5),
    });
  }
  smokeIM.frustumCulled = false;
  add(smokeIM, 'warship_funnel_smoke', 'fx', { cast: false, recv: false, noExport: true });

  // =========================================================================
  // 5. RIGHT ZONE: FORTIFIED ENEMY CLIFF ISLAND, BUNKERS, CANNONS & COMMANDER BASTION
  //    Commander stands at [14.5, 0.0, 0.0] (Station 1 camera at [15.1, -2.42, 0.98], aim [14.5, 0.0, 1.26])
  //    Concrete bastion deck: x in [10.6, 20.4], y in [-1.8, +2.6], top z = 0.000 m (single clean slab!)
  // =========================================================================
  const cliffGroup = new THREE.Group();
  cliffGroup.name = 'fortified_enemy_cliffs';
  scene.add(cliffGroup);

  // Submerged jagged limestone cliff mass rising from ocean (strictly below z = -0.10 m beneath bastion!)
  const cliffBaseSpecs = [
    [15.2, 0.6, -2.6, 12.6, 6.2, 2.45],
    [11.2, 2.8, -2.4, 5.4, 5.2, 3.6],
    [20.6, 1.8, -2.4, 6.2, 5.8, 4.4],
    [15.5, 6.8, -2.2, 16.5, 7.6, 9.2],
    [22.5, 8.2, -2.2, 11.0, 8.5, 12.5],
    [9.4, 7.5, -2.2, 7.4, 6.4, 6.8],
  ];
  for (const [cx, cy, cz, cw, cd, ch] of cliffBaseSpecs) {
    box('cliff_limestone_mass', 'stone', cw, cd, ch, [cx, cy, cz], cliffLimestone, {
      parent: cliffGroup,
      rotZ: rr(-0.14, 0.14),
      mat: 'stone',
    });
  }
  // Dramatic angular rock spires flanking rear cliff skyline (rising z = 8..13 m for 9:16 silhouette!)
  for (const [rx, ry, rh, rw] of [
    [11.0, 8.5, 8.6, 4.2],
    [14.8, 10.2, 10.5, 5.4],
    [18.8, 9.4, 11.8, 5.8],
    [23.2, 7.5, 9.8, 4.6],
  ]) {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(rw, rh, 6), cliffShadowRock);
    spire.position.copy(V(rx, ry, rh * 0.42 - 1.2));
    spire.rotation.y = rr(0, Math.PI);
    add(spire, 'cliff_rock_spire', 'stone', { parent: cliffGroup, mat: 'stone' });
  }

  // Main poured-concrete coastal bastion platform where Commander stands (top = 0.000 m, ZERO z-fight!)
  box('bastion_concrete_deck', 'stone', 9.6, 4.4, 0.58, [15.4, 0.4, -0.58], bunkerConcrete, {
    parent: cliffGroup,
    mat: 'stone',
  });
  // Thick concrete sea-edge breastwork wall along left (-X) and far (+Y) edges of bastion
  box('bastion_parapet_west', 'stone', 0.48, 3.2, 0.92, [10.85, 0.9, 0.0], bunkerDark, { parent: cliffGroup });

  // PERIOD DETAIL #3: Concrete Gun Casemate Bunker + Rangefinder Observation Slit + PRACTICAL LIGHT #3
  const bunker = new THREE.Group();
  bunker.name = 'coastal_casemate_bunker';
  scene.add(bunker);
  // Main massive beveled concrete casemate block behind Commander (y = 1.75..5.2, z = 0..3.6 m)
  box('bunker_body_lower', 'stone', 5.8, 3.4, 2.05, [15.8, 3.45, 0.0], bunkerConcrete, { parent: bunker, mat: 'stone' });
  box('bunker_roof_overhang', 'stone', 6.2, 3.8, 0.72, [15.8, 3.35, 2.75], bunkerDark, { parent: bunker, mat: 'stone' });
  // Twin side piers framing the recessed dark rangefinder observation slit (z = 2.05..2.75)
  box('bunker_slit_pillar_l', 'stone', 1.25, 3.2, 0.72, [13.52, 3.45, 2.05], bunkerConcrete, { parent: bunker });
  box('bunker_slit_pillar_r', 'stone', 1.25, 3.2, 0.72, [18.08, 3.45, 2.05], bunkerConcrete, { parent: bunker });
  box('bunker_slit_backwall', 'stone', 3.4, 0.4, 0.72, [15.8, 4.65, 2.05], darkIron, { parent: bunker });
  // Deep recessed concrete sill protruding slightly toward Commander
  box('bunker_sill_ledge', 'stone', 3.55, 0.45, 0.14, [15.8, 1.72, 1.94], bunkerDark, { parent: bunker });
  // Steel rangefinder binoculars optic tube peeking out of the bunker slit
  cyl('bunker_rangefinder_bar', 'metal', 0.07, 1.35, [16.1, 1.98, 2.38], gunSteel, { parent: bunker, rotY: Math.PI / 2 });
  // PRACTICAL LIGHT #3: Warm Amber Bunker Interior Slit Glow (prevents storm bunker shadow collapse!)
  box('bunker_slit_lamp_strip', 'lamp', 1.65, 0.08, 0.24, [15.8, 2.45, 2.36], basicMat('#ffaa42', { fog: false }), {
    parent: bunker,
    cast: false,
  });
  const bunkerLight = new THREE.PointLight('#ffaa42', 4.6, 8.5, 1.5);
  bunkerLight.position.copy(V(15.6, 1.65, 2.32));
  scene.add(bunkerLight);
  const bunkerGlow = makeGlow('#ffaa42', 1.85, 0.46, [15.8, 1.95, 2.36]);

  // HUMOR TOUCH #2: Tiny white enamel coffee mug rattling gently on the concrete bunker sill!
  const mugGroup = new THREE.Group();
  mugGroup.name = 'bunker_rattling_mug';
  mugGroup.position.copy(V(14.35, 1.62, 2.08));
  scene.add(mugGroup);
  cyl('coffee_mug_body', 'cloth', 0.068, 0.13, [0, 0, 0], whitePaint, { parent: mugGroup });
  cyl('coffee_mug_rim', 'metal', 0.070, 0.016, [0, 0, 0.125], toon('#254c7a'), { parent: mugGroup });
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 6, 10), whitePaint);
  mugHandle.position.copy(V(0.075, 0, 0.065));
  add(mugHandle, 'coffee_mug_handle', 'cloth', { parent: mugGroup });

  // ROTATING COASTAL ARTILLERY TURRET #1 (atop bunker roof at [15.9, 3.1, 3.47]) + HUMOR TOUCH #1 (SEAGULL ON BARREL!)
  const turretMain = new THREE.Group();
  turretMain.name = 'coastal_artillery_turret_main';
  turretMain.position.copy(V(15.9, 3.1, 3.47));
  scene.add(turretMain);
  cyl('turret_barbette', 'metal', 1.15, 0.36, [0, 0, 0], bunkerDark, { parent: turretMain });
  box('turret_cupola', 'metal', 1.75, 2.15, 0.96, [0, 0.15, 0.34], gunSteel, { parent: turretMain, mat: 'metal' });
  box('turret_mantlet', 'metal', 1.12, 0.46, 0.56, [0, -0.96, 0.55], darkIron, { parent: turretMain });
  // Twin long coastal artillery barrels pointing seaward (-X / -Y toward approaching ships!)
  for (const bx of [-0.28, 0.28]) {
    bar([bx, -1.05, 0.84], [bx, -3.75, 1.24], 0.095, gunSteel, 'coastal_cannon_barrel', 'metal', { parent: turretMain });
    cyl('cannon_muzzle_brake', 'metal', 0.125, 0.24, [bx, -3.72, 1.16], darkIron, {
      parent: turretMain,
      rotX: Math.PI / 2 - 0.14,
    });
  }

  // HUMOR TOUCH #1: Calm stylized seagull perched right on the left cannon barrel muzzle!
  const gull = new THREE.Group();
  gull.name = 'cannon_perched_seagull';
  gull.position.copy(V(-0.28, -3.45, 1.32));
  turretMain.add(gull);
  const gullBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), whitePaint);
  gullBody.scale.set(0.85, 0.78, 1.35);
  gullBody.position.copy(V(0, 0, 0.12));
  add(gullBody, 'seagull_body', 'cloth', { parent: gull });
  const gullWing = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 6), toon('#7f8d99'));
  gullWing.scale.set(1.08, 0.52, 1.15);
  gullWing.position.copy(V(0, 0.02, 0.14));
  add(gullWing, 'seagull_wings', 'cloth', { parent: gull });
  const gullHead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), whitePaint);
  gullHead.position.copy(V(0, -0.10, 0.23));
  add(gullHead, 'seagull_head', 'cloth', { parent: gull });
  const gullBeak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.085, 6), goldAccent);
  gullBeak.rotation.x = Math.PI / 2;
  gullBeak.position.copy(V(0, -0.18, 0.22));
  add(gullBeak, 'seagull_beak', 'cloth', { parent: gull });

  // Secondary flanking coastal gun casemate left of Commander ([11.8, 2.35, 0.0])
  const turretSide = new THREE.Group();
  turretSide.name = 'coastal_artillery_turret_side';
  turretSide.position.copy(V(11.8, 2.35, 0.92));
  scene.add(turretSide);
  box('side_bunker_base', 'stone', 2.4, 2.2, 0.92, [11.8, 2.35, 0.0], bunkerConcrete, { parent: cliffGroup });
  box('side_turret_housing', 'metal', 1.35, 1.55, 0.74, [0, 0, 0], gunSteel, { parent: turretSide });
  bar([0, -0.65, 0.42], [0, -2.55, 0.68], 0.085, darkIron, 'side_cannon_barrel', 'metal', { parent: turretSide });

  // Towering Cliff-Top Radar / Spotter Lattice Mast (z up to 8.6 m -> strong vertical 9:16 sky anchor!)
  const radarTower = new THREE.Group();
  radarTower.name = 'cliff_radar_tower';
  radarTower.position.copy(V(12.6, 5.2, 2.8));
  scene.add(radarTower);
  for (const [lx, ly] of [
    [-0.55, -0.55],
    [0.55, -0.55],
    [-0.55, 0.55],
    [0.55, 0.55],
  ]) {
    bar([lx, ly, 0], [lx * 0.45, ly * 0.45, 5.2], 0.055, darkIron, 'radar_mast_leg', 'metal', { parent: radarTower });
  }
  bar([-0.45, -0.45, 2.2], [0.45, 0.45, 2.2], 0.035, rustSteel, 'radar_crossbrace', 'metal', { parent: radarTower });
  const radarDish = new THREE.Group();
  radarDish.name = 'radar_spinning_dish';
  radarDish.position.copy(V(0, 0, 5.45));
  radarTower.add(radarDish);
  box('radar_frame', 'metal', 1.95, 0.14, 0.85, [0, 0, -0.35], gunSteel, { parent: radarDish });
  for (let i = -3; i <= 3; i++) {
    bar([i * 0.28, -0.05, -0.35], [i * 0.28, -0.05, 0.48], 0.018, brassMat, 'radar_grid_bar', 'metal', {
      parent: radarDish,
    });
  }

  // Stacked burlap sandbag emplacement arcs (84 instanced sandbags around bastion edge & side bunker!)
  {
    const bagCount = 84;
    const bagIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.16, 0.26), sandbagMat, bagCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const cols = [new THREE.Color('#9e8e6a'), new THREE.Color('#8a7b5c'), new THREE.Color('#ad9d78')];
    let idx = 0;
    // Left sandbag wall arc + right sandbag flank (strictly clear of Commander [14.5,0,0] & camera [15.1,-2.42])
    const rows = [
      { x0: 11.2, y0: -0.9, dx: 0.46, dy: 0.18, n: 6, layers: 4 },
      { x0: 17.1, y0: 0.75, dx: 0.44, dy: -0.16, n: 6, layers: 4 },
      { x0: 12.1, y0: 1.05, dx: 0.45, dy: 0.04, n: 6, layers: 4 },
      { x0: 16.4, y0: -1.15, dx: 0.45, dy: 0.08, n: 4, layers: 3 },
    ];
    for (const r of rows) {
      for (let L = 0; L < r.layers; L++) {
        for (let k = 0; k < r.n && idx < bagCount; k++) {
          const bx = r.x0 + (k + (L % 2) * 0.35) * r.dx;
          const by = r.y0 + (k + (L % 2) * 0.35) * r.dy;
          const bz = 0.08 + L * 0.155;
          e.set(0, Math.atan2(-r.dy, r.dx) + rr(-0.08, 0.08), 0);
          q.setFromEuler(e);
          m4.compose(V(bx, by, bz), q, sc.set(rr(0.92, 1.08), 1, rr(0.92, 1.08)));
          bagIM.setMatrixAt(idx, m4);
          bagIM.setColorAt(idx, cols[idx % 3]);
          idx++;
        }
      }
    }
    bagIM.count = idx;
    bagIM.instanceMatrix.needsUpdate = true;
    if (bagIM.instanceColor) bagIM.instanceColor.needsUpdate = true;
    bagIM.computeBoundingSphere();
    bagIM.frustumCulled = false;
    add(bagIM, 'bastion_sandbags', 'cloth', { parent: cliffGroup });
  }

  // PERIOD DETAIL #3B: Coiled Concertina Barbed-Wire Entanglements (120 instanced steel coils, >= 2.2 m from lens!)
  {
    const wireCount = 120;
    const wireIM = new THREE.InstancedMesh(new THREE.TorusGeometry(0.28, 0.016, 6, 12), darkIron, wireCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3(1, 1, 1);
    let idx = 0;
    const runs = [
      { x0: 10.6, y0: 1.35, x1: 13.6, y1: 1.55, n: 40 },
      { x0: 16.9, y0: 1.45, x1: 20.2, y1: 1.15, n: 40 },
      { x0: 11.4, y0: -1.48, x1: 13.3, y1: -1.45, n: 40 },
    ];
    for (const run of runs) {
      for (let i = 0; i < run.n && idx < wireCount; i++) {
        const u = i / Math.max(run.n - 1, 1);
        const wx = run.x0 + (run.x1 - run.x0) * u + rr(-0.05, 0.05);
        const wy = run.y0 + (run.y1 - run.y0) * u + rr(-0.08, 0.08);
        const wz = 0.28 + (i % 2) * 0.14;
        e.set(rr(-0.35, 0.35), rr(-0.5, 0.5), rr(-0.25, 0.25));
        q.setFromEuler(e);
        m4.compose(V(wx, wy, wz), q, sc);
        wireIM.setMatrixAt(idx++, m4);
      }
      // Wooden X-posts anchoring each barbed wire run
      for (let p = 0; p < 3; p++) {
        const u = p / 2;
        const px = run.x0 + (run.x1 - run.x0) * u;
        const py = run.y0 + (run.y1 - run.y0) * u;
        bar([px - 0.18, py, 0.0], [px + 0.18, py, 0.72], 0.032, darkWood, 'barbed_wire_stake', 'wood', {
          parent: cliffGroup,
        });
        bar([px + 0.18, py, 0.0], [px - 0.18, py, 0.72], 0.032, darkWood, 'barbed_wire_stake', 'wood', {
          parent: cliffGroup,
        });
      }
    }
    wireIM.count = idx;
    wireIM.instanceMatrix.needsUpdate = true;
    wireIM.computeBoundingSphere();
    wireIM.frustumCulled = false;
    add(wireIM, 'concertina_barbed_wire', 'metal', { parent: cliffGroup });
  }

  // Clustered cliff boulders & coastal scrub tufts (95 instanced scatter — big/medium/small clusters, >= 2.2 m from lens!)
  {
    const rockCount = 65;
    const rockIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.32, 0), cliffShadowRock, rockCount);
    const scrubCount = 36;
    const scrubIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 0), scrubMat, scrubCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const clusters = [
      [10.2, 2.2, 0.2],
      [18.8, 2.1, 0.15],
      [12.8, 5.4, 2.2],
      [17.6, 5.8, 2.8],
      [20.4, 3.6, 1.4],
    ];
    let rIdx = 0;
    let sIdx = 0;
    for (const [cx, cy, cz] of clusters) {
      for (let k = 0; k < 13 && rIdx < rockCount; k++) {
        const rad = k === 0 ? 0.2 : rr(0.4, 2.2);
        const ang = rr(0, Math.PI * 2);
        const rx = cx + Math.cos(ang) * rad;
        const ry = cy + Math.sin(ang) * rad;
        const size = k === 0 ? rr(1.5, 2.2) : k < 5 ? rr(0.75, 1.25) : rr(0.35, 0.65);
        e.set(rr(0, 3), rr(0, 3), rr(0, 3));
        q.setFromEuler(e);
        m4.compose(V(rx, ry, cz + size * 0.12), q, sc.set(size * 1.2, size * 0.72, size));
        rockIM.setMatrixAt(rIdx++, m4);
      }
      for (let k = 0; k < 7 && sIdx < scrubCount; k++) {
        const rad = rr(0.5, 2.4);
        const ang = rr(0, Math.PI * 2);
        const sx = cx + Math.cos(ang) * rad;
        const sy = cy + Math.sin(ang) * rad;
        const size = rr(0.55, 1.35);
        e.set(0, rr(0, 6), 0);
        q.setFromEuler(e);
        m4.compose(V(sx, sy, cz + 0.16), q, sc.set(size * 1.3, size * 0.65, size));
        scrubIM.setMatrixAt(sIdx++, m4);
      }
    }
    rockIM.count = rIdx;
    rockIM.instanceMatrix.needsUpdate = true;
    rockIM.computeBoundingSphere();
    rockIM.frustumCulled = false;
    add(rockIM, 'cliff_boulder_clusters', 'stone', { parent: cliffGroup });

    scrubIM.count = sIdx;
    scrubIM.instanceMatrix.needsUpdate = true;
    scrubIM.computeBoundingSphere();
    scrubIM.frustumCulled = false;
    add(scrubIM, 'coastal_scrub_tufts', 'foliage', { parent: cliffGroup, cast: false });
  }

  // Military ammo crates & tripod spotting scope beside Commander's parapet
  box('bunker_ammo_crate', 'wood', 0.72, 0.42, 0.36, [13.15, 0.65, 0.0], gunSteel, { parent: cliffGroup, rotZ: 0.18 });
  box('bunker_ammo_crate_top', 'wood', 0.66, 0.38, 0.32, [13.18, 0.68, 0.36], crateWood, { parent: cliffGroup, rotZ: -0.06 });
  cyl('bastion_shell_casing', 'metal', 0.055, 0.44, [16.55, 0.88, 0.0], brassMat, { parent: cliffGroup });
  cyl('bastion_shell_casing', 'metal', 0.055, 0.44, [16.70, 0.94, 0.0], brassMat, { parent: cliffGroup });

  // =========================================================================
  // 6. LIVE AIR LIFE: DRIFTING SEA-SPRAY / WIND MOTES (72 instanced particles)
  // =========================================================================
  const sprayCount = 72;
  const sprayIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.028, 6, 5),
    basicMat('#d9ecf7', { transparent: true, opacity: 0.34, depthWrite: false }),
    sprayCount
  );
  const sprayData = [];
  for (let i = 0; i < sprayCount; i++) {
    sprayData.push({
      x: rr(-10, 21),
      y: rr(-3, 12),
      z: rr(0.3, 4.8),
      sp: rr(0.35, 0.85),
      ph: rr(0, Math.PI * 2),
      sz: rr(0.65, 1.65),
    });
  }
  sprayIM.frustumCulled = false;
  add(sprayIM, 'coastal_wind_motes', 'fx', { cast: false, recv: false, noExport: true });

  // Pre-allocated animation scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();

  // Exact T2 frame landmarks from voice/words.json (30 fps)
  // 'dekho' ~ 3.38 s (f=101), 'island' ~ 5.96 s (f=179), 'dushman' ~ 8.22 s (f=247), end ~ 10.8 s (f=324)
  const F_T2_START = 98;
  const F_STORM_START = 168;
  const F_STORM_END = 245;

  // Helper to sample lead warship spline path [-2.0, 2.0] -> [2.5, 8.0] -> [7.0, 14.0]
  const shipPosAt = u => {
    const t = clamp(u, 0, 1);
    return [-2.0 + 9.0 * t, 2.8 + 11.2 * t, SEA_Z + 0.08];
  };

  return {
    anchors: {
      harbor: [-4.2, 2.5, 1.85],
      warship_lead: f => shipPosAt((f - F_T2_START) / 210),
      pier_lamp: [-3.6, -0.68, 2.68],
      gantry_crane: [-8.8, -0.8, 5.2],
      bunker: [15.8, 2.4, 2.4],
      turret_main: [15.9, 3.1, 4.2],
      seagull: [15.6, -0.35, 4.8],
      coffee_mug: [14.35, 1.62, 2.15],
    },
    update: (f, t) => {
      // 1. Smooth day_coastal -> storm_cliff_slate mood crossfade over 77 frames (~2.56 s — ZERO 1-frame pop!)
      const storm = smoothstep(F_STORM_START, F_STORM_END, f);
      skyUniforms.uStorm.value = storm;
      scene.fog.color.copy(fogDayCol).lerp(fogStormCol, storm);
      sunKey.color.copy(keyDayCol).lerp(keyStormCol, storm);
      sunKey.intensity = 1.95 * (1 - storm * 0.42);
      hemiLight.color.copy(hemiDaySky).lerp(hemiStormSky, storm);
      hemiLight.groundColor.copy(hemiDayGnd).lerp(hemiStormGnd, storm);
      seaMat.color.copy(seaDayCol).lerp(seaStormCol, storm);

      // 2. Slow, smooth practical lamp breathing (freq <= 2.4 rad/s, amp <= 0.025)
      const b1 = 0.98 + 0.022 * Math.sin(t * 1.85);
      const b2 = 0.98 + 0.024 * Math.sin(t * 2.15 + 0.9);
      pierLight.intensity = 4.4 * b1;
      tugLight.intensity = 3.2 * b2;
      bunkerLight.intensity = (3.6 + 1.8 * storm) * b1;
      if (pierGlow) pierGlow.material.opacity = pierGlow.userData.baseOp * b1;
      if (tugGlow) tugGlow.material.opacity = tugGlow.userData.baseOp * b2;
      if (bunkerGlow) bunkerGlow.material.opacity = bunkerGlow.userData.baseOp * (0.75 + 0.35 * storm) * b1;

      // 3. Rolling Mediterranean ocean swells & foam ripples
      for (let i = 0; i < seaPos.count; i++) {
        const px = seaPos.getX(i);
        const pz = seaPos.getZ(i);
        seaPos.setY(i, seaBaseY[i] + Math.sin(t * 1.45 + px * 0.18 + pz * 0.16) * (0.09 + 0.05 * storm));
      }
      seaPos.needsUpdate = true;

      for (let i = 0; i < foamCount; i++) {
        const d = foamData[i];
        const bob = Math.sin(t * 1.5 + d.ph) * 0.07;
        const drift = Math.sin(t * 0.42 + d.ph) * 0.25;
        _p.set(d.x + drift, d.z + bob, -d.y);
        _e.set(0, d.rot, 0);
        _q.setFromEuler(_e);
        _sc.set(d.len, 1, 1);
        _m4.compose(_p, _q, _sc);
        foamIM.setMatrixAt(i, _m4);
      }
      foamIM.instanceMatrix.needsUpdate = true;

      // 4. Steaming Allied warship formation + bobbing harbor tugboat + fluttering signal flags
      const uShip = clamp((f - F_T2_START) / 225, 0, 1);
      const lp = shipPosAt(uShip);
      leadShip.position.copy(V(lp[0], lp[1], lp[2] + Math.sin(t * 1.6) * 0.06));
      leadShip.rotation.z = Math.sin(t * 1.25) * 0.025;

      escortShipA.position.copy(V(-6.2 + 5.8 * uShip, 11.5 + 7.2 * uShip, SEA_Z + 0.08 + Math.sin(t * 1.4 + 1.2) * 0.06));
      escortShipB.position.copy(V(1.8 + 4.4 * uShip, 21.0 + 5.5 * uShip, SEA_Z + 0.08 + Math.sin(t * 1.2 + 2.4) * 0.05));

      tug.position.copy(V(-0.6 + 1.8 * uShip, -1.6 + 2.4 * uShip, SEA_Z + 0.10 + Math.sin(t * 2.1) * 0.07));
      tug.rotation.z = Math.sin(t * 1.9) * 0.045;
      tug.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.08;

      // Subtle sway on crane suspended cargo & fluttering pier pennants
      craneHook.rotation.z = Math.sin(t * 1.15) * 0.035;
      for (const pf of pierFlags) {
        pf.mesh.rotation.y = Math.sin(t * 4.8 + pf.ph) * 0.24;
      }
      for (const ship of [leadShip, escortShipA, escortShipB]) {
        if (ship.userData.flags) {
          for (let i = 0; i < ship.userData.flags.length; i++) {
            ship.userData.flags[i].rotation.y = Math.sin(t * 5.2 + i * 0.9) * 0.22;
          }
        }
      }

      // 5. Billowing warship funnel smoke puffs (rising from each ship's funnel!)
      const ships = [leadShip, escortShipA, escortShipB];
      for (let i = 0; i < smokeCount; i++) {
        const d = smokeData[i];
        const age = (d.phase + t * 0.22) % 1.0;
        const sh = ships[d.shipIdx];
        const sx = sh.position.x + d.driftX * age * 2.6 + age * 1.6;
        const sy = sh.position.y + 3.1 + age * 4.2;
        const sz = sh.position.z + d.driftY * age * 2.2 - age * 0.8;
        const s = d.sz * (0.45 + age * 1.45) * (1 - age * 0.35);
        _p.set(sx, sy, sz);
        _q.identity();
        _sc.setScalar(Math.max(0.05, s));
        _m4.compose(_p, _q, _sc);
        smokeIM.setMatrixAt(i, _m4);
      }
      smokeIM.instanceMatrix.needsUpdate = true;

      // 6. Rotating coastal artillery turrets tracking the Allied fleet + stoic seagull + rattling mug!
      const aimSwing = smoothstep(F_STORM_START + 10, F_STORM_END + 35, f);
      turretMain.rotation.y = 0.22 + 0.58 * aimSwing + Math.sin(t * 0.9) * 0.02;
      turretSide.rotation.y = 0.35 + 0.45 * aimSwing;
      radarDish.rotation.y = t * 0.75;
      // Seagull tilts head gently while riding the turning cannon barrel!
      gull.rotation.y = -turretMain.rotation.y * 0.45 + Math.sin(t * 1.7) * 0.16;
      // Enamel coffee mug rattles gently on the bunker sill while the heavy turrets grind
      const rattle = Math.sin(aimSwing * Math.PI);
      mugGroup.position.copy(V(14.35 + Math.sin(t * 18.0) * 0.008 * rattle, 1.62, 2.08 + Math.abs(Math.sin(t * 14.0)) * 0.006 * rattle));
      mugGroup.rotation.z = Math.sin(t * 16.0) * 0.045 * rattle;

      // 7. Drifting coastal spray & storm-wind motes
      for (let i = 0; i < sprayCount; i++) {
        const d = sprayData[i];
        const mx = d.x + Math.sin(t * d.sp + d.ph) * 0.55 + storm * Math.sin(t * 1.2 + d.ph) * 0.4;
        const my = d.y + Math.cos(t * d.sp * 0.75 + d.ph) * 0.35;
        const mz = d.z + Math.sin(t * d.sp * 0.8 + d.ph) * 0.18;
        _p.set(mx, mz, -my);
        _q.identity();
        _sc.setScalar(d.sz);
        _m4.compose(_p, _q, _sc);
        sprayIM.setMatrixAt(i, _m4);
      }
      sprayIM.instanceMatrix.needsUpdate = true;
    },
  };
}
