import * as THREE from 'three';

export interface LandscapeRegistry {
  parent: THREE.Group;
  meshRecords?: { mesh: THREE.Mesh; pbr: THREE.Material; isAccent?: boolean }[];
  animators?: ((elapsed: number) => void)[];
  materials: {
    concrete: THREE.Material;
    asphalt: THREE.Material;
    grass: THREE.Material;
    steelDark: THREE.Material;
    woodAccent: THREE.Material;
    tealBrand: THREE.Material;
    water?: THREE.Material;
    steppeGrass?: THREE.Material;
    resortGrass?: THREE.Material;
    palmFrondMat?: THREE.Material;
    foliageLeafMat?: THREE.Material;
  };
}

export interface LandscapeController {
  updateSun: (hour: number) => void;
  dispose: () => void;
}

interface InternalContext {
  reg: LandscapeRegistry;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  barkMat: THREE.MeshStandardMaterial;
  foliageMats: THREE.MeshStandardMaterial[];
  hedgeMat: THREE.MeshStandardMaterial;
  lampGlowMat: THREE.MeshStandardMaterial;
  contextMat: THREE.MeshStandardMaterial;
  terrainMat: THREE.MeshStandardMaterial;
  curbMat: THREE.MeshStandardMaterial;
  umbrellaMat: THREE.MeshStandardMaterial;
  barrierRedMat: THREE.MeshStandardMaterial;
  stripeWhiteMat: THREE.MeshStandardMaterial;
  glassBoothMat: THREE.MeshPhysicalMaterial;
}

function seededRandom(seed: number) {
  let s = Math.floor(Math.abs(seed * 9973) + 17) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createInternalContext(reg: LandscapeRegistry): InternalContext {
  const materials: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  return {
    reg,
    geometries: [],
    materials,
    barkMat: track(
      new THREE.MeshStandardMaterial({
        color: '#4C3D31',
        roughness: 0.94,
        metalness: 0.02,
      }),
    ),
    foliageMats: [
      track(new THREE.MeshStandardMaterial({ color: '#4B6347', roughness: 0.86, metalness: 0.0 })),
      track(new THREE.MeshStandardMaterial({ color: '#5D7556', roughness: 0.86, metalness: 0.0 })),
      track(new THREE.MeshStandardMaterial({ color: '#3D543B', roughness: 0.86, metalness: 0.0 })),
    ],
    hedgeMat: track(
      new THREE.MeshStandardMaterial({
        color: '#3E593C',
        roughness: 0.9,
        metalness: 0.0,
      }),
    ),
    lampGlowMat: track(
      new THREE.MeshStandardMaterial({
        color: '#FFF1D0',
        emissive: '#FFB347',
        emissiveIntensity: 0.2,
        roughness: 0.2,
        metalness: 0.02,
      }),
    ),
    contextMat: track(
      new THREE.MeshStandardMaterial({
        color: '#CFDADE',
        roughness: 0.94,
        metalness: 0.02,
      }),
    ),
    terrainMat: track(
      new THREE.MeshStandardMaterial({
        color: '#D4DFE2',
        roughness: 0.96,
        metalness: 0.0,
      }),
    ),
    curbMat: track(
      new THREE.MeshStandardMaterial({
        color: '#CBD3D6',
        roughness: 0.85,
        metalness: 0.02,
      }),
    ),
    umbrellaMat: track(
      new THREE.MeshStandardMaterial({
        color: '#F4F2EC',
        roughness: 0.72,
        metalness: 0.0,
      }),
    ),
    barrierRedMat: track(
      new THREE.MeshStandardMaterial({
        color: '#C64A2B',
        roughness: 0.42,
        metalness: 0.18,
      }),
    ),
    stripeWhiteMat: track(
      new THREE.MeshStandardMaterial({
        color: '#EEF2F3',
        roughness: 0.78,
        metalness: 0.0,
      }),
    ),
    glassBoothMat: track(
      new THREE.MeshPhysicalMaterial({
        color: '#1E6F7A',
        roughness: 0.1,
        metalness: 0.18,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.74,
      }),
    ),
  };
}

function addMesh(
  ctx: InternalContext,
  target: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number],
  opts?: {
    rot?: [number, number, number];
    scale?: [number, number, number];
    cast?: boolean;
    receive?: boolean;
    isAccent?: boolean;
    record?: boolean;
  },
): THREE.Mesh {
  ctx.geometries.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  if (opts?.rot) mesh.rotation.set(...opts.rot);
  if (opts?.scale) mesh.scale.set(...opts.scale);
  mesh.castShadow = opts?.cast ?? true;
  mesh.receiveShadow = opts?.receive ?? true;
  target.add(mesh);
  if ((opts?.record ?? true) && ctx.reg.meshRecords) {
    ctx.reg.meshRecords.push({ mesh, pbr: mat, isAccent: opts?.isAccent });
  }
  return mesh;
}

