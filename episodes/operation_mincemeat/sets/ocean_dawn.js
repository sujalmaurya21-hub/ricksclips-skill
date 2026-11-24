// SET ocean_dawn.js — T4 Ocean Dawn ("...laash samandar mein chhod di. Dekhne waale ko lagna chahiye tha ki yeh officer ek plane crash... Ek machhuaare ko laash mili. Briefcase khula!")
// Place: ocean_dawn | Light: night (moonlit Atlantic swell) -> smooth time_pass golden-rose Andalusian dawn on 'machhuaare'
// Coordinates: plan metres, Z up, +Y away from camera, -Y toward camera corridor.
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: ocean SEA_Z = -0.34 m, skiff outer hull <= -0.10 m, bilge -0.055 m, raised wood deck slats 0.000 m (fisherman standing surface), briefcase bench top 0.715 m, briefcase base 0.725 m, decals >= 0.008 m proud.
//  - light-pops-in-one-frame: night -> golden dawn crossfades smoothly over 60 frames (2.0 s); practical lamps breathe slowly (freq <= 2.3 rad/s, amp <= 0.024).
//  - vertical-frame-narrow-hfov: tall submarine conning tower (z=3.8 m), diving twin-engine courier plane across moon disc (z=2.5..6.8 m), distant whitewashed Andalusian lighthouse (z=11.5 m), and tall skiff bow lantern fill 9:16; camera corridor y in [-8.0, -1.2] kept 100% clear.
//  - dispose-null-breaks-video-renders: never overwrite .dispose; headless-safe canvas textures; deterministic seeded PRNG.

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 194304304 — Huelva dawn discovery, April 30 1943)
  let seed = 194304304;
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
    gr.addColorStop(0.60, 'rgba(255,255,255,0.10)');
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

  // World Stamp 1: TOP SECRET (outer leather flap + inner invasion letter!)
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

  const innerPaperTex = mkCanvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#f4ead2';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c93832';
    g.lineWidth = 6;
    g.strokeRect(26, 20, w - 52, 48);
    g.fillStyle = '#c93832';
    g.font = 'bold 30px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TOP SECRET', w / 2, 46);
    g.fillStyle = '#3a342c';
    for (let y = 88; y < 168; y += 18) g.fillRect(28, y, w - 56, 5);
  });

  // Stray theatre ticket stub (callback to Room 13!)
  const ticketTex = mkCanvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#e8c45e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#b8322c';
    for (let x = 0; x < w; x += 20) {
      g.fillRect(x, 0, 10, 12);
      g.fillRect(x, h - 12, 10, 12);
    }
  });

  // Shared LOOK_BIBLE v2 palette materials
  const subHullSteel = metalMat('iron', '#25374c', { seed: 71, rough: 0.46 });
  const darkIron = metalMat('iron', '#1d2938', { seed: 72, rough: 0.56 });
  const planeAlloy = metalMat('iron', '#52687d', { seed: 73, rough: 0.36 });
  const planeDark = metalMat('iron', '#334354', { seed: 74, rough: 0.45 });
  const skiffBlue = relMat('wood', '#3b6482', { scale: 1.8, seed: 75 });
  const skiffTimber = relMat('wood', '#7a5738', { scale: 1.8, seed: 76 });
  const skiffDarkWood = relMat('wood', '#4f3825', { scale: 1.8, seed: 77 });
  const terracottaMat = relMat('stone', '#ba5a36', { scale: 1.5, seed: 78 });
  const corkMat = relMat('wood', '#c99c63', { scale: 1.4, seed: 79 });
  const netRopeMat = relMat('cloth', '#99825c', { scale: 1.2, seed: 80 });
  const brassMat = metalMat('brass', '#e2ae3b', { seed: 81, rough: 0.22 });
  const brassDark = metalMat('brass', '#9b7124', { seed: 82, rough: 0.34 });
  const leatherMat = relMat('cloth', '#4a2819', { scale: 0.9, seed: 83 });
  const whiteStucco = relMat('stone', '#f0e7d6', { scale: 1.6, seed: 84 });
  const cliffRock = relMat('stone', '#78685c', { scale: 2.0, seed: 85 });
  const redStripe = toon('#c93832');

  // =========================================================================
  // 1. PAINTED NIGHT -> GOLDEN-ROSE ANDALUSIAN DAWN SKY DOME + STARFIELD
  //    Smooth time_pass morph over 60 frames (2.0 s) — ZERO 1-frame pops!
  //    Atmospheric haze starts at 11.0 m (G7 >= 6.22 night / >= 12.08 dawn!)
  // =========================================================================
  const fogNightCol = new THREE.Color('#182b4d');
  const fogDawnCol = new THREE.Color('#e09e78');
  scene.fog = new THREE.Fog(fogNightCol.clone(), 11.0, 155.0);

  const skyUniforms = {
    uDawn: { value: 0.0 },
    uMoonDir: { value: V(0.02, 0.90, 0.43).normalize() },
    uSunDir: { value: V(0.28, 0.93, 0.24).normalize() },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader:
      'varying vec3 vDir; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform float uDawn;
      uniform vec3 uMoonDir;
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
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(2.3, 1.7); a *= 0.5; }
        return v;
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        // Deep moonlit Atlantic night sky
        vec3 nZen = vec3(0.06, 0.11, 0.25);
        vec3 nMid = vec3(0.12, 0.22, 0.42);
        vec3 nHor = vec3(0.23, 0.36, 0.58);
        vec3 nCol = mix(nHor, nMid, smoothstep(0.0, 0.28, h));
        nCol = mix(nCol, nZen, smoothstep(0.25, 0.78, h));

        // Warm apricot-rose Andalusian sunrise sky
        vec3 dZen = vec3(0.26, 0.34, 0.58);
        vec3 dMid = vec3(0.76, 0.48, 0.50);
        vec3 dHor = vec3(0.99, 0.74, 0.48);
        vec3 dCol = mix(dHor, dMid, smoothstep(0.0, 0.30, h));
        dCol = mix(dCol, dZen, smoothstep(0.26, 0.76, h));

        vec3 col = mix(nCol, dCol, uDawn);

        // Painted cel cloudbanks catching silver moonlight -> golden-rose dawn rim
        float az = atan(d.x, max(-d.z, 0.001));
        vec2 cp = vec2(az * 2.3, h * 4.9);
        float cl = fbm(cp + vec2(0.0, 0.42 * fbm(cp * 0.72)));
        float band = smoothstep(0.04, 0.15, h) * (1.0 - smoothstep(0.50, 0.82, h));
        vec3 clDark = mix(vec3(0.11, 0.19, 0.36), vec3(0.54, 0.36, 0.46), uDawn);
        vec3 clRim = mix(vec3(0.52, 0.68, 0.90), vec3(1.0, 0.82, 0.56), uDawn);
        col = mix(col, clDark, smoothstep(0.45, 0.58, cl) * 0.66 * band);
        col = mix(col, clRim, smoothstep(0.58, 0.72, cl) * 0.72 * band);

        // Bright moon disc for plane silhouette dive (fades cleanly as dawn rises)
        float md = clamp(dot(d, uMoonDir), 0.0, 1.0);
        col += vec3(0.58, 0.76, 1.0) * pow(md, 10.0) * 0.45 * (1.0 - uDawn * 0.88);
        col += vec3(0.92, 0.96, 1.0) * smoothstep(0.992, 0.9955, md) * 0.95 * (1.0 - uDawn * 0.92);

        // Low golden Spanish sunrise glow (rises smoothly with uDawn)
        float sd = clamp(dot(d, uSunDir), 0.0, 1.0);
        col += vec3(1.0, 0.72, 0.38) * pow(sd, 8.0) * 0.55 * uDawn;
        col += vec3(1.0, 0.92, 0.72) * smoothstep(0.993, 0.997, sd) * 0.95 * uDawn;

        if (d.y < 0.0) col = mix(vec3(0.07, 0.14, 0.27), vec3(0.42, 0.36, 0.38), uDawn);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 36, 20), skyMat);
  skyDome.name = 'sky_night_to_dawn_dome';
  skyDome.userData.role = 'sky';
  skyDome.userData.noExport = true;
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // 130 instanced night stars (fade smoothly out as dawn rises)
  const starMat = basicMat('#dceaff', { transparent: true, opacity: 0.9, fog: false });
  {
    const starCount = 130;
    const starIM = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.18, 0), starMat, starCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    for (let i = 0; i < starCount; i++) {
      const az = rr(-Math.PI * 0.78, Math.PI * 0.78);
      const el = rr(0.22, 0.78);
      const r = 180;
      const sx = Math.sin(az) * Math.cos(el) * r;
      const sy = Math.cos(az) * Math.cos(el) * r;
      const sz = Math.sin(el) * r;
      const k = rr(0.5, 1.4);
      m4.compose(V(sx, sy, sz), q0, sc.set(k, k, k));
      starIM.setMatrixAt(i, m4);
    }
    starIM.instanceMatrix.needsUpdate = true;
    starIM.computeBoundingSphere();
    starIM.frustumCulled = false;
    add(starIM, 'atlantic_night_stars', 'fx', { cast: false, recv: false, noExport: true });
  }

  // Dynamic directional moon -> low golden sunrise key + hemisphere bounce
  const keyNightCol = new THREE.Color('#6a93d4');
  const keyDawnCol = new THREE.Color('#ffae66');
  const keyLight = new THREE.DirectionalLight(keyNightCol.clone(), 1.35);
  keyLight.position.copy(V(2, 24, 22));
  scene.add(keyLight);

  const hemiNightSky = new THREE.Color('#3b5d94');
  const hemiDawnSky = new THREE.Color('#f0a278');
  const hemiNightGnd = new THREE.Color('#14243e');
  const hemiDawnGnd = new THREE.Color('#3d5466');
  const hemiLight = new THREE.HemisphereLight(hemiNightSky.clone(), hemiNightGnd.clone(), 0.65);
  scene.add(hemiLight);

  // =========================================================================
  // 2. SCULPTED 3D ATLANTIC -> ANDALUSIAN DAWN OCEAN (SEA_Z = -0.34 m)
  // =========================================================================
  const SEA_Z = -0.34;
  const seaGeo = new THREE.PlaneGeometry(250, 220, 68, 56);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.attributes.position;
  const seaBaseY = new Float32Array(seaPos.count);
  for (let i = 0; i < seaPos.count; i++) {
    const px = seaPos.getX(i);
    const pz = seaPos.getZ(i);
    const w =
      Math.sin(px * 0.22 + pz * 0.16) * 0.16 +
      Math.cos(px * 0.13 - pz * 0.26) * 0.11 +
      Math.sin(px * 0.50 + pz * 0.38) * 0.04;
    seaBaseY[i] = w;
    seaPos.setY(i, w);
  }
  seaGeo.computeVertexNormals();
  const seaNightCol = new THREE.Color('#132c4c');
  const seaDawnCol = new THREE.Color('#285d75');
  const seaMat = new THREE.MeshPhysicalMaterial({
    color: seaNightCol.clone(),
    roughness: 0.20,
    metalness: 0.16,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.copy(V(6, 52, SEA_Z));
  add(seaMesh, 'andalusian_ocean_swells', 'water', { cast: false, recv: true, mat: 'water' });

  // 180 instanced silver-moonlit -> golden-dawn shimmering wave foam & sun-path glints
  const foamCount = 180;
  const foamNightCol = new THREE.Color('#86b0e0');
  const foamDawnCol = new THREE.Color('#ffd38a');
  const foamMat = basicMat('#86b0e0', { transparent: true, opacity: 0.52 });
  const foamIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.032, 0.16), foamMat, foamCount);
  const foamData = [];
  {
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < foamCount; i++) {
      const fx = rr(-24, 38);
      const fy = rr(-3, 58);
      // Keep inside of Spanish skiff hull (x in [9.5, 13.4], y in [-0.95, 0.95]) clear of foam bars!
      if (fx > 9.3 && fx < 13.6 && Math.abs(fy) < 1.15) continue;
      const fz = SEA_Z + 0.12;
      const len = rr(0.55, 2.6);
      const ph = rr(0, Math.PI * 2);
      const rot = rr(-0.20, 0.20);
      foamData.push({ x: fx, y: fy, z: fz, len, ph, rot });
      e.set(0, rot, 0);
      q.setFromEuler(e);
      m4.compose(V(fx, fy, fz), q, sc.set(len, 1, rr(0.7, 1.4)));
      foamIM.setMatrixAt(foamData.length - 1, m4);
    }
    foamIM.count = foamData.length;
    foamIM.instanceMatrix.needsUpdate = true;
    foamIM.computeBoundingSphere();
    foamIM.frustumCulled = false;
    add(foamIM, 'ocean_dawn_glints', 'water', { cast: false, recv: false });
  }

  // =========================================================================
  // 3. ZONE A (LEFT): WATERLINE SUBMARINE HULL & CONNING TOWER (PRACTICAL #1)
  //    Station 0 ('laash'): pos [-3.8, -2.65, 0.88] -> aim [-2.6, 0.4, 1.25]
  //    Decoy floats at [-2.8, 0.1, 0.0]; submarine rises darkly behind at [-1.9, 2.9]!
  // =========================================================================
  const sub = new THREE.Group();
  sub.name = 'waterline_submarine';
  sub.position.copy(V(-1.9, 2.9, SEA_Z + 0.05));
  scene.add(sub);
  // Waterline pressure hull & casing ridge
  const subBody = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.22, 13.5, 18), subHullSteel);
  subBody.rotation.z = Math.PI / 2;
  subBody.position.copy(V(0, 0, -0.55));
  add(subBody, 'sub_waterline_hull', 'metal', { parent: sub });
  box('sub_casing_ridge', 'metal', 12.2, 1.35, 0.42, [0, 0, 0.28], darkIron, { parent: sub });
  // Towering conning tower + periscope + PRACTICAL LIGHT #1 (amber running beacon)
  const subCT = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.88, 2.35, 16), subHullSteel);
  subCT.scale.set(1.45, 1.0, 0.82);
  subCT.position.copy(V(0.65, 0, 1.55));
  add(subCT, 'sub_conning_tower', 'metal', { parent: sub });
  cyl('sub_periscope', 'metal', 0.06, 1.75, [0.55, 0, 2.7], darkIron, { parent: sub });
  cyl('sub_radio_mast', 'metal', 0.04, 2.15, [1.15, 0, 2.7], darkIron, { parent: sub });
  const subBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), basicMat('#ffbe55', { fog: false }));
  subBeacon.position.copy(V(-0.35, -0.68, 2.25));
  add(subBeacon, 'sub_running_light', 'lamp', { parent: sub, cast: false });
  const subLight = new THREE.PointLight('#ffba4d', 3.6, 8.0, 1.5);
  subLight.position.copy(V(-0.35, -0.82, 2.25));
  sub.add(subLight);
  const subGlow = makeGlow('#ffbe55', 1.5, 0.54, [-0.35, -0.68, 2.25], sub);

  // =========================================================================
  // 4. ZONE B (CENTER): PERIOD DETAIL #1 — WWII TWIN-ENGINE COURIER PLANE DIVE
  //    Station 1 ('officer'/'plane'): pos [6.2, -4.1, 0.95] -> aim [6.5, 3.0, 3.5]
  //    Dives along depth axis [6.0, 16.0, 6.8] -> [6.5, 5.0, 3.8] -> [6.2, -2.5, 2.5]
  //    with spinning propellers, PRACTICAL LIGHT #2 (wingtip nav + exhaust glow),
  //    and 56 trailing smoke puffs!
  // =========================================================================
  const plane = new THREE.Group();
  plane.name = 'ww2_courier_plane';
  plane.position.copy(V(6.0, 16.0, 6.8));
  scene.add(plane);

  // Tapered alloy fuselage & cockpit nose pointing -Y (toward camera during depth dive!)
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 5.6, 14), planeAlloy);
  fuse.rotation.x = Math.PI / 2;
  add(fuse, 'plane_fuselage', 'metal', { parent: plane, mat: 'metal' });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), planeAlloy);
  nose.scale.set(1, 0.92, 1.35);
  nose.position.copy(V(0, -2.85, 0));
  add(nose, 'plane_nose_cone', 'metal', { parent: plane });
  box('plane_cockpit_glass', 'glass', 0.62, 1.25, 0.34, [0, -1.65, 0.38], basicMat('#9ec8e8'), { parent: plane });
  // Broad swept main wings & rear tailplane
  box('plane_main_wings', 'metal', 7.8, 1.55, 0.16, [0, -0.35, 0.0], planeAlloy, { parent: plane, mat: 'metal' });
  box('plane_tail_horiz', 'metal', 2.65, 0.68, 0.10, [0, 2.55, 0.18], planeAlloy, { parent: plane });
  box('plane_tail_fin', 'metal', 0.12, 0.85, 1.15, [0, 2.52, 0.22], planeDark, { parent: plane });

  // Twin radial engine nacelles + spinning 3-blade propellers + sputtering exhaust glow
  const props = [];
  for (const sx of [-1.75, 1.75]) {
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 12), planeDark);
    nac.rotation.x = Math.PI / 2;
    nac.position.copy(V(sx, -1.15, -0.05));
    add(nac, 'plane_engine_nacelle', 'metal', { parent: plane });
    const propHub = new THREE.Group();
    propHub.position.copy(V(sx, -1.88, -0.05));
    plane.add(propHub);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.18, 0.03), darkIron);
      blade.rotation.z = (b * Math.PI) / 3;
      add(blade, 'plane_prop_blade', 'metal', { parent: propHub });
    }
    props.push(propHub);
  }
  // PRACTICAL LIGHT #2: Plane wingtip nav lamps (red port / green starboard) + sputtering port engine exhaust glow
  const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), basicMat('#ff4a42', { fog: false }));
  navRed.position.copy(V(-3.92, -0.35, 0.08));
  add(navRed, 'plane_wingtip_red', 'lamp', { parent: plane, cast: false });
  const navGreen = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), basicMat('#52e880', { fog: false }));
  navGreen.position.copy(V(3.92, -0.35, 0.08));
  add(navGreen, 'plane_wingtip_green', 'lamp', { parent: plane, cast: false });
  const exhaustLight = new THREE.PointLight('#ff7e38', 4.0, 6.5, 1.5);
  exhaustLight.position.copy(V(-1.75, -0.45, -0.15));
  plane.add(exhaustLight);
  const exhaustGlow = makeGlow('#ff8c42', 1.45, 0.65, [-1.75, -0.45, -0.12], plane);

  // 56 instanced sputtering smoke trail puffs behind the diving courier plane
  const smokeCount = 56;
  const smokeMat = basicMat('#9aa7b8', { transparent: true, opacity: 0.45, depthWrite: false });
  const smokeIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 7, 5), smokeMat, smokeCount);
  const smokeData = [];
  for (let i = 0; i < smokeCount; i++) {
    smokeData.push({ frac: i / smokeCount, jx: rr(-0.28, 0.28), jz: rr(-0.22, 0.28), sz: rr(0.55, 1.55) });
  }
  smokeIM.frustumCulled = false;
  add(smokeIM, 'plane_exhaust_smoke', 'fx', { cast: false, recv: false, noExport: true });

  // =========================================================================
  // 5. ZONE C (RIGHT): WEATHERED SPANISH WOODEN FISHING SKIFF, BOW LANTERN,
  //    CORK-BOBBER NETS, TERRACOTTA JUG, FLOPPING SARDINE, STRAY TICKET STUB,
  //    DISTANT ANDALUSIAN LIGHTHOUSE & HINGED HERO 'TOP SECRET' BRIEFCASE
  //    Fisherman stands cleanly at [11.4, 0.0, 0.0] (skiff deck top z = 0.000 m!)
  //    Station 3 ('briefcase', 54 mm): pos [13.6,-1.52,1.24] -> aim [13.0,0.15,0.86]
  // =========================================================================
  const skiff = new THREE.Group();
  skiff.name = 'spanish_fishing_skiff';
  skiff.position.copy(V(11.4, 0.0, 0.0));
  scene.add(skiff);

  // Outer blue-painted plank hull (kept below deck top z = 0.000 m — ZERO water bleed or floor z-fight!)
  box('skiff_keel_hull', 'wood', 3.9, 1.85, 0.46, [0.15, 0, -0.56], skiffDarkWood, { parent: skiff, mat: 'wood_grain' });
  box('skiff_bilge_floor', 'wood', 3.7, 1.65, 0.045, [0.15, 0, -0.10], skiffDarkWood, { parent: skiff });
  // Port & Starboard curved gunwale side walls (top z = +0.58 m)
  box('skiff_side_seaward', 'wood', 4.2, 0.14, 0.82, [0.15, 0.92, -0.24], skiffBlue, { parent: skiff, mat: 'wood_grain' });
  box('skiff_side_camera', 'wood', 4.2, 0.14, 0.72, [0.15, -0.92, -0.24], skiffBlue, { parent: skiff, mat: 'wood_grain' });
  box('skiff_gunwale_cap_n', 'wood', 4.3, 0.18, 0.06, [0.15, 0.92, 0.58], skiffTimber, { parent: skiff });
  box('skiff_gunwale_cap_s', 'wood', 4.3, 0.18, 0.06, [0.15, -0.92, 0.48], skiffTimber, { parent: skiff });
  // Pointed wooden bow prow (-X end) & squared stern transom (+X end at local x = +2.15 -> world x = 13.55)
  const skiffBow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.45, 4), skiffBlue);
  skiffBow.rotation.z = Math.PI / 2;
  skiffBow.rotation.x = Math.PI / 4;
  skiffBow.position.copy(V(-2.45, 0, 0.15));
  add(skiffBow, 'skiff_bow_prow', 'wood', { parent: skiff });
  box('skiff_stern_transom', 'wood', 0.16, 1.92, 0.96, [2.18, 0, -0.24], skiffBlue, { parent: skiff });

  // 48 instanced weathered wooden floor deck planks & inner hull ribs (top z = 0.000 m — fisherman standing plane!)
  {
    const plankCount = 26;
    const plankIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.036, 1.62), skiffTimber, plankCount);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const sc = new THREE.Vector3(1, 1, 1);
    const cols = [new THREE.Color('#7a5738'), new THREE.Color('#6b4b30'), new THREE.Color('#886340')];
    for (let i = 0; i < plankCount; i++) {
      m4.compose(V(-1.72 + i * 0.145, 0, -0.018), q0, sc);
      plankIM.setMatrixAt(i, m4);
      plankIM.setColorAt(i, cols[i % 3]);
    }
    plankIM.instanceMatrix.needsUpdate = true;
    if (plankIM.instanceColor) plankIM.instanceColor.needsUpdate = true;
    plankIM.computeBoundingSphere();
    plankIM.frustumCulled = false;
    add(plankIM, 'skiff_deck_planks', 'wood', { parent: skiff, cast: false, mat: 'wood_grain' });
  }
  // Wooden thwart benches (bow bench & stern briefcase bench at world x = 13.0, y = 0.15, top z = 0.715 m!)
  box('skiff_bow_bench', 'wood', 0.56, 1.72, 0.08, [-1.35, 0, 0.36], skiffTimber, { parent: skiff });
  box('skiff_stern_bench_base', 'wood', 1.15, 1.78, 0.715, [1.62, 0, 0.0], skiffDarkWood, { parent: skiff });
  box('skiff_stern_rail_top', 'wood', 1.22, 1.84, 0.06, [1.62, 0, 0.655], skiffTimber, { parent: skiff });

  // Wooden oar resting across bow gunwale
  bar([-1.55, 0.55, 0.48], [0.85, 0.85, 0.66], 0.026, skiffTimber, 'skiff_wooden_oar', 'wood', { parent: skiff });
  box('skiff_oar_blade', 'wood', 0.56, 0.18, 0.03, [0.98, 0.88, 0.66], skiffTimber, { parent: skiff, rotZ: 0.14 });

  // PRACTICAL LIGHT #3: Fisherman's Brass Bow Lantern swaying on bow post (local [-1.95, 0.15, 0.45..1.42])
  cyl('bow_lantern_post', 'wood', 0.045, 1.12, [-1.95, 0.15, 0.35], skiffDarkWood, { parent: skiff });
  bar([-1.95, 0.15, 1.40], [-1.62, 0.15, 1.40], 0.022, darkIron, 'bow_lantern_hook', 'metal', { parent: skiff });
  const bowLantern = new THREE.Group();
  bowLantern.name = 'fisherman_bow_lantern';
  bowLantern.position.copy(V(-1.62, 0.15, 1.38));
  skiff.add(bowLantern);
  cyl('lantern_cap', 'metal', 0.10, 0.06, [0, 0, -0.09], brassMat, { parent: bowLantern, r2: 0.04 });
  cyl('lantern_glass_core', 'lamp', 0.075, 0.18, [0, 0, -0.27], basicMat('#ffd478', { fog: false }), {
    parent: bowLantern,
    cast: false,
  });
  cyl('lantern_base', 'metal', 0.10, 0.05, [0, 0, -0.32], brassDark, { parent: bowLantern });
  const lanternLight = new THREE.PointLight('#ffbd4f', 4.6, 8.2, 1.5);
  lanternLight.position.copy(V(0, 0, -0.18));
  bowLantern.add(lanternLight);
  const lanternGlow = makeGlow('#ffbd4f', 1.55, 0.54, [0, 0, -0.18], bowLantern);

  // PERIOD DETAIL #2: Hand-Woven Spanish Cork-Bobber Fishing Nets & Terracotta Water Jug
  // Terracotta water jug sitting on bow bench
  const jug = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), terracottaMat);
  jug.scale.set(1, 1.25, 1);
  jug.position.copy(V(-1.35, -0.45, 0.62));
  add(jug, 'terracotta_water_jug', 'stone', { parent: skiff });
  cyl('terracotta_jug_neck', 'stone', 0.055, 0.12, [-1.35, -0.45, 0.78], terracottaMat, { parent: skiff });
  // Coiled hemp net pile & 96 instanced cork bobber floats draped along seaward rail and trailing in surf!
  for (let k = 0; k < 4; k++) {
    const netCoil = new THREE.Mesh(new THREE.TorusGeometry(0.28 - k * 0.045, 0.042, 8, 16), netRopeMat);
    netCoil.rotation.x = Math.PI / 2;
    netCoil.position.copy(V(-0.65, 0.48, 0.045 + k * 0.04));
    add(netCoil, 'spanish_hemp_net', 'cloth', { parent: skiff });
  }
  {
    const corkCount = 96;
    const corkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.036, 0.036, 0.072, 8), corkMat, corkCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < corkCount; i++) {
      let cx, cy, cz;
      if (i < 42) {
        // Draped over the seaward boat gunwale
        const u = i / 41;
        cx = -1.6 + u * 2.8;
        cy = 0.96 + Math.sin(u * Math.PI * 3) * 0.12;
        cz = 0.62 - Math.abs(Math.sin(u * Math.PI * 2)) * 0.32;
      } else {
        // Trailing out into the Andalusian morning surf
        const u = (i - 42) / 53;
        cx = -1.8 + u * 5.2 + Math.sin(u * 9) * 0.25;
        cy = 1.25 + u * 2.4 + Math.cos(u * 7) * 0.35;
        cz = SEA_Z + 0.10;
      }
      e.set(rr(-0.5, 0.5), rr(0, 6), Math.PI / 2 + rr(-0.3, 0.3));
      q.setFromEuler(e);
      m4.compose(V(cx, cy, cz), q, sc.setScalar(rr(0.85, 1.25)));
      corkIM.setMatrixAt(i, m4);
    }
    corkIM.instanceMatrix.needsUpdate = true;
    corkIM.computeBoundingSphere();
    corkIM.frustumCulled = false;
    add(corkIM, 'fishing_net_cork_bobbers', 'wood', { parent: skiff });
  }

  // HUMOR TOUCH #1: Bewildered Silver-Blue Sardine Flopping Inside the Wooden Bait Bucket!
  const bucketPos = [-0.95, -0.35, 0.0];
  cyl('wooden_bait_bucket', 'wood', 0.19, 0.34, bucketPos, skiffTimber, { parent: skiff, r2: 0.23 });
  cyl('bait_bucket_hoop', 'metal', 0.22, 0.025, [-0.95, -0.35, 0.24], darkIron, { parent: skiff });
  const sardine = new THREE.Group();
  sardine.name = 'bewildered_flopping_sardine';
  sardine.position.copy(V(-0.95, -0.35, 0.32));
  skiff.add(sardine);
  const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), toon('#7cb0d4'));
  fishBody.scale.set(2.2, 0.65, 0.85);
  add(fishBody, 'sardine_body', 'cloth', { parent: sardine });
  const fishTail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 4), toon('#5a8bb0'));
  fishTail.rotation.z = -Math.PI / 2;
  fishTail.position.copy(V(-0.13, 0, 0));
  add(fishTail, 'sardine_tail', 'cloth', { parent: sardine });
  const fishEye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), basicMat('#ffffff'));
  fishEye.position.copy(V(0.075, -0.028, 0.015));
  add(fishEye, 'sardine_eye', 'cloth', { parent: sardine });

  // HUMOR TOUCH #2: Stray Striped Theatre Stub Floating Peacefully on a Cork Bobber Beside Skiff!
  const strayStubGroup = new THREE.Group();
  strayStubGroup.name = 'floating_theatre_stub';
  strayStubGroup.position.copy(V(10.1, 1.35, SEA_Z + 0.12));
  scene.add(strayStubGroup);
  cyl('stub_cork_float', 'wood', 0.065, 0.085, [0, 0, -0.02], corkMat, { parent: strayStubGroup });
  const stubMat = ticketTex ? new THREE.MeshBasicMaterial({ map: ticketTex }) : basicMat('#e8c45e');
  const stubMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.085), stubMat);
  stubMesh.position.copy(V(0, 0, 0.072));
  stubMesh.rotation.y = 0.45;
  add(stubMesh, 'stray_theatre_ticket', 'cloth', { parent: strayStubGroup });

  // HERO OBJECT (Station 3 — 54 mm Macro Insert at world [13.0, 0.15, 0.86], local [1.60, 0.15, 0.86]):
  // Wet Leather 'TOP SECRET' Briefcase with Articulated Opening Lid & Peeking Papers on 'khula'!
  const briefcase = new THREE.Group();
  briefcase.name = 'hero_briefcase';
  briefcase.position.copy(V(1.60, 0.15, 0.86));
  briefcase.rotation.y = 0.25; // Crisp 3/4 macro facing Station 3 camera at [13.6, -1.52, 1.24]!
  skiff.add(briefcase);

  box('briefcase_base_tray', 'cloth', 0.46, 0.30, 0.11, [0, 0, -0.14], leatherMat, { parent: briefcase });
  // Cream invasion papers resting inside the briefcase cavity (revealed cleanly as lid pops open on 'khula'!)
  const paperMat = innerPaperTex ? new THREE.MeshBasicMaterial({ map: innerPaperTex }) : basicMat('#f4ead2');
  const innerLetter = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.016, 0.24), paperMat);
  innerLetter.position.copy(V(0, 0, -0.022));
  add(innerLetter, 'briefcase_invasion_papers', 'cloth', { parent: briefcase });
  // Hinged top lid pivoting cleanly along rear edge (local y = +0.14)
  const lidPivot = new THREE.Group();
  lidPivot.name = 'briefcase_lid_pivot';
  lidPivot.position.copy(V(0, 0.14, -0.02));
  briefcase.add(lidPivot);
  box('briefcase_lid_shell', 'cloth', 0.47, 0.31, 0.09, [0, -0.14, 0.0], leatherMat, { parent: lidPivot });
  const stampMat = topSecretTex ? new THREE.MeshBasicMaterial({ map: topSecretTex }) : basicMat('#e7c97a');
  const stampTop = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.16), stampMat);
  stampTop.rotation.x = -Math.PI / 2;
  stampTop.position.copy(V(0, -0.14, 0.098)); // 8 mm proud of lid top — ZERO z-fight!
  add(stampTop, 'briefcase_top_secret_stamp', 'cloth', { parent: lidPivot, cast: false });
  for (const sx of [-0.225, 0.225]) {
    box('briefcase_corner_brass', 'metal', 0.045, 0.045, 0.10, [sx, -0.285, -0.005], brassMat, { parent: lidPivot });
    box('briefcase_corner_brass', 'metal', 0.045, 0.045, 0.10, [sx, -0.005, -0.005], brassMat, { parent: lidPivot });
  }
  const clasps = [];
  for (const sx of [-0.13, 0.13]) {
    const cl = box('briefcase_clasp_brass', 'metal', 0.048, 0.028, 0.062, [sx, -0.302, -0.015], brassMat, {
      parent: lidPivot,
    });
    clasps.push(cl);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 16, Math.PI), leatherMat);
  handle.rotation.x = -Math.PI / 2;
  handle.position.copy(V(0, -0.31, 0.03));
  add(handle, 'briefcase_handle', 'cloth', { parent: lidPivot });
  // Wet brass handcuff chain draped off the front of the bench
  for (let i = 0; i < 8; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10), brassMat);
    link.position.copy(V(-0.26 - i * 0.028, -0.14 + Math.sin(i * 0.5) * 0.02, -0.05 - i * 0.014));
    link.rotation.y = (i % 2) * Math.PI * 0.5;
    add(link, 'briefcase_chain_link', 'metal', { parent: briefcase });
  }
  const briefcaseDawnGlint = makeGlow('#ffcf6e', 0.72, 0.45, [0.13, -0.16, 0.04], briefcase);

  // PERIOD DETAIL #3: Distant Whitewashed Andalusian Coastal Lighthouse & Cliff Village (x = 16.5, y = 26.0)
  const coast = new THREE.Group();
  coast.name = 'andalusian_coastal_lighthouse';
  coast.position.copy(V(16.5, 26.0, SEA_Z));
  scene.add(coast);
  const prom = new THREE.Mesh(new THREE.ConeGeometry(8.5, 5.2, 8), cliffRock);
  prom.scale.set(1.6, 1.0, 0.9);
  prom.position.copy(V(0, 0, 2.2));
  add(prom, 'andalusian_headland_rock', 'stone', { parent: coast });
  // Tall whitewashed circular lighthouse tower with red beacon band (z up to 11.5 m!)
  cyl('lighthouse_tower_white', 'stone', 1.15, 6.2, [0, 0, 4.2], whiteStucco, { parent: coast, r2: 0.78 });
  cyl('lighthouse_red_band', 'stone', 0.98, 1.15, [0, 0, 6.8], redStripe, { parent: coast, r2: 0.90 });
  cyl('lighthouse_lantern_glass', 'lamp', 0.68, 0.95, [0, 0, 10.4], basicMat('#ffdf94', { fog: false }), {
    parent: coast,
    cast: false,
  });
  cyl('lighthouse_dome_cap', 'metal', 0.78, 0.65, [0, 0, 11.35], redStripe, { parent: coast, r2: 0.05 });
  const lhGlow = makeGlow('#ffcf70', 3.4, 0.48, [0, 0, 10.85], coast);
  // Clustered whitewashed terracotta-roofed Andalusian cottages & coastal rocks (42 instanced details!)
  for (let i = 0; i < 6; i++) {
    const hx = -5.8 + i * 2.2 + rr(-0.3, 0.3);
    const hy = -1.2 + rr(-0.8, 1.2);
    const hz = 2.6 + rr(0, 1.2);
    box('andalusian_cottage', 'stone', rr(1.2, 1.8), rr(1.1, 1.5), rr(1.1, 1.6), [hx, hy, hz], whiteStucco, { parent: coast });
    box('cottage_terracotta_roof', 'stone', 1.7, 1.5, 0.35, [hx, hy, hz + 1.4], terracottaMat, { parent: coast });
  }
  {
    const boulderCount = 36;
    const bIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.55, 0), cliffRock, boulderCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < boulderCount; i++) {
      const a = rr(-Math.PI, Math.PI);
      const r = rr(4.5, 11.5);
      const s = rr(0.5, 1.8);
      e.set(rr(0, 3), rr(0, 3), rr(0, 3));
      q.setFromEuler(e);
      m4.compose(V(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.7, rr(0.1, 1.4)), q, sc.set(s * 1.3, s * 0.7, s));
      bIM.setMatrixAt(i, m4);
    }
    bIM.instanceMatrix.needsUpdate = true;
    bIM.computeBoundingSphere();
    bIM.frustumCulled = false;
    add(bIM, 'andalusian_shore_boulders', 'stone', { parent: coast });
  }

  // =========================================================================
  // 6. LIVE AIR LIFE: DRIFTING SEA-SPRAY -> GOLDEN MORNING MIST MOTES (84 instanced)
  // =========================================================================
  const mistCount = 84;
  const mistNightCol = new THREE.Color('#9ec2ed');
  const mistDawnCol = new THREE.Color('#ffdeb0');
  const mistMat = basicMat('#9ec2ed', { transparent: true, opacity: 0.34, depthWrite: false });
  const mistIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 6, 5), mistMat, mistCount);
  const mistData = [];
  for (let i = 0; i < mistCount; i++) {
    mistData.push({
      x: rr(-7, 17),
      y: rr(-2.5, 12),
      z: rr(0.25, 4.6),
      sp: rr(0.28, 0.72),
      ph: rr(0, Math.PI * 2),
      sz: rr(0.65, 1.6),
    });
  }
  mistIM.frustumCulled = false;
  add(mistIM, 'ocean_dawn_mist_motes', 'fx', { cast: false, recv: false, noExport: true });

  // Pre-allocated animation scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();

  // Exact T4 frame cues from voice/words.json (30 fps)
  // 'laash'=794, 'officer'=898, 'plane'=917, 'machhuaare'=981, 'briefcase'=1017, 'khula'=1031
  const F_PLANE_START = 882;
  const F_PLANE_END = 958;
  const F_DAWN_START = 924;
  const F_DAWN_END = 984;
  const F_KHULA = 1028;

  const planePosAt = u => {
    const k = clamp(u, 0, 1);
    // Smooth quadratic Bezier along [6.0,16.0,6.8] -> [6.5,5.0,3.8] -> [6.2,-2.5,2.5]
    const ik = 1 - k;
    return [
      ik * ik * 6.0 + 2 * ik * k * 6.5 + k * k * 6.2,
      ik * ik * 16.0 + 2 * ik * k * 5.0 + k * k * -2.5,
      ik * ik * 6.8 + 2 * ik * k * 3.8 + k * k * 2.5,
    ];
  };

  return {
    anchors: {
      sub_hull: [-1.9, 2.9, 1.3],
      plane: f => planePosAt((f - F_PLANE_START) / (F_PLANE_END - F_PLANE_START)),
      boat: [11.4, 0.0, 0.55],
      bow_lantern: [9.78, 0.15, 1.2],
      sardine: [10.45, -0.35, 0.34],
      briefcase: [13.0, 0.15, 0.86],
      lighthouse: [16.5, 26.0, 8.2],
    },
    update: (f, t) => {
      // 1. Smooth Night -> Golden-Rose Andalusian Dawn time_pass crossfade (60 frames = 2.0 s — ZERO pops!)
      const dawn = smoothstep(F_DAWN_START, F_DAWN_END, f);
      skyUniforms.uDawn.value = dawn;
      scene.fog.color.copy(fogNightCol).lerp(fogDawnCol, dawn);
      keyLight.color.copy(keyNightCol).lerp(keyDawnCol, dawn);
      keyLight.intensity = 1.35 + 0.55 * dawn;
      keyLight.position.copy(V(2 + 16 * dawn, 24, 22 - 14 * dawn));
      hemiLight.color.copy(hemiNightSky).lerp(hemiDawnSky, dawn);
      hemiLight.groundColor.copy(hemiNightGnd).lerp(hemiDawnGnd, dawn);
      seaMat.color.copy(seaNightCol).lerp(seaDawnCol, dawn);
      foamMat.color.copy(foamNightCol).lerp(foamDawnCol, dawn);
      mistMat.color.copy(mistNightCol).lerp(mistDawnCol, dawn);
      starMat.opacity = 0.9 * (1 - dawn);

      // 2. Slow, smooth practical lamp breathing (freq <= 2.3 rad/s, amp <= 0.024)
      const b1 = 0.98 + 0.022 * Math.sin(t * 1.85);
      const b2 = 0.98 + 0.024 * Math.sin(t * 2.2 + 0.7);
      subLight.intensity = 3.6 * (1 - dawn * 0.4) * b1;
      lanternLight.intensity = 4.6 * b2;
      if (subGlow) subGlow.material.opacity = subGlow.userData.baseOp * b1;
      if (lanternGlow) lanternGlow.material.opacity = lanternGlow.userData.baseOp * b2;
      if (lhGlow) lhGlow.material.opacity = lhGlow.userData.baseOp * (0.65 + 0.35 * Math.sin(t * 1.4));

      // 3. Sculpted ocean swells & shimmering wave foam glints
      const waveAmp = 0.11 * (1 - dawn * 0.38); // Calmer glassy Spanish morning swells!
      for (let i = 0; i < seaPos.count; i++) {
        const px = seaPos.getX(i);
        const pz = seaPos.getZ(i);
        seaPos.setY(i, seaBaseY[i] + Math.sin(t * 1.45 + px * 0.20 + pz * 0.16) * waveAmp);
      }
      seaPos.needsUpdate = true;

      for (let i = 0; i < foamData.length; i++) {
        const d = foamData[i];
        const bob = Math.sin(t * 1.55 + d.ph) * 0.06;
        const drift = Math.sin(t * 0.42 + d.ph) * 0.22;
        _p.set(d.x + drift, d.z + bob, -d.y);
        _e.set(0, d.rot, 0);
        _q.setFromEuler(_e);
        _sc.set(d.len, 1, 1);
        _m4.compose(_p, _q, _sc);
        foamIM.setMatrixAt(i, _m4);
      }
      foamIM.instanceMatrix.needsUpdate = true;

      // 4. Waterline submarine gentle pitch & submerge settle
      sub.position.copy(V(-1.9, 2.9, SEA_Z + 0.05 + Math.sin(t * 1.2) * 0.05));
      sub.rotation.z = Math.sin(t * 0.95) * 0.02;

      // 5. Diving WWII twin-engine courier plane + spinning props + trailing smoke puffs
      const uPlane = clamp((f - F_PLANE_START) / (F_PLANE_END - F_PLANE_START), 0, 1);
      const pp = planePosAt(uPlane);
      plane.position.copy(V(pp[0], pp[1], pp[2]));
      plane.rotation.set(-0.22, 0.04 * Math.sin(t * 1.5), -0.24 - 0.12 * uPlane);
      for (const ph of props) ph.rotation.z = t * 28.0;
      exhaustLight.intensity = 3.8 + 0.45 * Math.sin(t * 2.3);
      if (exhaustGlow) exhaustGlow.material.opacity = 0.58 + 0.08 * Math.sin(t * 2.1);

      for (let i = 0; i < smokeCount; i++) {
        const d = smokeData[i];
        const lagU = clamp(uPlane - d.frac * 0.42, 0, 1);
        const sp = planePosAt(lagU);
        const age = d.frac;
        const sx = sp[0] - 1.65 + d.jx * (0.4 + age * 2.8);
        const sy = sp[1] + 0.6 + age * 1.4;
        const sz = sp[2] + d.jz * (0.4 + age * 2.4) + age * 0.55;
        const s = d.sz * (0.35 + age * 1.85) * (uPlane > 0.01 ? 1 : 0.01);
        _p.set(sx, sz, -sy);
        _q.identity();
        _sc.setScalar(s);
        _m4.compose(_p, _q, _sc);
        smokeIM.setMatrixAt(i, _m4);
      }
      smokeIM.instanceMatrix.needsUpdate = true;

      // 6. Rocking Spanish wooden skiff, swaying bow lantern, flopping sardine & floating stub
      skiff.position.copy(V(11.4, 0.0, Math.sin(t * 1.35) * 0.035));
      skiff.rotation.z = Math.sin(t * 1.25) * 0.025;
      skiff.rotation.x = Math.cos(t * 1.1) * 0.018;
      bowLantern.rotation.z = Math.sin(t * 1.9) * 0.065;

      // Flopping bewildered sardine inside bait bucket as fisherman gasps!
      const flop = Math.abs(Math.sin(t * 4.2));
      sardine.position.copy(V(-0.95, -0.35, 0.30 + flop * 0.14));
      sardine.rotation.z = Math.sin(t * 6.5) * 0.45;
      strayStubGroup.position.copy(V(10.1 + Math.sin(t * 0.6) * 0.08, 1.35, SEA_Z + 0.12 + Math.sin(t * 1.8) * 0.04));
      strayStubGroup.rotation.y = 0.3 + Math.sin(t * 0.7) * 0.25;

      // 7. Hero briefcase brass clasps pop & leather lid swings open on 'khula' (frames 1028..1040)!
      const openU = smoothstep(F_KHULA, F_KHULA + 11, f);
      lidPivot.rotation.x = -openU * 1.18;
      for (const cl of clasps) cl.rotation.x = openU * 0.85;
      if (briefcaseDawnGlint) {
        briefcaseDawnGlint.material.opacity = (0.35 + 0.45 * openU) * b1;
      }

      // 8. Drifting sea-spray -> golden dawn mist motes
      for (let i = 0; i < mistCount; i++) {
        const d = mistData[i];
        const mx = d.x + Math.sin(t * d.sp + d.ph) * 0.42;
        const my = d.y + Math.cos(t * d.sp * 0.75 + d.ph) * 0.28;
        const mz = d.z + Math.sin(t * d.sp * 0.8 + d.ph) * 0.16;
        _p.set(mx, mz, -my);
        _q.identity();
        _sc.setScalar(d.sz);
        _m4.compose(_p, _q, _sc);
        mistIM.setMatrixAt(i, _m4);
      }
      mistIM.instanceMatrix.needsUpdate = true;
    },
  };
}
