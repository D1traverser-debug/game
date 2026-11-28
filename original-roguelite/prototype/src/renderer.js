import * as THREE from "../../vendor/three.module.js";

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101c32);
  scene.fog = new THREE.Fog(0x101c32, 31, 65);
  const camera = new THREE.OrthographicCamera(-12, 12, 12, -12, 0.1, 100);
  camera.position.set(0, 19, 20);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xb8d6e8, 0x253045, 1.7));
  const keyLight = new THREE.DirectionalLight(0xffd7a1, 3.0);
  keyLight.position.set(-7, 15, 8);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x6ba9cb, 1.35);
  rimLight.position.set(8, 8, -10);
  scene.add(rimLight);

  const mat = (color, roughness = 0.82, metalness = 0.05, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
  const M = {
    platform: mat(0x253d4c, 0.9), platformSide: mat(0x142635, 0.94),
    floor: mat(0x657d80, 0.92), floorLight: mat(0x71847d, 0.9),
    brass: mat(0xb68b54, 0.46, 0.58), brassDark: mat(0x66503e, 0.68, 0.35),
    stone: mat(0xc1b99f, 0.88), teal: mat(0x3c8f8c, 0.52, 0.18),
    crystal: mat(0x76d8d2, 0.26, 0.24, { emissive: 0x155b5a, emissiveIntensity: 0.35 }),
    player: mat(0xf0e1b8, 0.62), cloak: mat(0x354b69, 0.88), skin: mat(0xe4c7a2, 0.8),
    wisp: mat(0x63cfc5, 0.35, 0.12, { emissive: 0x0e7771, emissiveIntensity: 0.65 }),
    sentry: mat(0x8d9dbb, 0.5, 0.22, { emissive: 0x253d67, emissiveIntensity: 0.4 }),
    bell: mat(0x9b7657, 0.58, 0.32),
    enemyCore: mat(0xf0bd75, 0.38, 0.18, { emissive: 0x8c441d, emissiveIntensity: 0.8 }),
    enemyShot: basic(0xff9a72), playerShot: basic(0xb9f8ef),
    anchor: basic(0x8cf7e8, { transparent: true, opacity: 0.92 }),
    warning: basic(0xff8c78, { transparent: true, opacity: 0.58, side: THREE.DoubleSide }),
    healthBack: basic(0x15212d), healthFill: basic(0xf1c98d),
    shadow: basic(0x07101a, { transparent: true, opacity: 0.28, depthWrite: false })
  };
  const G = {
    sphere: new THREE.SphereGeometry(1, 14, 10), smallSphere: new THREE.SphereGeometry(1, 10, 8),
    ico: new THREE.IcosahedronGeometry(1, 1), octa: new THREE.OctahedronGeometry(1, 0),
    cone: new THREE.ConeGeometry(1, 1, 7),
    torus: new THREE.TorusGeometry(1, 0.035, 6, 40), thinTorus: new THREE.TorusGeometry(1, 0.018, 5, 48),
    shadow: new THREE.CircleGeometry(1, 24), bar: new THREE.PlaneGeometry(0.92, 0.065),
    bell: new THREE.CylinderGeometry(0.58, 0.72, 0.85, 9),
    pillarBase: new THREE.BoxGeometry(0.72, 0.28, 0.72),
    pillarStone: new THREE.OctahedronGeometry(0.48, 0),
    pillarCrystal: new THREE.OctahedronGeometry(0.22, 0),
    pillarRing: new THREE.TorusGeometry(0.62, 0.018, 5, 32),
    rock: new THREE.DodecahedronGeometry(1, 0)
  };
  function add(geometry, material, parent, x = 0, y = 0, z = 0) {
    const o = new THREE.Mesh(geometry, material);
    o.position.set(x, y, z); parent.add(o); return o;
  }
  function flat(o) { o.rotation.x = -Math.PI / 2; return o; }
  function ring(parent, radius, material, y = 0.08, thick = false) {
    const o = add(thick ? G.torus : G.thinTorus, material, parent, 0, y, 0);
    o.scale.setScalar(radius); flat(o); return o;
  }

  // Static texture baked once. Visual ornament never changes collision or simulation.
  function createFloorTexture() {
    const c = document.createElement("canvas"); c.width = c.height = 1024;
    const ctx = c.getContext("2d"), cx=512, cy=512;
    let seed=8191; const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
    const base=ctx.createRadialGradient(cx,cy,40,cx,cy,512);
    base.addColorStop(0,"#8caaa6");base.addColorStop(.58,"#728f90");base.addColorStop(1,"#435e68");
    ctx.fillStyle=base;ctx.fillRect(0,0,1024,1024);
    for(let ringIndex=0;ringIndex<7;ringIndex++){
      const r0=ringIndex*68+16,r1=r0+66,n=ringIndex===0?8:12+ringIndex*8;
      for(let j=0;j<n;j++){
        const a=j*Math.PI*2/n+.025,b=(j+1)*Math.PI*2/n-.025;
        ctx.beginPath();ctx.arc(cx,cy,r1,a,b);ctx.arc(cx,cy,r0,b,a,true);ctx.closePath();
        const v=rand();ctx.fillStyle=v>.5?"rgba(215,223,205,"+(.025+rand()*.08)+")":"rgba(18,40,52,"+(.025+rand()*.1)+")";ctx.fill();
        ctx.strokeStyle="rgba(22,44,53,.18)";ctx.lineWidth=1.5;ctx.stroke();
      }
    }
    for(let i=0;i<18000;i++){const x=rand()*1024,y=rand()*1024;ctx.fillStyle=i%2?"rgba(246,239,213,.045)":"rgba(10,31,40,.05)";ctx.fillRect(x,y,1+rand()*3,1+rand()*2);}
    ctx.strokeStyle="rgba(222,194,133,.72)";ctx.lineWidth=2;
    for(const r of [96,112,277,425,474]){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();}
    for(let i=0;i<48;i++){const a=i*Math.PI/24;const r0=i%4===0?434:447;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);ctx.lineTo(cx+Math.cos(a)*463,cy+Math.sin(a)*463);ctx.stroke();}
    ctx.fillStyle="rgba(237,215,155,.65)";
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=cx+Math.cos(a)*390,y=cy+Math.sin(a)*390;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(4,0);ctx.lineTo(0,12);ctx.lineTo(-4,0);ctx.closePath();ctx.fill();ctx.restore();}
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const floorTexture=createFloorTexture();
  const arena = new THREE.Group(); scene.add(arena);
  add(new THREE.CylinderGeometry(9.8, 10.35, 0.95, 64), M.platformSide, arena, 0, -0.56, 0);
  add(new THREE.CylinderGeometry(9.85, 9.85, 0.18, 64), M.brassDark, arena, 0, -0.1, 0);
  add(new THREE.CylinderGeometry(9.55, 9.55, 0.16, 64), M.floor, arena, 0, -0.015, 0);
  const tilePlate=flat(add(new THREE.CircleGeometry(9.52,64),mat(0xffffff,0.96,0,{map:floorTexture}),arena,0,0.069,0));
  ring(arena, 9.25, M.brass, 0.075, true);
  ring(arena, 8.15, M.brassDark, 0.078);
  ring(arena, 5.35, M.floorLight, 0.078);
  ring(arena, 2.6, M.brassDark, 0.08);
  const radial = [];
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * Math.PI * 2;
    radial.push(Math.cos(a) * 2.65, 0.085, Math.sin(a) * 2.65, Math.cos(a) * 8.12, 0.085, Math.sin(a) * 8.12);
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.Float32BufferAttribute(radial, 3));
  arena.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x9d9b80, transparent: true, opacity: 0.18 })));
  const center = add(new THREE.CircleGeometry(1.55, 48), M.platform, arena, 0, 0.085, 0); flat(center);
  ring(arena, 1.55, M.brass, 0.095, true);

  function addInstances(geometry, material, transforms, parent) {
    const instanced = new THREE.InstancedMesh(geometry, material, transforms.length);
    const dummy = new THREE.Object3D();
    transforms.forEach((t, i) => {
      dummy.position.set(...t.position);
      dummy.rotation.set(...(t.rotation || [0, 0, 0]));
      dummy.scale.set(...(t.scale || [1, 1, 1]));
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    instanced.computeBoundingSphere();
    parent.add(instanced);
    return instanced;
  }
  const pillars = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4 + Math.PI / 8;
    return { a, x: Math.cos(a) * 8.88, z: Math.sin(a) * 8.88 };
  });
  addInstances(G.pillarBase, M.brassDark, pillars.map(p => ({ position: [p.x, 0.14, p.z] })), arena);
  addInstances(G.pillarStone, M.stone, pillars.map(p => ({ position: [p.x, 0.68, p.z] })), arena);
  addInstances(G.pillarCrystal, M.crystal, pillars.map(p => ({ position: [p.x, 1.22, p.z], rotation: [0, p.a, 0] })), arena);
  addInstances(G.pillarRing, M.brass, pillars.map(p => ({ position: [p.x, 0.3, p.z], rotation: [-Math.PI / 2, 0, 0] })), arena);
  const rocksDark = [], rocksTeal = [];
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399963, r = 11.5 + (i % 5) * 1.45;
    const t = { position: [Math.cos(a) * r * 1.25, -4.8 + (i % 4) * 0.65, Math.sin(a) * r - 5],
      rotation: [a * 0.18, a, a * 0.12], scale: [0.65 + (i % 4) * 0.22, 0.65 + (i % 4) * 0.22, 0.65 + (i % 4) * 0.22] };
    (i % 3 === 0 ? rocksTeal : rocksDark).push(t);
  }
  addInstances(G.rock, M.platformSide, rocksDark, scene);
  addInstances(G.rock, M.teal, rocksTeal, scene);
  const arch = new THREE.Group(); arch.position.set(0, 1.2, -8.9); scene.add(arch);
  const archRing = add(G.torus, M.brassDark, arch); archRing.scale.set(3.1, 3.1, 1); archRing.rotation.x = 0.35;
  const innerRing = add(G.torus, M.brass, arch, 0, 0, 0.08); innerRing.scale.set(2.65, 2.65, 1); innerRing.rotation.x = 0.35;
  for (let i = 0; i < 5; i++) {
    const shard = add(new THREE.OctahedronGeometry(0.18 + i * 0.025, 0), M.crystal, arch, -1.8 + i * 0.9, 0.1 + Math.sin(i) * 0.5, 0.25);
    shard.rotation.set(i * 0.4, i, i * 0.2);
  }
  const stars = [];
  let seed = 9173;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 220; i++) stars.push((rand() - 0.5) * 70, 3 + rand() * 24, (rand() - 0.5) * 70 - 5);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(stars, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xb9d8e9, size: 0.055, transparent: true, opacity: 0.68 })));

  const playerRoot = new THREE.Group(); scene.add(playerRoot);
  const shadow = flat(add(G.shadow, M.shadow, playerRoot, 0, 0.105, 0)); shadow.scale.set(0.62, 0.42, 1);
  const playerModel = new THREE.Group(); playerRoot.add(playerModel);
  const cloak = add(new THREE.ConeGeometry(0.48, 1, 7), M.cloak, playerModel, 0, 0.62, 0); cloak.rotation.y = Math.PI / 7;
  add(new THREE.IcosahedronGeometry(0.34, 1), M.player, playerModel, 0, 1.08, 0);
  add(new THREE.SphereGeometry(0.22, 12, 10), M.skin, playerModel, 0, 1.52, 0.04);
  const hood = add(new THREE.ConeGeometry(0.27, 0.34, 7), M.cloak, playerModel, 0, 1.78, -0.02); hood.rotation.x = 0.08;
  const staff = add(new THREE.CylinderGeometry(0.035, 0.05, 1.25, 7), M.brass, playerModel, 0.47, 0.92, 0); staff.rotation.z = -0.12;
  add(new THREE.OctahedronGeometry(0.17, 0), M.crystal, playerModel, 0.5, 1.61, 0);
  const hatBand=add(G.torus,M.brass,playerModel,0,1.62,0);hatBand.scale.setScalar(.26);flat(hatBand);
  const shoulder=add(G.octa,M.brass,playerModel,-.34,1.04,0);shoulder.scale.set(.18,.24,.19);
  const halo = add(G.torus, basic(0xf8d797,{transparent:true,opacity:.9}), playerRoot, 0, 0.14, 0); halo.scale.setScalar(.65); flat(halo);
  const guideGeometry=new THREE.BufferGeometry();
  const guidePositions=new Float32Array(18);
  guideGeometry.setAttribute("position",new THREE.BufferAttribute(guidePositions,3));
  const guide=new THREE.LineSegments(guideGeometry,new THREE.LineBasicMaterial({color:0x95f9e6,transparent:true,opacity:.48,depthTest:false}));
  guide.frustumCulled=false;guide.visible=false;scene.add(guide);

  const enemyModels = new Map(), projectileModels = new Map(), anchorModels = new Map(), effectModels = new Map();
  function createEnemy(e) {
    const root = new THREE.Group(); scene.add(root);
    const sh = flat(add(G.shadow, M.shadow, root, 0, 0.105, 0)); sh.scale.set(e.type === "bell" ? 0.9 : 0.58, e.type === "bell" ? 0.62 : 0.42, 1);
    const body = new THREE.Group(); root.add(body);
    let core;
    if (e.type === "wisp") {
      core = add(G.ico, M.wisp.clone(), body, 0, 0.62, 0); core.scale.setScalar(0.43);
      for (let i = 0; i < 3; i++) {
        const spike = add(G.cone, M.crystal, body, Math.cos(i * 2.094) * 0.42, 0.65, Math.sin(i * 2.094) * 0.42);
        spike.scale.set(0.13, 0.42, 0.13); spike.rotation.z = -Math.cos(i * 2.094) * 0.55;
        spike.rotation.x = Math.sin(i * 2.094) * 0.55;
      }
      const h = add(G.torus, M.crystal, body, 0, 0.62, 0); h.scale.set(0.58, 0.58, 1); flat(h);
    } else if (e.type === "sentry") {
      core = add(G.octa, M.sentry.clone(), body, 0, 0.72, 0); core.scale.set(0.58, 0.68, 0.58);
      const r = add(G.torus, M.brass, body, 0, 0.72, 0); r.scale.set(0.83, 0.83, 1); r.rotation.x = 0.75;
      add(G.sphere, M.enemyCore, body, 0, 0.72, 0.48).scale.setScalar(0.15);
    } else {
      core = add(G.bell, M.bell.clone(), body, 0, 0.62, 0);
      add(G.sphere, M.brass, body, 0, 1.03, 0).scale.set(0.47, 0.22, 0.47);
      add(G.sphere, M.enemyCore, body, 0, 0.67, 0.61).scale.setScalar(0.17);
    }
    const bar = new THREE.Group(); root.add(bar);
    add(G.bar, M.healthBack, bar, 0, 1.72, 0);
    const fill = add(G.bar, M.healthFill, bar, 0, 1.72, 0.012);
    const warning = flat(add(G.thinTorus, M.warning, root, 0, 0.09, 0));
    warning.scale.setScalar(e.type === "bell" ? 2.7 : 1.5); warning.visible = false;
    let aimLine = null;
    if (e.type === "sentry") {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.38, 0, 0, 0.38, 0], 3));
      aimLine = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xff9c82, transparent: true, opacity: 0.72 }));
      scene.add(aimLine); aimLine.visible = false;
    }
    return { root, body, core, fill, bar, warning, aimLine, type: e.type };
  }
  function updateEnemy(m, e, time) {
    m.root.position.set(e.x, 0, e.z);
    m.body.position.y = 0.045 + Math.sin(time * 3.2 + e.id) * 0.055;
    m.body.rotation.y = Math.sin(time * 1.6 + e.id) * 0.18;
    m.core.material.emissiveIntensity = e.hitFlash > 0 ? 1.8 : (e.type === "wisp" ? 0.65 : 0.4);
    m.bar.position.set(0, 0, 0); m.bar.lookAt(camera.position);
    const ratio = THREE.MathUtils.clamp(e.hp / e.maxHp, 0, 1);
    m.fill.scale.x = Math.max(0.001, ratio); m.fill.position.x = -(1 - ratio) * 0.46;
    m.warning.visible = e.mode === "windup";
    if (m.warning.visible) m.warning.scale.setScalar((e.type === "bell" ? 2.7 : 1.5) * (1 + Math.sin(time * 18) * 0.055));
    if (m.aimLine) {
      m.aimLine.visible = e.mode === "aim";
      if (e.mode === "aim") {
        const p = m.aimLine.geometry.attributes.position;
        p.setXYZ(0, e.x, 0.38, e.z); p.setXYZ(1, e.targetX, 0.38, e.targetZ); p.needsUpdate = true;
      }
    }
  }
  function sync(map, entities, create, update, time, release = null) {
    const live = new Set(entities.map(e => e.id));
    for (const [id, model] of map) if (!live.has(id)) {
      scene.remove(model.root || model);
      if (model.aimLine) { scene.remove(model.aimLine); model.aimLine.geometry.dispose(); model.aimLine.material.dispose(); }
      if (model.core && model.core.material !== M.crystal && model.core.material !== M.player) model.core.material.dispose();
      if (release) release(model);
      map.delete(id);
    }
    for (const e of entities) {
      let m = map.get(e.id); if (!m) { m = create(e); map.set(e.id, m); }
      update(m, e, time);
    }
  }
  const projectilePool = [];
  function createShot(s) {
    const o = projectilePool.pop() || new THREE.Mesh(G.smallSphere, s.owner === "player" ? M.playerShot : M.enemyShot);
    if (!o.parent) scene.add(o);
    o.visible = true;
    o.material = s.owner === "player" ? M.playerShot : M.enemyShot;
    o.scale.setScalar(s.owner === "player" ? 0.16 : 0.19);
    return o;
  }
  function updateShot(o, s) { o.position.set(s.x, s.owner === "player" ? 0.72 : 0.48, s.z); }
  function createAnchor(a) { const o = add(G.torus, M.anchor, scene, a.x, 0.14, a.z); o.scale.setScalar(0.48); flat(o); return o; }
  function updateAnchor(o, a, t) { o.position.set(a.x, 0.14 + Math.sin(t * 5 + a.id) * 0.035, a.z); }

  function makeLink(points, color = 0x9bf5e9) {
    const v = [];
    for (let i = 0; i < points.length - 1; i++) {
      v.push(new THREE.Vector3(points[i].x, 0.5, points[i].z), new THREE.Vector3(points[i + 1].x, 0.5, points[i + 1].z));
    }
    if (points.length === 3) v.push(new THREE.Vector3(points[2].x, 0.5, points[2].z), new THREE.Vector3(points[0].x, 0.5, points[0].z));
    return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(v), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }));
  }
  function createEffect(e) {
    const g = new THREE.Group(); scene.add(g);
    if (e.type === "link" || e.type === "echo") g.add(makeLink(e.points, e.type === "echo" ? 0x8b9be8 : 0x9bf5e9));
    else {
      const material = new THREE.MeshBasicMaterial({ color: e.type === "slam" ? 0xff927d : 0xf4c57e, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
      const r = flat(add(G.thinTorus, material, g, 0, 0.16, 0)); g.userData.ring = r; g.userData.material = material;
    }
    g.position.set(e.x || 0, 0, e.z || 0); return g;
  }
  function updateEffect(g, e) {
    const t = 1 - e.life / e.maxLife;
    if (g.userData.ring) { g.userData.ring.scale.setScalar((e.type === "slam" ? 1.3 : 0.25) + t * 1.2); g.userData.material.opacity = Math.max(0, 0.72 * (1 - t)); }
  }
  function syncEffects(events) {
    const live = new Set(events);
    for (const [e, g] of effectModels) if (!live.has(e)) {
      scene.remove(g); if (g.userData.material) g.userData.material.dispose();
      for (const c of g.children) if (c.isLineSegments || c.isLine) { c.geometry.dispose(); c.material.dispose(); }
      effectModels.delete(e);
    }
    for (const e of events) { let g = effectModels.get(e); if (!g) { g = createEffect(e); effectModels.set(e, g); } updateEffect(g, e); }
  }

  let linkObject = null, linkRef = null;
  function resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), aspect = w / h, vh = 22;
    camera.left = -vh * aspect / 2; camera.right = vh * aspect / 2; camera.top = vh / 2; camera.bottom = -vh / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(w, h, false);
  }
  window.addEventListener("resize", resize); resize();

  function render(sim, elapsed) {
    const p = sim.player;
    playerRoot.position.set(p.x, 0, p.z);
    const ax = (sim.lastAimX ?? p.x + 1) - p.x, az = (sim.lastAimZ ?? p.z) - p.z;
    if (Math.hypot(ax, az) > 0.01) playerModel.rotation.y = Math.atan2(ax, az);
    playerModel.position.y = p.dashTimer > 0 ? 0.12 : Math.sin(elapsed * 5) * 0.025;
    halo.visible = true;
    halo.material.opacity = p.invuln>0 ? .35 : .86;
    guide.visible=sim.anchors.length>=2;
    if(guide.visible){let k=0;const a=sim.anchors,n=a.length;for(let i=0;i<(n===3?3:1);i++){const x=a[i],y=a[(i+1)%n];guidePositions.set([x.x,.19,x.z,y.x,.19,y.z],k);k+=6;}guideGeometry.setDrawRange(0,k/3);guideGeometry.attributes.position.needsUpdate=true;guide.material.opacity=p.linkCooldown>0?.22:.64;}
    sync(enemyModels, sim.enemies, createEnemy, updateEnemy, elapsed);
    sync(projectileModels, sim.projectiles, createShot, updateShot, elapsed, (o) => { o.visible = false; projectilePool.push(o); });
    sync(anchorModels, sim.anchors, createAnchor, updateAnchor, elapsed);
    syncEffects(sim.visualEvents);
    if (sim.linkFx && sim.linkFx !== linkRef) {
      if (linkObject) { scene.remove(linkObject); linkObject.geometry.dispose(); linkObject.material.dispose(); }
      linkObject = makeLink(sim.linkFx.points); scene.add(linkObject); linkRef = sim.linkFx;
    } else if (!sim.linkFx && linkObject) {
      scene.remove(linkObject); linkObject.geometry.dispose(); linkObject.material.dispose(); linkObject = null; linkRef = null;
    }
    renderer.render(scene, camera);
  }
  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
    const point = new THREE.Vector3();
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), point);
    return { x: point.x, z: point.z };
  }
  function stats() {
    return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
  }
  function dispose() {
    window.removeEventListener("resize", resize);
    const geometries = new Set(), materials = new Set();
    scene.traverse((o) => {
      if (o.geometry) geometries.add(o.geometry);
      if (o.material) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) materials.add(m);
    });
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    floorTexture.dispose();
    renderer.dispose();
  }
  return { render, screenToWorld, stats, dispose };
}