function addDeciduousTree(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  scale: number,
  seed: number,
) {
  const rand = seededRandom(seed);
  const tree = new THREE.Group();
  tree.position.set(x, baseY, z);
  ctx.reg.parent.add(tree);

  const trunkH = (1.55 + rand() * 0.45) * scale;
  const trunkR = 0.12 * scale;
  addMesh(
    ctx,
    tree,
    new THREE.CylinderGeometry(trunkR * 0.68, trunkR, trunkH, 7),
    ctx.barkMat,
    [0, trunkH * 0.5, 0],
  );

  // Subtle mulch ring at base
  addMesh(
    ctx,
    tree,
    new THREE.CylinderGeometry(0.42 * scale, 0.46 * scale, 0.04, 10),
    ctx.barkMat,
    [0, 0.02, 0],
    { cast: false },
  );

  const crown = new THREE.Group();
  crown.position.y = trunkH;
  tree.add(crown);

  const count = 6;
  const leafMat = ctx.reg.materials.foliageLeafMat;
  for (let i = 0; i < count; i++) {
    const fMat = leafMat ?? ctx.foliageMats[Math.floor(rand() * ctx.foliageMats.length)];
    const r = (i === 0 ? 0.92 : 0.56 + rand() * 0.28) * scale;
    const ang = (i / (count - 1)) * Math.PI * 2 + rand() * 0.35;
    const dist = i === 0 ? 0 : (0.48 + rand() * 0.32) * scale;
    const ox = i === 0 ? 0 : Math.cos(ang) * dist;
    const oz = i === 0 ? 0 : Math.sin(ang) * dist;
    const oy = (i === 0 ? 0.72 : 0.32 + rand() * 0.58) * scale;
    addMesh(ctx, crown, new THREE.SphereGeometry(r, 10, 8), fMat, [ox, oy, oz], {
      rot: [rand() * 0.4, rand() * Math.PI, rand() * 0.4],
      scale: [1.0 + rand() * 0.18, 0.78 + rand() * 0.2, 1.0 + rand() * 0.18],
    });
  }

  ctx.reg.animators?.push((elapsed) => {
    crown.rotation.z = Math.sin(elapsed * 1.1 + seed) * 0.018;
    crown.rotation.x = Math.cos(elapsed * 0.85 + seed * 0.7) * 0.012;
  });
}

function addCypressTree(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  scale: number,
  seed: number,
) {
  const rand = seededRandom(seed);
  const tree = new THREE.Group();
  tree.position.set(x, baseY, z);
  ctx.reg.parent.add(tree);

  const trunkH = 0.9 * scale;
  addMesh(
    ctx,
    tree,
    new THREE.CylinderGeometry(0.08 * scale, 0.11 * scale, trunkH, 7),
    ctx.barkMat,
    [0, trunkH * 0.5, 0],
  );

  const crown = new THREE.Group();
  crown.position.y = trunkH * 0.75;
  tree.add(crown);

  const matA = ctx.foliageMats[Math.floor(rand() * ctx.foliageMats.length)];
  const matB = ctx.foliageMats[(Math.floor(rand() * ctx.foliageMats.length) + 1) % ctx.foliageMats.length];

  addMesh(ctx, crown, new THREE.ConeGeometry(0.62 * scale, 2.0 * scale, 8), matA, [0, 0.95 * scale, 0]);
  addMesh(ctx, crown, new THREE.ConeGeometry(0.49 * scale, 1.8 * scale, 8), matB, [0, 1.9 * scale, 0]);
  addMesh(ctx, crown, new THREE.ConeGeometry(0.32 * scale, 1.5 * scale, 8), matA, [0, 2.8 * scale, 0]);

  ctx.reg.animators?.push((elapsed) => {
    crown.rotation.z = Math.sin(elapsed * 1.2 + seed) * 0.018;
  });
}

