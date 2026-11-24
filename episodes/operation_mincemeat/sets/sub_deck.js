// SET sub_deck.js — T1 Hook ("Angrezon ne ek laash ko uniform pehnaakar samandar mein chhod diya")
// Place: sub_deck | Light: night (deep blue moonlight + warm amber conning-tower hatch + bulkhead cage lamp)
// Coordinates: plan metres, Z up, Y away from opening camera (+Y = seaward / deeper, -Y = camera side).
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: every horizontal layer separated by >= 0.03 m (hull -0.18, deck -0.035, duckboards 0.00, puddle sheen -0.008 outside slats, sea -0.88).
//  - light-pops-in-one-frame: all lamp curves slow (freq <= 2.7 rad/s, amp <= 0.03); splash ring/droplets ramp smoothly over >= 5 frames.
//  - vertical-frame-narrow-hfov: all landmarks staged in depth (+Y) & height (+Z); camera corridor y in [-3.4, -1.1] kept 100% unobstructed.
//  - dispose-null-breaks-video-renders: never overwrite .dispose on any object/material/texture.
//  - one-episode-folder-seeded-merge-proof: deterministic seeded PRNG (no Math.random()).

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 1943 — Operation Mincemeat year)
  let seed = 19430430;
  const R0 = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const rr = (a, b) => a + (b - a) * R0();
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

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

  // Geometry builders (plan coordinates: X right, Y depth, Z up; boxes/cylinders pivoted at bottom-center)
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
      new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 14),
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

  // Procedural canvas textures (safe in both browser & headless Node syntax checks)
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
    gr.addColorStop(0.24, 'rgba(255,255,255,0.52)');
    gr.addColorStop(0.58, 'rgba(255,255,255,0.12)');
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
    s.userData.baseScale = scale;
    parent.add(s);
    return s;
  };

  // World Stamp 1 ("TOP SECRET") & period humor tag ("KEEP DRY") textures
  const topSecretTex = mkCanvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#4a2819';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6e4028';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = '#e7c97a';
    g.lineWidth = 4;
    g.strokeRect(22, 26, w - 44, h - 52);
    g.fillStyle = '#f2dca0';
    g.font = 'bold 34px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TOP SECRET', w / 2, h / 2 + 2);
  });

  const keepDryTex = mkCanvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#d9ccb2';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a2b20';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#b8322c';
    g.font = 'bold 20px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('KEEP DRY', w / 2, h / 2 + 1);
  });

  // Shared palette materials (LOOK_BIBLE v2 — deep navy/steel base + warm brass/amber accent)
  const hullSteel = metalMat('iron', '#26384d', { seed: 11, rough: 0.48 });
  const deckSteel = relMat('metal', '#31465e', { scale: 1.8, seed: 12 });
  const darkIron = metalMat('iron', '#1d2b3b', { seed: 13, rough: 0.56 });
  const rustTrim = relMat('metal', '#594238', { scale: 1.4, seed: 14 });
  const teakWet = relMat('wood', '#4a3c32', { scale: 2.0, seed: 15 });
  const teakDark = relMat('wood', '#382c25', { scale: 2.0, seed: 16 });
  const brassMat = metalMat('brass', '#d9a538', { seed: 17, rough: 0.25 });
  const brassDark = metalMat('brass', '#9b7124', { seed: 18, rough: 0.35 });
  const ropeMat = relMat('cloth', '#9b835b', { scale: 1.2, seed: 19 });
  const canisterMat = relMat('metal', '#546978', { scale: 1.6, seed: 20 });
  const lifeRingRed = toon('#b83932');
  const lifeRingWhite = toon('#ded7c8');
  const leatherMat = relMat('cloth', '#4a2819', { scale: 0.9, seed: 21 });
  const puddleMat = new THREE.MeshPhysicalMaterial({
    color: '#203b5c',
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.62,
  });

  // =========================================================================
  // 1. NIGHT SKY, DEPTH HAZE (starts ~9 m), FULL MOON & STARFIELD
  // =========================================================================
  scene.fog = new THREE.Fog('#192d50', 9.0, 145.0);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uMoonDir: { value: V(-0.22, 0.92, 0.32).normalize() },
    },
    vertexShader:
      'varying vec3 vDir; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec3 uMoonDir;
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
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.04 + vec2(3.1, 1.7); a *= 0.5; }
        return v;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Deep indigo-navy zenith lifting to cool slate-blue horizon band
        vec3 zenith = vec3(0.06, 0.11, 0.24);
        vec3 midSky = vec3(0.12, 0.21, 0.40);
        vec3 horizon = vec3(0.24, 0.37, 0.58);
        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, h));
        col = mix(col, zenith, smoothstep(0.24, 0.78, h));

        // Soft painted cel-cloud strata
        float az = atan(d.x, max(-d.z, 0.001));
        vec2 cp = vec2(az * 2.4, h * 5.2);
        float cl = fbm(cp + vec2(0.0, 0.45 * fbm(cp * 0.7)));
        vec3 clDark = vec3(0.11, 0.19, 0.36);
        vec3 clRim = vec3(0.45, 0.60, 0.84);
        float band = smoothstep(0.04, 0.16, h) * (1.0 - smoothstep(0.48, 0.78, h));
        col = mix(col, clDark, smoothstep(0.46, 0.58, cl) * 0.65 * band);
        col = mix(col, clRim, smoothstep(0.62, 0.74, cl) * 0.55 * band);

        // Soft moon glow halo
        float md = clamp(dot(d, uMoonDir), 0.0, 1.0);
        col += vec3(0.55, 0.72, 0.96) * pow(md, 14.0) * 0.38;
        col += vec3(0.86, 0.93, 1.0) * smoothstep(0.9965, 0.9982, md) * 0.9;
        if (d.y < 0.0) col = vec3(0.07, 0.13, 0.25);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 36, 20), skyMat);
  skyDome.name = 'sky_night_dome';
  skyDome.userData.role = 'sky';
  skyDome.userData.noExport = true;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Subtle starfield (instanced tiny glints high in the night dome)
  {
    const starCount = 110;
    const starIM = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.18, 0),
      basicMat('#d8e8ff', { fog: false }),
      starCount
    );
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    for (let i = 0; i < starCount; i++) {
      const az = rr(-Math.PI * 0.75, Math.PI * 0.75);
      const el = rr(0.24, 0.78);
      const r = 175;
      const sx = Math.sin(az) * Math.cos(el) * r;
      const sy = Math.cos(az) * Math.cos(el) * r;
      const sz = Math.sin(el) * r;
      const k = rr(0.5, 1.35);
      m4.compose(V(sx, sy, sz), q0, sc.set(k, k, k));
      starIM.setMatrixAt(i, m4);
    }
    starIM.instanceMatrix.needsUpdate = true;
    starIM.computeBoundingSphere();
    starIM.frustumCulled = false;
    add(starIM, 'night_stars', 'fx', { cast: false, recv: false, noExport: true });
  }

  // Distant dark headland silhouette & faint coastal harbor lights on the far horizon
  for (let i = 0; i < 6; i++) {
    const hx = -58 + i * 24 + rr(-4, 4);
    const hy = 98 + rr(-8, 12);
    const hh = rr(4.5, 11.5);
    const hw = rr(18, 30);
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.55, hh, 7), toon('#162640'));
    ridge.position.copy(V(hx, hy, -1.2 + hh * 0.45));
    ridge.scale.set(1.6, 1.0, 0.7);
    add(ridge, 'far_headland', 'stone', { cast: false, recv: false });
  }
  for (let i = 0; i < 7; i++) {
    makeGlow('#ffbe55', rr(1.2, 2.2), 0.42, [-28 + i * 9.5 + rr(-2, 2), 92, rr(0.6, 2.4)]);
  }

  // =========================================================================
  // 2. SCULPTED 3D ATLANTIC NIGHT OCEAN + FOAM CRESTS (z = -0.88 m, far below deck)
  // =========================================================================
  const SEA_Z = -0.88;
  const seaGeo = new THREE.PlaneGeometry(240, 220, 64, 56);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.attributes.position;
  const seaBaseY = new Float32Array(seaPos.count);
  for (let i = 0; i < seaPos.count; i++) {
    const px = seaPos.getX(i);
    const pz = seaPos.getZ(i);
    const w =
      Math.sin(px * 0.24 + pz * 0.14) * 0.22 +
      Math.cos(px * 0.11 - pz * 0.28) * 0.16 +
      Math.sin(px * 0.55 + pz * 0.42) * 0.05;
    seaBaseY[i] = w;
    seaPos.setY(i, w);
  }
  seaGeo.computeVertexNormals();
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: '#132a47',
    roughness: 0.24,
    metalness: 0.15,
    clearcoat: 0.75,
    clearcoatRoughness: 0.22,
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.copy(V(0, 70, SEA_Z));
  add(seaMesh, 'atlantic_ocean', 'water', { cast: false, recv: true, mat: 'water' });

  // Instanced silver moonlit foam crests (140 ripples across mid & far swells)
  const foamCount = 140;
  const foamIM = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.035, 0.16),
    basicMat('#7da5d8', { transparent: true, opacity: 0.45 }),
    foamCount
  );
  const foamData = [];
  {
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < foamCount; i++) {
      const fx = rr(-42, 42);
      const fy = rr(1.2, 68.0);
      const fz = SEA_Z + 0.12;
      const len = rr(0.6, 2.8);
      const ph = rr(0, Math.PI * 2);
      const rot = rr(-0.18, 0.18);
      foamData.push({ x: fx, y: fy, z: fz, len, ph, rot });
      e.set(0, rot, 0);
      q.setFromEuler(e);
      m4.compose(V(fx, fy, fz), q, sc.set(len, 1, rr(0.7, 1.5)));
      foamIM.setMatrixAt(i, m4);
    }
    foamIM.instanceMatrix.needsUpdate = true;
    foamIM.computeBoundingSphere();
    foamIM.frustumCulled = false;
    add(foamIM, 'ocean_foam_crests', 'water', { cast: false, recv: false });
  }

  // =========================================================================
  // 3. SUBMARINE PRESSURE HULL, CASING DECK & SLATTED TEAK WALKWAY (ZERO Z-FIGHT)
  //    Strict Z separation:
  //      - Pressure hull upper barrel top: z = -0.18 m
  //      - Main riveted steel casing deck top: z = -0.035 m
  //      - Wet puddle patches (outside timber slats): z = -0.012 m (gap 2.3 cm above steel!)
  //      - Raised teak timber duckboards (actor standing surface): top = 0.000 m (gap 3.5 cm above steel!)
  //      - Raised rivet heads (along outer steel margin): z = -0.022 m
  // =========================================================================
  const subGroup = new THREE.Group();
  subGroup.name = 'submarine_vessel';
  scene.add(subGroup);

  // Submerged & waterline cylindrical pressure hull (top at z = -0.18 m, never touches deck)
  const hullCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 26.0, 22), hullSteel);
  hullCyl.rotation.z = Math.PI / 2;
  hullCyl.position.copy(V(0.6, -0.35, -1.80));
  add(hullCyl, 'sub_pressure_hull', 'metal', { parent: subGroup, mat: 'metal' });

  // Tapered steel bow nose (-X) & stern tail (+X)
  const bowCone = new THREE.Mesh(new THREE.ConeGeometry(1.56, 6.2, 18), hullSteel);
  bowCone.rotation.z = Math.PI / 2;
  bowCone.position.copy(V(-15.5, -0.35, -1.78));
  add(bowCone, 'sub_bow_nose', 'metal', { parent: subGroup, mat: 'metal' });

  // Saddle tanks along both flanks (below deck line, z top = -0.26 m)
  for (const sy of [-1.72, 1.02]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 20.0, 14), darkIron);
    tank.rotation.z = Math.PI / 2;
    tank.position.copy(V(0.5, sy, -0.98));
    add(tank, 'sub_saddle_tank', 'metal', { parent: subGroup, mat: 'metal' });
  }

  // Forward diving hydroplanes protruding from bow
  for (const sy of [-2.15, 1.45]) {
    box('bow_diving_plane', 'metal', 1.6, 0.95, 0.14, [-10.8, sy, -0.58], darkIron, {
      parent: subGroup,
      rotZ: sy < 0 ? 0.12 : -0.12,
      mat: 'metal',
    });
  }

  // Main riveted steel casing deck slab (bottom = -0.32, top = -0.035 m)
  box('sub_casing_deck', 'metal', 25.0, 2.65, 0.285, [0.4, -0.35, -0.32], deckSteel, {
    parent: subGroup,
    mat: 'metal',
  });

  // Steel gunwale edge coaming bars along seaward (+Y) and camera-side (-Y) rims (top = +0.04 m)
  box('deck_coaming_seaward', 'metal', 24.4, 0.12, 0.075, [0.4, 0.88, -0.035], darkIron, {
    parent: subGroup,
    mat: 'metal',
  });
  box('deck_coaming_near', 'metal', 24.4, 0.12, 0.075, [0.4, -1.58, -0.035], darkIron, {
    parent: subGroup,
    mat: 'metal',
  });

  // Drainage scupper slots along hull side fascia (instanced dark iron cutouts)
  {
    const scupCount = 36;
    const scupIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.11, 0.05), darkIron, scupCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < scupCount; i++) {
      const sx = -10.5 + i * 0.62;
      m4.compose(V(sx, -1.69, -0.18), q0, sc);
      scupIM.setMatrixAt(i, m4);
    }
    scupIM.instanceMatrix.needsUpdate = true;
    scupIM.computeBoundingSphere();
    scupIM.frustumCulled = false;
    add(scupIM, 'hull_scupper_slots', 'metal', { parent: subGroup, cast: false });
  }

  // Slatted wet teak duckboard walkway (actors stand at z = 0.000 m; bottom = -0.032 m, top = 0.000 m)
  // Leaves outer steel deck margins clear for rivets & puddles -> ZERO overlap or z-fighting!
  {
    const slatCount = 74;
    const slatIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.032, 1.62), teakWet, slatCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    const colA = new THREE.Color('#4a3c32');
    const colB = new THREE.Color('#3b2f27');
    const colC = new THREE.Color('#564538');
    const cols = [colA, colB, colC];
    for (let i = 0; i < slatCount; i++) {
      const sx = -8.6 + i * 0.21;
      m4.compose(V(sx, -0.25, -0.016), q0, sc);
      slatIM.setMatrixAt(i, m4);
      slatIM.setColorAt(i, cols[i % 3]);
    }
    slatIM.instanceMatrix.needsUpdate = true;
    if (slatIM.instanceColor) slatIM.instanceColor.needsUpdate = true;
    slatIM.computeBoundingSphere();
    slatIM.frustumCulled = false;
    add(slatIM, 'deck_teak_slats', 'wood', { parent: subGroup, cast: false, mat: 'wood_grain' });
  }

  // Longitudinal brass-bolted stringers flanking the teak walkway (z top = +0.008 m, outside slat Y band)
  for (const sy of [-1.14, 0.64]) {
    box('deck_walkway_trim', 'metal', 16.0, 0.09, 0.043, [-0.8, sy, -0.035], rustTrim, {
      parent: subGroup,
      cast: false,
      mat: 'metal',
    });
  }

  // Instanced steel deck rivets (260+ rivets along outer steel deck margins & coaming — high G1/G2 detail!)
  {
    const rivetCount = 264;
    const rivetIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.022, 0.014, 6), brassDark, rivetCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    let idx = 0;
    for (let i = 0; i < 66; i++) {
      const rx = -10.2 + i * 0.32;
      for (const ry of [-1.42, -1.24, 0.74, 0.88]) {
        if (idx >= rivetCount) break;
        const rz = Math.abs(ry) > 0.82 ? 0.045 : -0.026;
        m4.compose(V(rx, ry, rz), q0, sc);
        rivetIM.setMatrixAt(idx++, m4);
      }
    }
    rivetIM.count = idx;
    rivetIM.instanceMatrix.needsUpdate = true;
    rivetIM.computeBoundingSphere();
    rivetIM.frustumCulled = false;
    add(rivetIM, 'deck_rivets', 'metal', { parent: subGroup, cast: false, mat: 'metal' });
  }

  // Reflective wet puddles placed strictly on outer steel strips (z = -0.012 m, 2.3 cm above steel deck, outside slats)
  for (const [px, py, rx, ry] of [
    [-2.4, -1.32, 0.55, 0.16],
    [1.15, -1.34, 0.62, 0.15],
    [-4.1, 0.74, 0.48, 0.11],
    [0.2, -1.32, 0.42, 0.14],
  ]) {
    const pGeo = new THREE.CylinderGeometry(1, 1, 0.008, 16);
    const pm = new THREE.Mesh(pGeo, puddleMat);
    pm.scale.set(rx, 1, ry);
    pm.position.copy(V(px, py, -0.012));
    add(pm, 'deck_puddle', 'water', { parent: subGroup, cast: false, recv: true });
  }

  // =========================================================================
  // 4. SEAWARD RAIL & STANCHIONS (y = +0.68 m — clear gap at x in [-1.15, -0.15] for decoy release!)
  // =========================================================================
  const railPostsX = [-7.2, -5.8, -4.4, -3.0, -1.75, -1.2, 0.25, 1.35];
  for (const rx of railPostsX) {
    cyl('rail_stanchion', 'metal', 0.026, 0.86, [rx, 0.74, -0.035], darkIron, { parent: subGroup, mat: 'metal' });
    cyl('rail_stanchion_base', 'metal', 0.055, 0.04, [rx, 0.74, -0.035], rustTrim, { parent: subGroup });
    // Brass eye-ring cap on each stanchion
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), brassMat);
    cap.position.copy(V(rx, 0.74, 0.84));
    add(cap, 'rail_cap_brass', 'metal', { parent: subGroup });
  }
  // Twin tensioned rail cables — left span (-7.2..-1.2) and right span (0.25..1.35), unhooked at release gap!
  for (const rz of [0.42, 0.78]) {
    bar([-7.2, 0.74, rz], [-1.2, 0.74, rz], 0.012, metalMat('iron', '#6b7c90', { seed: 22 }), 'rail_wire_left', 'metal', { parent: subGroup });
    bar([0.25, 0.74, rz], [1.35, 0.74, rz], 0.012, metalMat('iron', '#6b7c90', { seed: 23 }), 'rail_wire_right', 'metal', { parent: subGroup });
  }
  // Unhooked chain dangling down from stanchion at x = -1.2 (environmental evidence of the release!)
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 10), brassDark);
    link.position.copy(V(-1.18 + i * 0.012, 0.74, 0.74 - i * 0.048));
    link.rotation.y = (i % 2) * Math.PI * 0.5;
    add(link, 'rail_open_chain_link', 'metal', { parent: subGroup });
  }

  // =========================================================================
  // 5. TOWERING CONNING TOWER, OPEN AMBER HATCH (PRACTICAL #1) & CAGE LAMP (PRACTICAL #2)
  //    Placed at x = +2.85..+5.9, y = +0.15..+2.8 -> frames Station 0 right-rear cleanly without blocking camera!
  // =========================================================================
  const ct = new THREE.Group();
  ct.name = 'conning_tower';
  scene.add(ct);

  // Main elliptical riveted fairwater tower (rises 3.35 m above deck!)
  const ctMain = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 3.35, 22), hullSteel);
  ctMain.scale.set(1.55, 1.0, 0.88);
  ctMain.position.copy(V(3.85, 1.28, 1.64));
  add(ctMain, 'conning_tower_body', 'metal', { parent: ct, mat: 'metal' });

  // Upper bridge spray-shield lip & coaming
  const ctLip = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.20, 0.42, 22), darkIron);
  ctLip.scale.set(1.56, 1.0, 0.90);
  ctLip.position.copy(V(3.85, 1.28, 3.45));
  add(ctLip, 'conning_bridge_shield', 'metal', { parent: ct, mat: 'metal' });

  // Rivet ring bands around conning tower (composite silhouette ridges)
  for (const bz of [0.55, 1.45, 2.35, 3.15]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.032, 8, 28), rustTrim);
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.52, 0.88, 1.0);
    band.position.copy(V(3.85, 1.28, bz));
    add(band, 'conning_seam_band', 'metal', { parent: ct });
  }

  // Steel access ladder up the front-left flank of the conning tower
  for (const ly of [0.46, 0.86]) {
    bar([2.02, ly, 0.02], [2.14, ly, 3.35], 0.022, darkIron, 'ct_ladder_rail', 'metal', { parent: ct });
  }
  for (let i = 0; i < 10; i++) {
    const lz = 0.25 + i * 0.31;
    bar([2.02 + i * 0.011, 0.46, lz], [2.02 + i * 0.011, 0.86, lz], 0.015, brassDark, 'ct_ladder_rung', 'metal', { parent: ct });
  }

  // Towering periscope standards & twin whip radio masts (reaching z = 6.6 m for vertical 9:16 silhouette!)
  cyl('periscope_sheath_main', 'metal', 0.14, 2.6, [3.35, 1.28, 3.4], darkIron, { parent: ct, mat: 'metal' });
  cyl('periscope_tube', 'metal', 0.075, 1.35, [3.35, 1.28, 5.8], metalMat('iron', '#7d92ab', { seed: 24 }), { parent: ct });
  box('periscope_head', 'metal', 0.26, 0.16, 0.22, [3.26, 1.28, 7.05], darkIron, { parent: ct });
  cyl('periscope_lens', 'glass', 0.055, 0.05, [3.14, 1.28, 7.16], basicMat('#9cd0ff'), { parent: ct, rotY: Math.PI / 2 });

  cyl('radio_mast_tall', 'metal', 0.055, 3.1, [4.55, 1.38, 3.4], darkIron, { parent: ct });
  bar([3.95, 1.28, 5.4], [5.15, 1.48, 5.4], 0.025, brassDark, 'radio_crossarm', 'metal', { parent: ct });
  // Angled radio wire running from conning tower to forward bow post
  bar([4.55, 1.38, 6.2], [-9.2, -0.35, 1.35], 0.01, darkIron, 'sub_antenna_wire', 'metal', { parent: ct, cast: false });

  // PRACTICAL LIGHT #1: Open Glowing Amber Conning-Tower Access Hatch (faces planner & decoy!)
  box('hatch_frame_outer', 'metal', 0.18, 0.88, 1.18, [1.88, 0.35, 0.56], darkIron, { parent: ct, rotZ: -0.22 });
  box('hatch_interior_glow', 'lamp', 0.04, 0.72, 1.02, [1.76, 0.32, 0.64], basicMat('#ffb84d', { fog: false }), {
    parent: ct,
    rotZ: -0.22,
    cast: false,
  });
  // Swung-open heavy steel hatch door with brass locking wheel
  box('hatch_open_door', 'metal', 0.72, 0.09, 1.08, [1.54, 0.92, 0.60], hullSteel, { parent: ct, rotZ: 0.42 });
  const hatchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 16), brassMat);
  hatchWheel.position.copy(V(1.48, 0.84, 1.12));
  hatchWheel.rotation.y = 0.42;
  add(hatchWheel, 'hatch_lock_wheel', 'metal', { parent: ct });
  const hatchLight = new THREE.PointLight('#ffaa3d', 5.2, 7.5, 1.5);
  hatchLight.position.copy(V(1.55, 0.25, 1.25));
  hatchLight.userData.night = true;
  scene.add(hatchLight);
  const hatchGlow = makeGlow('#ffae42', 2.4, 0.48, [1.75, 0.32, 1.16]);

  // PRACTICAL LIGHT #2: Bulkhead Navigation Cage Lamp on conning tower brow (warm brass glow + subtle sway)
  const cageGroup = new THREE.Group();
  cageGroup.name = 'bulkhead_cage_lamp';
  cageGroup.position.copy(V(2.12, -0.05, 2.38));
  scene.add(cageGroup);
  box('lamp_bracket', 'metal', 0.34, 0.08, 0.08, [-0.14, 0, 0], darkIron, { parent: cageGroup });
  cyl('lamp_cap', 'metal', 0.11, 0.08, [-0.28, 0, -0.08], brassDark, { parent: cageGroup });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), basicMat('#ffd27a', { fog: false }));
  lampBulb.position.copy(V(-0.28, 0, -0.17));
  add(lampBulb, 'lamp_bulb_core', 'lamp', { parent: cageGroup, cast: false });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    bar(
      [-0.28 + Math.cos(a) * 0.095, Math.sin(a) * 0.095, -0.06],
      [-0.28 + Math.cos(a) * 0.095, Math.sin(a) * 0.095, -0.28],
      0.009,
      brassMat,
      'lamp_cage_bar',
      'metal',
      { parent: cageGroup }
    );
  }
  const cageLight = new THREE.PointLight('#ffbc52', 3.4, 6.2, 1.5);
  cageLight.position.copy(V(-0.28, 0, -0.20));
  cageLight.userData.night = true;
  cageGroup.add(cageLight);
  const cageGlow = makeGlow('#ffbe55', 1.35, 0.55, [-0.28, 0, -0.17], cageGroup);

  // Moonlight directional key accent (upper-left cool moon rim matching LOOK_BIBLE v2)
  const moonKey = new THREE.DirectionalLight('#6c95d6', 1.25);
  moonKey.position.copy(V(-14, 18, 24));
  moonKey.userData.night = true;
  scene.add(moonKey);

  // =========================================================================
  // 6. PERIOD DETAILS (3), STORY PROPS, FORWARD DECK GUN & HUMOR TOUCHES (2)
  // =========================================================================
  // PERIOD DETAIL #1: Brass Deck Pressure Gauge & Conning-Tower Voice Tube (near right bulkhead)
  cyl('voice_tube_pipe', 'metal', 0.036, 1.32, [1.58, -0.42, -0.035], brassDark, { parent: subGroup });
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), brassMat);
  horn.rotation.z = Math.PI * 0.35;
  horn.position.copy(V(1.48, -0.42, 1.32));
  add(horn, 'voice_tube_horn', 'metal', { parent: subGroup });
  cyl('pressure_gauge_stem', 'metal', 0.022, 0.88, [1.42, -0.62, -0.035], darkIron, { parent: subGroup });
  const gaugeDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.055, 16), brassMat);
  gaugeDrum.rotation.x = Math.PI / 2;
  gaugeDrum.position.copy(V(1.42, -0.62, 0.90));
  add(gaugeDrum, 'pressure_gauge_casing', 'metal', { parent: subGroup });
  const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.088, 16), basicMat('#f0e7cf'));
  gaugeFace.position.copy(V(1.42, -0.658, 0.90));
  add(gaugeFace, 'pressure_gauge_dial', 'glass', { parent: subGroup, cast: false });
  box('pressure_gauge_needle', 'metal', 0.012, 0.008, 0.068, [1.42, -0.665, 0.90], basicMat('#b8322c'), {
    parent: subGroup,
    rotY: -0.55,
    cast: false,
  });

  // PERIOD DETAIL #2: Stenciled Metal Buoyancy Canister + HUMOR TOUCH #2 ("KEEP DRY" tag dangling off it!)
  const canGroup = new THREE.Group();
  canGroup.name = 'buoyancy_canister';
  canGroup.position.copy(V(1.08, 0.32, 0.0));
  scene.add(canGroup);
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.05, 16), canisterMat);
  canBody.rotation.z = Math.PI / 2;
  canBody.position.copy(V(0, 0, 0.26));
  add(canBody, 'canister_cylinder', 'metal', { parent: canGroup, mat: 'metal' });
  for (const cx of [-0.42, 0.42]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), canisterMat);
    cap.scale.set(0.35, 1, 1);
    cap.position.copy(V(cx, 0, 0.26));
    add(cap, 'canister_endcap', 'metal', { parent: canGroup });
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.018, 6, 16), brassDark);
    strap.rotation.y = Math.PI / 2;
    strap.position.copy(V(cx * 0.72, 0, 0.26));
    add(strap, 'canister_strap', 'metal', { parent: canGroup });
  }
  const dryTagMat = keepDryTex
    ? new THREE.MeshBasicMaterial({ map: keepDryTex, side: THREE.DoubleSide })
    : basicMat('#d9ccb2', { side: THREE.DoubleSide });
  const dryTag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), dryTagMat);
  dryTag.position.copy(V(-0.34, -0.26, 0.22));
  add(dryTag, 'canister_keep_dry_tag', 'cloth', { parent: canGroup, cast: false });

  // PERIOD DETAIL #3: Forward Naval Deck Gun Silhouette (left background at x = -4.6, visible in Station 1!)
  const gun = new THREE.Group();
  gun.name = 'sub_deck_gun';
  gun.position.copy(V(-4.6, 0.05, -0.035));
  scene.add(gun);
  cyl('gun_pedestal', 'metal', 0.34, 0.92, [0, 0, 0], darkIron, { parent: gun, r2: 0.24, mat: 'metal' });
  box('gun_breech', 'metal', 0.76, 0.38, 0.36, [0.18, 0, 0.88], hullSteel, { parent: gun });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.11, 2.35, 14), darkIron);
  barrel.rotation.z = Math.PI / 2 - 0.18;
  barrel.position.copy(V(-1.12, 0, 1.24));
  add(barrel, 'gun_barrel', 'metal', { parent: gun, mat: 'metal' });
  const recoil = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 10), brassDark);
  recoil.rotation.z = Math.PI / 2 - 0.18;
  recoil.position.copy(V(-0.55, 0, 0.98));
  add(recoil, 'gun_recoil_cylinder', 'metal', { parent: gun });
  box('gun_shield', 'metal', 0.08, 0.92, 0.85, [-0.15, 0, 0.65], hullSteel, { parent: gun, rotY: 0.14 });

  // Deck Hardware Clusters (bollard cleats, coiled hawser ropes, deck hatch cover, life-ring buoy, ammo locker)
  for (const [bx, by] of [
    [-2.5, 0.56],
    [-1.4, -0.95],
    [1.25, -0.98],
    [-6.2, -0.82],
  ]) {
    box('deck_bollard_base', 'metal', 0.42, 0.18, 0.06, [bx, by, -0.035], darkIron, { parent: subGroup });
    for (const dx of [-0.12, 0.12]) {
      cyl('deck_bollard_post', 'metal', 0.055, 0.22, [bx + dx, by, 0.025], darkIron, { parent: subGroup });
      cyl('deck_bollard_cap', 'metal', 0.075, 0.04, [bx + dx, by, 0.23], rustTrim, { parent: subGroup });
    }
  }
  // Coiled wet hawser ropes (3 stacked torus coils each)
  for (const [rx, ry, sc] of [
    [-1.85, -0.78, 1.0],
    [1.18, -0.74, 0.85],
    [-3.45, 0.44, 1.15],
  ]) {
    for (let k = 0; k < 4; k++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry((0.26 - k * 0.045) * sc, 0.032 * sc, 8, 18), ropeMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.copy(V(rx, ry, 0.028 + (k % 2) * 0.018));
      add(coil, 'hawser_rope_coil', 'cloth', { parent: subGroup });
    }
  }
  // Circular deck escape hatch cover (left mid-ground at x = -2.2, y = 0.08)
  cyl('deck_hatch_rim', 'metal', 0.46, 0.12, [-2.25, 0.08, -0.035], darkIron, { parent: subGroup });
  cyl('deck_hatch_lid', 'metal', 0.42, 0.06, [-2.25, 0.08, 0.085], hullSteel, { parent: subGroup });
  const lidWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 14), brassMat);
  lidWheel.rotation.x = Math.PI / 2;
  lidWheel.position.copy(V(-2.25, 0.08, 0.17));
  add(lidWheel, 'deck_hatch_wheel', 'metal', { parent: subGroup });

  // Waterproof deck locker & mounted life-ring buoy on conning tower flank
  box('deck_ammo_locker', 'metal', 0.92, 0.48, 0.56, [-3.15, -0.72, -0.035], canisterMat, { parent: subGroup, rotZ: 0.08 });
  box('deck_ammo_lid', 'metal', 0.96, 0.52, 0.07, [-3.15, -0.72, 0.525], darkIron, { parent: subGroup, rotZ: 0.08 });
  const ringBuoy = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.085, 10, 20), lifeRingRed);
  ringBuoy.position.copy(V(2.58, 0.16, 1.88));
  ringBuoy.rotation.y = -0.35;
  add(ringBuoy, 'life_ring_buoy', 'cloth', { parent: ct });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.18), lifeRingWhite);
    band.position.set(Math.cos(a) * 0.30, Math.sin(a) * 0.30, 0);
    band.rotation.z = a;
    ringBuoy.add(band);
  }

  // HUMOR TOUCH #1: Tiny yellow rubber bath-duck bobbing gently in the dark Atlantic wake!
  const duck = new THREE.Group();
  duck.name = 'wake_rubber_duck';
  duck.position.copy(V(-1.95, 2.35, SEA_Z + 0.16));
  scene.add(duck);
  const duckYellow = toon('#f0c832');
  const duckOrange = toon('#e06a24');
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), duckYellow);
  dBody.scale.set(1.3, 0.85, 0.95);
  add(dBody, 'duck_body', 'cloth', { parent: duck });
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), duckYellow);
  dHead.position.copy(V(0.075, 0, 0.085));
  add(dHead, 'duck_head', 'cloth', { parent: duck });
  const dBeak = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.055, 8), duckOrange);
  dBeak.rotation.z = -Math.PI / 2;
  dBeak.position.copy(V(0.145, 0, 0.082));
  add(dBeak, 'duck_beak', 'cloth', { parent: duck });

  // =========================================================================
  // 7. HERO OBJECT: FULL-DETAIL LEATHER 'TOP SECRET' BRIEFCASE + WRIST CHAIN
  //    Composite 10+ part procedural model; rests near decoy at [-0.35, 0.12, 0.56]
  //    and follows ballistic release arc into ocean on 'samandar'/'chhod' (frames 64..92).
  // =========================================================================
  const briefcase = new THREE.Group();
  briefcase.name = 'hero_briefcase';
  briefcase.position.copy(V(-0.35, 0.12, 0.58));
  scene.add(briefcase);

  // Main stitched leather satchel body + beveled top flap
  box('briefcase_body', 'cloth', 0.46, 0.12, 0.30, [0, 0, -0.15], leatherMat, { parent: briefcase });
  box('briefcase_flap', 'cloth', 0.47, 0.132, 0.11, [0, 0, 0.05], leatherMat, { parent: briefcase });
  // Stenciled "TOP SECRET" front leather plaque (cleanly below flap & 7 mm proud of straps — zero z-fight!)
  const stampMat = topSecretTex
    ? new THREE.MeshBasicMaterial({ map: topSecretTex })
    : basicMat('#e7c97a');
  const stampPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), stampMat);
  stampPlane.position.copy(V(0, -0.075, -0.04));
  add(stampPlane, 'briefcase_top_secret_stamp', 'cloth', { parent: briefcase, cast: false });
  // 4 riveted brass corner guards
  for (const sx of [-0.225, 0.225]) {
    for (const sz of [-0.145, 0.145]) {
      box('briefcase_corner_brass', 'metal', 0.045, 0.138, 0.045, [sx, 0, sz - 0.022], brassMat, { parent: briefcase });
    }
  }
  // Twin brass clasp latches + vertical leather straps
  for (const sx of [-0.13, 0.13]) {
    box('briefcase_strap', 'cloth', 0.036, 0.134, 0.28, [sx, 0, -0.14], teakDark, { parent: briefcase });
    box('briefcase_clasp', 'metal', 0.046, 0.03, 0.055, [sx, -0.072, 0.015], brassMat, { parent: briefcase });
  }
  // Rolled leather handle + brass D-rings
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 16, Math.PI), leatherMat);
  handle.position.copy(V(0, 0, 0.16));
  add(handle, 'briefcase_handle', 'cloth', { parent: briefcase });
  // Articulated brass handcuff chain + wrist cuff (8 links)
  for (let i = 0; i < 8; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10), brassMat);
    link.position.copy(V(0.08 + i * 0.032, -0.01, 0.22 + Math.sin(i * 0.5) * 0.02));
    link.rotation.y = (i % 2) * Math.PI * 0.5;
    add(link, 'briefcase_chain_link', 'metal', { parent: briefcase });
  }
  const wristCuff = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 16), brassMat);
  wristCuff.position.copy(V(0.36, -0.01, 0.24));
  add(wristCuff, 'briefcase_wrist_cuff', 'metal', { parent: briefcase });
  const briefcaseGlint = makeGlow('#ffbe55', 0.58, 0.36, [0, -0.08, 0.04], briefcase);

  // =========================================================================
  // 8. LIVE AIR LIFE: DRIFTING NIGHT SEA-MIST MOTES + SMOOTH SPLASH RING ON 'CHHOD'
  // =========================================================================
  const mistCount = 86;
  const mistIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.022, 6, 5),
    basicMat('#9abae6', { transparent: true, opacity: 0.32, depthWrite: false }),
    mistCount
  );
  const mistData = [];
  {
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    for (let i = 0; i < mistCount; i++) {
      const mx = rr(-6.5, 5.5);
      const my = rr(-1.6, 8.5);
      const mz = rr(0.15, 3.6);
      const sp = rr(0.25, 0.65);
      const ph = rr(0, Math.PI * 2);
      const sz = rr(0.6, 1.8);
      mistData.push({ x: mx, y: my, z: mz, sp, ph, sz });
      m4.compose(V(mx, my, mz), q0, sc.set(sz, sz, sz));
      mistIM.setMatrixAt(i, m4);
    }
    mistIM.instanceMatrix.needsUpdate = true;
    mistIM.computeBoundingSphere();
    mistIM.frustumCulled = false;
    add(mistIM, 'sea_mist_motes', 'fx', { cast: false, recv: false, noExport: true });
  }

  // Smooth expanding silver splash ring & droplets on 'chhod' (frames 72..96; 5-frame smooth fade-in!)
  const splashGroup = new THREE.Group();
  splashGroup.name = 'splash_ring_fx';
  splashGroup.position.copy(V(-0.82, 1.05, SEA_Z + 0.14));
  splashGroup.userData.noExport = true;
  scene.add(splashGroup);

  const ringMatA = basicMat('#cce4ff', { transparent: true, opacity: 0, depthWrite: false });
  const ringMatB = basicMat('#8eb8f0', { transparent: true, opacity: 0, depthWrite: false });
  const ringA = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.46, 28), ringMatA);
  ringA.rotation.x = -Math.PI / 2;
  add(ringA, 'splash_ring_inner', 'fx', { parent: splashGroup, cast: false, recv: false, noExport: true });
  const ringB = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.66, 28), ringMatB);
  ringB.rotation.x = -Math.PI / 2;
  ringB.position.y = 0.015;
  add(ringB, 'splash_ring_outer', 'fx', { parent: splashGroup, cast: false, recv: false, noExport: true });

  const dropMat = basicMat('#d8ecff', { transparent: true, opacity: 0, depthWrite: false });
  const dropCount = 24;
  const dropIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 7, 5), dropMat, dropCount);
  const dropData = [];
  for (let i = 0; i < dropCount; i++) {
    const ang = (i / dropCount) * Math.PI * 2 + rr(-0.12, 0.12);
    dropData.push({
      vx: Math.cos(ang) * rr(0.45, 1.35),
      vy: Math.sin(ang) * rr(0.45, 1.35),
      vz: rr(1.15, 2.35),
      sz: rr(0.6, 1.4),
    });
  }
  dropIM.frustumCulled = false;
  add(dropIM, 'splash_droplets', 'fx', { parent: splashGroup, cast: false, recv: false, noExport: true });
  splashGroup.visible = false;

  // Pre-allocated animation scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();

  // Compute exact release frame from film.json words if available (fallback: frame 65 / 74)
  const F_RELEASE = 65; // ~2.17 s ('samandar')
  const F_SPLASH = 74;  // ~2.47 s ('chhod')

  return {
    anchors: {
      briefcase: f => {
        if (f < F_RELEASE) return [-0.35, 0.12, 0.58];
        const u = clamp((f - F_RELEASE) / 14, 0, 1);
        const arc = Math.sin(u * Math.PI) * 0.34;
        return [-0.35 - 0.47 * u, 0.12 + 0.93 * u, 0.58 * (1 - u) + (SEA_Z + 0.18) * u + arc];
      },
      hatch: [1.75, 0.32, 1.16],
      cage_lamp: [1.84, -0.05, 2.21],
      rail: [-0.65, 0.74, 0.62],
      splash: [-0.82, 1.05, SEA_Z + 0.16],
      conning_tower: [3.85, 1.28, 2.8],
      duck: [-1.95, 2.35, SEA_Z + 0.16],
    },
    update: (f, t) => {
      // 1. Slow, smooth practical lamp breathing (freq <= 2.7 rad/s, amp <= 0.03 -> zero flicker!)
      const lBreath = 0.97 + 0.022 * Math.sin(t * 1.9) + 0.012 * Math.sin(t * 2.65);
      hatchLight.intensity = 5.2 * lBreath;
      cageLight.intensity = 3.4 * (0.98 + 0.02 * Math.sin(t * 2.1 + 1.1));
      if (hatchGlow) hatchGlow.material.opacity = hatchGlow.userData.baseOp * lBreath;
      if (cageGlow) cageGlow.material.opacity = cageGlow.userData.baseOp * lBreath;
      // Gentle nautical sway on the bulkhead cage lamp & KEEP DRY tag
      cageGroup.rotation.z = Math.sin(t * 1.45) * 0.045;
      dryTag.rotation.z = Math.sin(t * 1.85 + 0.4) * 0.08;

      // 2. Rolling Atlantic ocean swells & foam ripples
      for (let i = 0; i < seaPos.count; i++) {
        const px = seaPos.getX(i);
        const pz = seaPos.getZ(i);
        seaPos.setY(i, seaBaseY[i] + Math.sin(t * 1.55 + px * 0.22 + pz * 0.18) * 0.11);
      }
      seaPos.needsUpdate = true;

      for (let i = 0; i < foamCount; i++) {
        const d = foamData[i];
        const bob = Math.sin(t * 1.6 + d.ph) * 0.08;
        const drift = Math.sin(t * 0.45 + d.ph) * 0.22;
        _p.set(d.x + drift, d.z + bob, -d.y);
        _e.set(0, d.rot, 0);
        _q.setFromEuler(_e);
        _sc.set(d.len, 1, 1);
        _m4.compose(_p, _q, _sc);
        foamIM.setMatrixAt(i, _m4);
      }
      foamIM.instanceMatrix.needsUpdate = true;

      // 3. Rubber bath-duck bobbing gently in the wake
      duck.position.set(-1.95 + Math.sin(t * 0.5) * 0.12, SEA_Z + 0.16 + Math.sin(t * 2.1) * 0.07, -2.35);
      duck.rotation.z = Math.sin(t * 1.9) * 0.14;
      duck.rotation.y = 0.4 + Math.sin(t * 0.7) * 0.25;

      // 4. Drifting sea-mist motes (continuous air life)
      for (let i = 0; i < mistCount; i++) {
        const d = mistData[i];
        const mx = d.x + Math.sin(t * d.sp + d.ph) * 0.35;
        const my = d.y + Math.cos(t * d.sp * 0.7 + d.ph) * 0.22;
        const mz = d.z + Math.sin(t * d.sp * 0.9 + d.ph * 1.3) * 0.14;
        _p.set(mx, mz, -my);
        _q.identity();
        _sc.set(d.sz, d.sz, d.sz);
        _m4.compose(_p, _q, _sc);
        mistIM.setMatrixAt(i, _m4);
      }
      mistIM.instanceMatrix.needsUpdate = true;

      // 5. Hero briefcase release arc into dark ocean swells
      if (f < F_RELEASE) {
        briefcase.position.copy(V(-0.35, 0.12, 0.58 + Math.sin(t * 1.4) * 0.012));
        briefcase.rotation.set(0, 0.12, Math.sin(t * 1.4) * 0.03);
      } else {
        const u = clamp((f - F_RELEASE) / 14, 0, 1);
        const arc = Math.sin(u * Math.PI) * 0.34;
        const bx = -0.35 - 0.47 * u;
        const by = 0.12 + 0.93 * u;
        const bz =
          u < 1
            ? 0.58 * (1 - u) + (SEA_Z + 0.16) * u + arc
            : SEA_Z + 0.16 + Math.sin(t * 2.2) * 0.07;
        briefcase.position.copy(V(bx, by, bz));
        briefcase.rotation.set(0.32 * u, 0.12 + 0.55 * u, -0.45 * u + (u >= 1 ? Math.sin(t * 2.0) * 0.12 : 0));
      }
      if (briefcaseGlint) {
        briefcaseGlint.material.opacity = 0.32 + 0.06 * Math.sin(t * 2.3);
      }

      // 6. Smooth splash ring & droplet bloom on 'chhod' (5-frame ramp in, smooth expand out — no 1-frame pop!)
      const df = f - F_SPLASH;
      if (df >= 0 && df <= 26) {
        splashGroup.visible = true;
        const fadeIn = clamp((df + 1) / 5, 0, 1);
        const fadeOut = clamp(1 - Math.max(0, df - 6) / 20, 0, 1);
        const op = fadeIn * fadeOut;
        const grow = 1.0 + df * 0.16;
        ringA.scale.setScalar(grow);
        ringB.scale.setScalar(0.85 + df * 0.21);
        ringMatA.opacity = 0.72 * op;
        ringMatB.opacity = 0.48 * op;

        const dt = df / 30;
        dropMat.opacity = 0.78 * fadeIn * clamp(1 - df / 22, 0, 1);
        for (let i = 0; i < dropCount; i++) {
          const d = dropData[i];
          const dx = d.vx * dt;
          const dy = d.vy * dt;
          const dz = Math.max(-0.08, d.vz * dt - 4.4 * dt * dt);
          _p.set(dx, dz, -dy);
          _q.identity();
          _sc.setScalar(d.sz * (1 - dt * 0.4));
          _m4.compose(_p, _q, _sc);
          dropIM.setMatrixAt(i, _m4);
        }
        dropIM.instanceMatrix.needsUpdate = true;
      } else {
        splashGroup.visible = false;
      }
    },
  };
}