// Realistic fanned resort palm tree with curved segmented trunk & 9 arching fronds
function addPalmTree(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  scale: number,
  seed: number,
) {
  const rand = seededRandom(seed);
  const tree = new THREE.Group();
  tree.position.set(x, baseY, z);
  tree.rotation.y = rand() * Math.PI * 2;
  ctx.reg.parent.add(tree);

  const palmTrunkMat = new THREE.MeshStandardMaterial({
    color: '#7C6B57',
    roughness: 0.94,
    metalness: 0.0,
  });
  const frondFallbackMat =
    ctx.reg.materials.palmFrondMat ??
    new THREE.MeshStandardMaterial({ color: '#567B42', roughness: 0.78, side: THREE.DoubleSide });
  if (!ctx.reg.materials.palmFrondMat) {
    ctx.materials.push(frondFallbackMat);
  }
  ctx.materials.push(palmTrunkMat);

  // Curved segmented trunk
  const segs = 6;
  let curX = 0;
  let curY = 0;
  const lean = (rand() - 0.5) * 0.18;
  for (let i = 0; i < segs; i++) {
    const h = 0.68 * scale;
    const rTop = (0.14 - i * 0.013) * scale;
    const rBot = (0.17 - i * 0.013) * scale;
    addMesh(ctx, tree, new THREE.CylinderGeometry(rTop, rBot, h + 0.09, 8), palmTrunkMat, [
      curX + lean * 0.35 * scale,
      curY + h * 0.5,
      0,
    ], { rot: [0, 0, -lean * (i + 1) * 0.28] });
    curX += lean * 0.55 * scale;
    curY += h;
  }

  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  tree.add(crown);

  // Small palm-heart hub sphere prevents black self-intersection artifacts at the crown apex
  addMesh(ctx, crown, new THREE.SphereGeometry(0.18 * scale, 8, 6), palmTrunkMat, [0, -0.05 * scale, 0]);

  // 10 gracefully arched, feathered alpha-cutout botanical palm fronds
  const fronds = 10;
  for (let f = 0; f < fronds; f++) {
    const ang = (f / fronds) * Math.PI * 2 + (rand() - 0.5) * 0.22;
    const droopAmp = 0.65 + (f % 3) * 0.28;
    const frondLen = (2.35 + rand() * 0.5) * scale;
    const frondW = (1.15 + rand() * 0.18) * scale;
    const fg = new THREE.Group();
    fg.position.set(Math.cos(ang) * 0.14 * scale, 0, Math.sin(ang) * 0.14 * scale);
    fg.rotation.y = ang;
    fg.rotation.x = -0.35 + (f % 3) * 0.22;
    crown.add(fg);

    const fGeo = new THREE.PlaneGeometry(frondW, frondLen, 4, 8);
    fGeo.translate(0, frondLen * 0.5, 0);
    const pos = fGeo.attributes.position as THREE.BufferAttribute;
    for (let vi = 0; vi < pos.count; vi++) {
      const py = pos.getY(vi);
      const px = pos.getX(vi);
      const t = Math.max(0, Math.min(1, py / frondLen));
      // Graceful arching outward bend + gentle leaflet V-fold
      pos.setZ(vi, -Math.pow(t, 1.75) * frondLen * droopAmp * 0.52 - Math.abs(px) * 0.16);
      pos.setY(vi, py * (1 - t * 0.16));
    }
    fGeo.computeVertexNormals();
    addMesh(ctx, fg, fGeo, frondFallbackMat, [0, 0, 0], { rot: [-Math.PI / 2 + 0.35, 0, 0] });
  }

  ctx.reg.animators?.push((elapsed) => {
    crown.rotation.z = Math.sin(elapsed * 1.1 + seed) * 0.028;
    crown.rotation.x = Math.cos(elapsed * 0.9 + seed * 0.6) * 0.02;
  });
}

function addHedgeStrip(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  w: number,
  h: number,
  d: number,
  rotY = 0,
) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  grp.rotation.y = rotY;
  ctx.reg.parent.add(grp);

  addMesh(ctx, grp, new THREE.BoxGeometry(w, h, d), ctx.hedgeMat, [0, h * 0.5, 0]);

  const alongX = w >= d;
  const span = alongX ? w : d;
  const step = Math.max(0.75, Math.min(1.15, (alongX ? d : w) * 1.4));
  const count = Math.max(2, Math.floor(span / step));
  const r = Math.min(h * 0.48, (alongX ? d : w) * 0.58);

  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1) - 0.5) * (span - r * 0.8);
    const ox = alongX ? t : 0;
    const oz = alongX ? 0 : t;
    const mat = i % 2 === 0 ? ctx.foliageMats[0] : ctx.foliageMats[1];
    addMesh(ctx, grp, new THREE.DodecahedronGeometry(r, 0), mat, [ox, h * 0.92, oz], {
      scale: [1.1, 0.58, 1.1],
      cast: false,
    });
  }
}

function addStreetLamp(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  height: number,
  rotY = 0,
  isFloodlight = false,
) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  grp.rotation.y = rotY;
  ctx.reg.parent.add(grp);

  const { steelDark } = ctx.reg.materials;

  // Base flange
  addMesh(
    ctx,
    grp,
    new THREE.CylinderGeometry(isFloodlight ? 0.28 : 0.16, isFloodlight ? 0.34 : 0.2, 0.22, 8),
    ctx.reg.materials.concrete,
    [0, 0.11, 0],
  );
  // Tapered pole
  addMesh(
    ctx,
    grp,
    new THREE.CylinderGeometry(isFloodlight ? 0.08 : 0.048, isFloodlight ? 0.16 : 0.09, height, 8),
    steelDark,
    [0, height * 0.5 + 0.1, 0],
  );

  const lampHaloMat = new THREE.MeshBasicMaterial({
    color: '#FFD07A',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  ctx.materials.push(lampHaloMat);

  if (isFloodlight) {
    // Dual industrial LED crossarm
    addMesh(ctx, grp, new THREE.BoxGeometry(1.45, 0.12, 0.14), steelDark, [0, height + 0.12, 0]);
    [-0.48, 0.48].forEach((ox) => {
      addMesh(ctx, grp, new THREE.BoxGeometry(0.46, 0.16, 0.34), steelDark, [ox, height + 0.22, 0.18], {
        rot: [0.35, 0, 0],
      });
      addMesh(
        ctx,
        grp,
        new THREE.BoxGeometry(0.44, 0.09, 0.3),
        ctx.lampGlowMat,
        [ox, height + 0.14, 0.22],
        { rot: [0.35, 0, 0], cast: false, isAccent: true },
      );
      addMesh(
        ctx,
        grp,
        new THREE.SphereGeometry(0.42, 10, 8),
        lampHaloMat,
        [ox, height + 0.06, 0.24],
        { cast: false, receive: false, record: false },
      );
    });
  } else {
    // Sleek architectural arm & luminaire
    addMesh(ctx, grp, new THREE.BoxGeometry(0.08, 0.08, 0.68), steelDark, [0, height + 0.08, 0.3]);
    addMesh(ctx, grp, new THREE.BoxGeometry(0.28, 0.1, 0.52), steelDark, [0, height + 0.1, 0.56]);
    addMesh(
      ctx,
      grp,
      new THREE.BoxGeometry(0.26, 0.08, 0.46),
      ctx.lampGlowMat,
      [0, height + 0.04, 0.56],
      { cast: false, isAccent: true },
    );
    addMesh(
      ctx,
      grp,
      new THREE.SphereGeometry(0.32, 10, 8),
      lampHaloMat,
      [0, height - 0.04, 0.56],
      { cast: false, receive: false, record: false },
    );
  }
}

function addParkBench(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  rotY = 0,
) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  grp.rotation.y = rotY;
  ctx.reg.parent.add(grp);

  // Two concrete supports
  [-0.58, 0.58].forEach((ox) => {
    addMesh(ctx, grp, new THREE.BoxGeometry(0.14, 0.36, 0.48), ctx.reg.materials.concrete, [ox, 0.18, 0]);
  });
  // Seat slats
  [-0.12, 0.04, 0.2].forEach((oz) => {
    addMesh(ctx, grp, new THREE.BoxGeometry(1.48, 0.06, 0.12), ctx.reg.materials.woodAccent, [0, 0.39, oz]);
  });
  // Backrest slats
  [0.56, 0.72].forEach((oy) => {
    addMesh(
      ctx,
      grp,
      new THREE.BoxGeometry(1.48, 0.11, 0.05),
      ctx.reg.materials.woodAccent,
      [0, oy, -0.22],
      { rot: [-0.14, 0, 0] },
    );
  });
}

// Minimalist architectural maquette human figure for instant human scale
function addScaleFigure(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  rotY: number,
  colorHex: string,
) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  grp.rotation.y = rotY;
  ctx.reg.parent.add(grp);

  const figMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.72,
    metalness: 0.04,
  });
  ctx.materials.push(figMat);

  // Subtle legs / coat silhouette
  addMesh(ctx, grp, new THREE.CylinderGeometry(0.11, 0.14, 0.82, 8), figMat, [0, 0.41, 0], {
    isAccent: colorHex === '#006570',
  });
  // Head
  addMesh(ctx, grp, new THREE.SphereGeometry(0.115, 8, 8), ctx.umbrellaMat, [0, 0.96, 0]);
}

// Low 0.78m architectural glowing garden bollard
function addPathBollard(ctx: InternalContext, x: number, z: number, baseY: number) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  ctx.reg.parent.add(grp);

  addMesh(ctx, grp, new THREE.CylinderGeometry(0.08, 0.09, 0.72, 8), ctx.reg.materials.steelDark, [0, 0.36, 0]);
  addMesh(ctx, grp, new THREE.CylinderGeometry(0.086, 0.086, 0.11, 8), ctx.lampGlowMat, [0, 0.6, 0], {
    cast: false,
    isAccent: true,
  });
  addMesh(ctx, grp, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8), ctx.reg.materials.steelDark, [0, 0.7, 0]);
}

// Layered ornamental steppe grass & flowering sage/cream shrub bed
function addOrnamentalBed(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  w: number,
  d: number,
  seed: number,
) {
  const rand = seededRandom(seed);
  const sageMat = new THREE.MeshStandardMaterial({ color: '#7D8E70', roughness: 0.9 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#DBD3C1', roughness: 0.88 });
  ctx.materials.push(sageMat, creamMat);

  addMesh(ctx, ctx.reg.parent, new THREE.BoxGeometry(w, 0.14, d), ctx.curbMat, [x, baseY + 0.07, z], {
    cast: false,
  });
  addMesh(ctx, ctx.reg.parent, new THREE.BoxGeometry(w - 0.16, 0.08, d - 0.16), ctx.barkMat, [x, baseY + 0.12, z], {
    cast: false,
  });

  const count = Math.max(4, Math.floor((w * d) * 2.2));
  for (let i = 0; i < count; i++) {
    const ox = (rand() - 0.5) * Math.max(0.2, w - 0.42);
    const oz = (rand() - 0.5) * Math.max(0.2, d - 0.42);
    const r = 0.16 + rand() * 0.14;
    const mat = i % 4 === 0 ? creamMat : i % 2 === 0 ? sageMat : ctx.foliageMats[0];
    addMesh(
      ctx,
      ctx.reg.parent,
      new THREE.DodecahedronGeometry(r, 0),
      mat,
      [x + ox, baseY + 0.24 + r * 0.3, z + oz],
      { scale: [1.1, 0.65, 1.0], cast: false },
    );
  }
}

// Crisp white pedestrian zebra crossing stripes
function addCrosswalk(
  ctx: InternalContext,
  x: number,
  z: number,
  baseY: number,
  width: number,
  rotY = 0,
) {
  const grp = new THREE.Group();
  grp.position.set(x, baseY, z);
  grp.rotation.y = rotY;
  ctx.reg.parent.add(grp);

  const stripes = Math.max(4, Math.floor(width / 0.62));
  for (let i = 0; i < stripes; i++) {
    const ox = (i - (stripes - 1) / 2) * (width / stripes);
    addMesh(ctx, grp, new THREE.BoxGeometry(0.32, 0.016, 1.75), ctx.stripeWhiteMat, [ox, 0, 0], {
      cast: false,
    });
  }
}

export function populateSiteLandscape(
  reg: LandscapeRegistry,
  modelKey: 'ep01' | 'ep05' | 'ep03',
): LandscapeController {
  const ctx = createInternalContext(reg);

  if (modelKey === 'ep01') {
    const yardTop = 0.44;
    // Textured olive steppe grass ground plane (ZERO flat colors!)
    const steppeMat = reg.materials.steppeGrass ?? reg.materials.grass;
    addMesh(ctx, reg.parent, new THREE.PlaneGeometry(140, 140), steppeMat, [0, -0.015, 0], {
      rot: [-Math.PI / 2, 0, 0],
      cast: false,
      receive: true,
      record: false,
    });

    // Sleek dark-gray front access apron leading out to road
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(7.2, 0.08, 7.6), reg.materials.asphalt, [-0.5, 0.2, 13.8], {
      cast: false,
    });
    addCrosswalk(ctx, -0.5, 13.8, 0.255, 5.4, 0);

    // Compact KPP security booth (clean white + dark roof matching proj-06 palette)
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#EFF1F2', roughness: 0.72 });
    ctx.materials.push(whiteMat);
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(2.3, 2.0, 1.8), whiteMat, [-3.3, 1.0, 12.1]);
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(2.5, 0.16, 2.0), reg.materials.steelDark, [-3.3, 2.08, 12.1]);
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(1.8, 0.78, 1.84), ctx.glassBoothMat, [-3.3, 1.32, 12.1]);

    // Distant dark-gray neighboring warehouse block (top-left of proj-06/02.jpg)
    const distantWarehouseMat = new THREE.MeshStandardMaterial({ color: '#4B5056', roughness: 0.9, metalness: 0.08 });
    ctx.materials.push(distantWarehouseMat);
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(8.5, 5.2, 10.5), distantWarehouseMat, [-21.5, 2.6, -5.0], {
      cast: false,
      record: false,
    });

    // Sleek thin dark-steel yard light poles matching proj-06/01.jpg
    [
      [-13.8, -9.8, 0],
      [-5.2, -9.8, 0],
      [3.4, -9.8, 0],
      [-13.8, 9.8, Math.PI],
      [-4.2, 9.8, Math.PI],
      [5.4, 9.8, Math.PI],
      [13.6, 9.6, Math.PI],
    ].forEach(([lx, lz, rot]) => {
      addStreetLamp(ctx, lx, lz, yardTop, 5.4, rot, false);
    });

    // 3 wooden benches right in front of the modular ABK (proj-06/01.jpg)
    [-6.3, -5.0, -3.7].forEach((bx) => {
      addParkBench(ctx, bx, 2.55, yardTop, 0);
    });

    // Organic windbreak perimeter tree belt outside north, west & front edges
    for (let i = 0; i < 8; i++) {
      const tx = -15.5 + i * 4.4;
      if (i % 2 === 0) addDeciduousTree(ctx, tx, -13.0, 0.02, 1.2 + (i % 3) * 0.14, 11 + i);
      else addCypressTree(ctx, tx, -12.6, 0.02, 1.15, 31 + i);
    }
    [-8.5, -2.5, 3.5, 9.5].forEach((tz, i) => {
      addDeciduousTree(ctx, -16.8, tz, 0.02, 1.15 + (i % 2) * 0.18, 51 + i);
      addCypressTree(ctx, 16.8, tz, 0.02, 1.18, 71 + i);
    });
    [-12.2, -8.0, 7.6, 12.2].forEach((tx, idx) => {
      addDeciduousTree(ctx, tx, 12.8, 0.02, 1.12, 91 + idx);
    });
  } else if (modelKey === 'ep05') {
    const plazaY = 0.45;
    // Expansive textured sunlit resort green lawn (ZERO flat colors!)
    const resortGrassMat = reg.materials.resortGrass ?? reg.materials.grass;
    addMesh(ctx, reg.parent, new THREE.PlaneGeometry(150, 150), resortGrassMat, [0, -0.015, 0], {
      rot: [-Math.PI / 2, 0, 0],
      cast: false,
      receive: true,
      record: false,
    });

    // Dark rubber kids' playground zone (front-left of proj-07/01.jpg)
    addMesh(ctx, reg.parent, new THREE.CylinderGeometry(4.4, 4.4, 0.08, 28), reg.materials.asphalt, [-9.2, 0.46, 5.6], {
      cast: false,
    });
    // Colorful kids' play tower inside playground
    const playRed = new THREE.MeshStandardMaterial({ color: '#D94A38', roughness: 0.45 });
    const playBlue = new THREE.MeshStandardMaterial({ color: '#2B8FC2', roughness: 0.45 });
    ctx.materials.push(playRed, playBlue);
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(1.5, 1.3, 1.5), playBlue, [-9.8, 1.15, 5.4]);
    addMesh(ctx, reg.parent, new THREE.ConeGeometry(1.25, 0.85, 4), playRed, [-9.8, 2.15, 5.4], { rot: [0, Math.PI / 4, 0] });
    addMesh(ctx, reg.parent, new THREE.CylinderGeometry(0.85, 0.85, 0.65, 12), ctx.curbMat, [-7.2, 0.8, 4.2]);

    // Curving textured resort pedestrian walkways
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(2.2, 0.06, 28), ctx.curbMat, [-15.2, 0.03, 1.5], {
      rot: [0, 0.14, 0],
      cast: false,
    });
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(2.0, 0.06, 24), ctx.curbMat, [16.4, 0.03, 2.5], {
      rot: [0, -0.18, 0],
      cast: false,
    });

    // 18 feathered botanical palm trees framing the lagoon, central island & resort lawn!
    [
      [-13.5, 4.2, 1.15],
      [-12.8, 9.6, 1.05],
      [-14.2, -3.5, 1.2],
      [-10.2, -9.8, 1.08],
      [-4.2, -11.2, 1.12],
      [2.8, -10.8, 1.15],
      [12.2, -9.4, 1.08],
      [14.8, -2.5, 1.15],
      [14.6, 4.6, 1.1],
      [12.4, 9.8, 1.05],
      [5.4, 11.4, 1.12],
      [-3.5, 11.6, 1.05],
      [-8.5, 11.2, 1.0],
      [1.2, 12.2, 1.08],
      // Trees on the green palm island inside the lagoon!
      [4.2, 6.2, 0.96],
      [5.1, 6.9, 0.82],
      // Rear lawn palms beside hotel wing
      [10.2, -11.4, 1.2],
      [-15.4, 8.2, 1.1],
    ].forEach(([px, pz, sc], idx) => {
      addPalmTree(ctx, px, pz, pz > -9 && pz < 9 && px > -12 && px < 12 ? plazaY : 0.02, sc, 901 + idx);
    });

    // Scattered organic shrubs & distant city skyline silhouettes on far horizon
    [
      [-14.0, 6.5],
      [14.2, 7.2],
      [13.4, -7.0],
      [-12.2, -7.2],
      [1.8, 10.6],
      [7.8, 10.8],
    ].forEach(([hx, hz]) => addHedgeStrip(ctx, hx, hz, 0.04, 1.8, 0.55, 1.1));

    const skylineMat = new THREE.MeshStandardMaterial({ color: '#CBD6DE', roughness: 0.95 });
    ctx.materials.push(skylineMat);
    [
      [-44, -46, 5, 14, 5],
      [-36, -48, 4.5, 19, 4.5],
      [-28, -46, 6, 11, 5],
      [-20, -49, 4, 16, 4],
      [26, -47, 5, 15, 5],
      [34, -49, 4.5, 22, 4.5],
      [42, -46, 6, 13, 5],
    ].forEach(([sx, sz, sw, sh, sd]) => {
      addMesh(ctx, reg.parent, new THREE.BoxGeometry(sw, sh, sd), skylineMat, [sx, sh * 0.5, sz], {
        cast: false,
        record: false,
      });
    });

    // Resort guests in scale
    addScaleFigure(ctx, -6.5, 7.2, plazaY, 1.0, '#FFFFFF');
    addScaleFigure(ctx, -1.2, 7.0, plazaY, -0.4, '#333333');
    addScaleFigure(ctx, 2.2, 6.2, plazaY, 2.2, '#006570');
    addScaleFigure(ctx, -8.8, 7.2, plazaY, 0.5, '#D94A38');
  } else if (modelKey === 'ep03') {
    // Wide textured dark-charcoal asphalt forecourt (ZERO flat colors!)
    addMesh(ctx, reg.parent, new THREE.PlaneGeometry(140, 140), reg.materials.asphalt, [0, -0.015, 0], {
      rot: [-Math.PI / 2, 0, 0],
      cast: false,
      receive: true,
      record: false,
    });

    // Crisp textured sunlit lawn strips hugging the building base (proj-04/01-02.jpg)
    const lawnEdgeMat = reg.materials.resortGrass ?? reg.materials.grass;
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(14.5, 0.08, 1.4), lawnEdgeMat, [-3.0, 0.04, 4.95], {
      cast: false,
    });
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(1.4, 0.08, 10.6), lawnEdgeMat, [10.3, 0.04, -1.4], {
      cast: false,
    });
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(1.6, 0.08, 11.4), lawnEdgeMat, [-10.8, 0.04, -0.5], {
      cast: false,
    });

    // Tall lush organic multi-cluster deciduous trees flanking left, right & rear (proj-04/01-02.jpg!)
    [
      [-12.6, -2.5, 1.8],
      [-13.8, 1.8, 1.5],
      [-11.8, -6.8, 1.7],
      [12.2, -3.2, 1.85],
      [13.4, 1.4, 1.55],
      [11.4, -7.2, 1.75],
      [-3.5, -9.2, 1.7],
      [4.5, -9.4, 1.75],
    ].forEach(([tx, tz, sc], idx) => {
      addDeciduousTree(ctx, tx, tz, 0.02, sc, 1101 + idx);
    });

    // Distant soft cool-gray urban context silhouettes behind the flanking trees
    const ctxUrbanMat = new THREE.MeshStandardMaterial({ color: '#CFD8DC', roughness: 0.94 });
    ctx.materials.push(ctxUrbanMat);
    [
      [-26, -22, 12, 8.5, 9],
      [-8, -26, 14, 7.2, 8],
      [12, -25, 13, 9.0, 9],
      [28, -18, 10, 7.5, 10],
    ].forEach(([cx, cz, cw, ch, cd]) => {
      addMesh(ctx, reg.parent, new THREE.BoxGeometry(cw, ch, cd), ctxUrbanMat, [cx, ch * 0.5, cz], {
        cast: false,
        record: false,
      });
    });

    // Subtle ground facade-edge uplight markers (barely visible by day, warm glow by evening)
    [-8.0, -4.8, -1.6, 1.6].forEach((bx) => addPathBollard(ctx, bx, 5.15, 0.08));

    // Architectural scale figures in dark business suits matching proj-04/01.jpg!
    addScaleFigure(ctx, 1.4, 9.2, 0.0, 0.6, '#23272B');
    addScaleFigure(ctx, 6.2, 7.2, 0.0, -0.8, '#1B1F23');
    addScaleFigure(ctx, 10.8, 11.4, 0.0, -0.5, '#2A2E33');
    addScaleFigure(ctx, -9.2, 8.6, 0.0, 1.2, '#3C4147');
  }

  return {
    updateSun: (hour: number) => {
      const nightAmt =
        hour >= 17.0
          ? Math.min(1, (hour - 17.0) / 3.0)
          : hour <= 6.8
            ? Math.min(1, (6.8 - hour) / 1.5)
            : 0;
      ctx.lampGlowMat.emissiveIntensity = 0.2 + nightAmt * 3.4;
      // Gently fade in halo spheres placed on luminaires at sunset/night
      ctx.materials.forEach((m) => {
        if (m instanceof THREE.MeshBasicMaterial && m.color.getHexString() === 'ffd07a') {
          m.opacity = nightAmt * 0.52;
        }
      });
    },
    dispose: () => {
      ctx.geometries.forEach((g) => g.dispose());
      ctx.materials.forEach((m) => m.dispose());
    },
  };
}

export function populateProcessLandscape(
  reg: LandscapeRegistry,
): LandscapeController {
  const ctx = createInternalContext(reg);

  // Subtle surrounding ground apron
  addMesh(
    ctx,
    reg.parent,
    new THREE.PlaneGeometry(60, 56),
    ctx.terrainMat,
    [0, -0.02, 1.0],
    { rot: [-Math.PI / 2, 0, 0], cast: false, receive: true, record: false },
  );

  // Front asphalt access road completely clear IN FRONT of the 16x11 slab (slab ends at z=+5.5)
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(24, 0.08, 2.6), reg.materials.asphalt, [0, 0.04, 7.2], {
    cast: false,
  });
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(24, 0.12, 0.24), ctx.curbMat, [0, 0.06, 5.8], {
    cast: false,
  });
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(24, 0.12, 0.24), ctx.curbMat, [0, 0.06, 8.6], {
    cast: false,
  });
  for (let dx = -10.4; dx <= 10.4; dx += 2.6) {
    addMesh(ctx, reg.parent, new THREE.BoxGeometry(1.15, 0.015, 0.1), ctx.stripeWhiteMat, [dx, 0.088, 7.2], {
      cast: false,
    });
  }

  // Landscaped rear & side lawn strips
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(24, 0.08, 3.2), reg.materials.grass, [0, 0.04, -7.2], {
    cast: false,
  });
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(3.4, 0.08, 11.4), reg.materials.grass, [-9.8, 0.04, -0.2], {
    cast: false,
  });
  addMesh(ctx, reg.parent, new THREE.BoxGeometry(3.4, 0.08, 11.4), reg.materials.grass, [9.8, 0.04, -0.2], {
    cast: false,
  });

  // Perimeter hedges
  addHedgeStrip(ctx, -4.6, -6.2, 0.08, 5.2, 0.52, 0.45);
  addHedgeStrip(ctx, 4.6, -6.2, 0.08, 5.2, 0.52, 0.45);

  // 6 + 4 additional crisp architectural trees framing the construction site
  addDeciduousTree(ctx, -10.0, -6.6, 0.08, 0.92, 501);
  addCypressTree(ctx, -9.8, -1.6, 0.08, 0.98, 502);
  addDeciduousTree(ctx, -9.8, 3.4, 0.08, 0.85, 503);
  addDeciduousTree(ctx, 10.0, -6.4, 0.08, 0.94, 504);
  addCypressTree(ctx, 9.8, -1.4, 0.08, 1.0, 505);
  addDeciduousTree(ctx, 0.2, -7.8, 0.08, 0.9, 506);
  addCypressTree(ctx, -5.6, -7.9, 0.08, 1.02, 507);
  addCypressTree(ctx, 5.6, -7.9, 0.08, 0.96, 508);
  addDeciduousTree(ctx, 9.8, 3.2, 0.08, 0.86, 509);
  addDeciduousTree(ctx, -11.2, 9.6, 0.02, 0.88, 510);

  // Ornamental beds, glowing bollards & inspecting architectural scale figures (clear of road z=5.8..8.6)
  addOrnamentalBed(ctx, -9.6, 0.9, 0.08, 1.8, 2.2, 831);
  addOrnamentalBed(ctx, 9.6, 0.9, 0.08, 1.8, 2.2, 832);
  [
    [-8.4, 5.2],
    [8.4, 5.2],
    [-8.4, -4.8],
    [8.4, -4.8],
  ].forEach(([bx, bz]) => addPathBollard(ctx, bx, bz, 0.08));
  addScaleFigure(ctx, -4.2, 4.9, 0.45, 0.3, '#006570');
  addScaleFigure(ctx, -3.4, 4.8, 0.45, -0.5, '#333333');
  addCrosswalk(ctx, 2.5, 7.2, 0.09, 2.0, Math.PI / 2);

  // 4 industrial yard light poles along the outer edge of the access road & rear corners
  [
    [-8.6, 9.1, Math.PI],
    [8.6, 9.1, Math.PI],
    [-8.8, -6.0, 0],
    [8.8, -6.0, 0],
  ].forEach(([lx, lz, rot]) => {
    addStreetLamp(ctx, lx, lz, 0.08, 4.8, rot, true);
  });

  return {
    updateSun: (hour: number) => {
      const isEvening = Math.max(0, Math.min(1, (hour - 16.5) / 2.5));
      ctx.lampGlowMat.emissiveIntensity = 0.25 + isEvening * 2.0;
    },
    dispose: () => {
      ctx.geometries.forEach((g) => g.dispose());
      ctx.materials.forEach((m) => m.dispose());
    },
  };
}
