import * as THREE from 'three';

export interface DetailsRegistry {
  parent: THREE.Group;
  meshRecords?: { mesh: THREE.Mesh; pbr: THREE.Material; isAccent?: boolean }[];
  explodable?: { mesh: THREE.Object3D; baseY: number; layer: number }[];
  animators?: ((elapsed: number) => void)[];
  materials: {
    concrete: THREE.Material;
    steelDark: THREE.Material;
    tankBody: THREE.Material;
    roofMetal: THREE.Material;
    woodAccent: THREE.Material;
    tealBrand: THREE.Material;
    glass: THREE.Material;
    windowGlow: THREE.Material;
    truckOrange: THREE.Material;
  };
}

export interface ProcessDetailsStages {
  stage2: THREE.Group;
  stage3: THREE.Group;
  stage4: THREE.Group;
  stage5: THREE.Group;
  animators?: ((elapsed: number) => void)[];
  materials: {
    concrete: THREE.Material;
    steelDark: THREE.Material;
    tankBody: THREE.Material;
    roofMetal: THREE.Material;
    woodAccent: THREE.Material;
    tealBrand: THREE.Material;
    glass: THREE.Material;
    orange: THREE.Material;
  };
}

export interface DetailsController {
  updateSun?: (hour: number, grade?: 'daylight' | 'golden' | 'editorial') => void;
  dispose: () => void;
}

interface InternalCtx {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  safetyRed: THREE.MeshStandardMaterial;
  whiteTrim: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  darkRubber: THREE.MeshStandardMaterial;
  archLedMat: THREE.MeshStandardMaterial;
  poolLedMat: THREE.MeshStandardMaterial;
}

function createInternalCtx(): InternalCtx {
  const materials: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  return {
    geometries: [],
    materials,
    safetyRed: track(
      new THREE.MeshStandardMaterial({ color: '#B83624', roughness: 0.36, metalness: 0.25 }),
    ),
    whiteTrim: track(
      new THREE.MeshStandardMaterial({ color: '#EFF2F2', roughness: 0.55, metalness: 0.08 }),
    ),
    stainless: track(
      new THREE.MeshStandardMaterial({ color: '#CFD6DA', roughness: 0.24, metalness: 0.85 }),
    ),
    darkRubber: track(
      new THREE.MeshStandardMaterial({ color: '#1E2326', roughness: 0.88, metalness: 0.08 }),
    ),
    archLedMat: track(
      new THREE.MeshStandardMaterial({
        color: '#FFF4DC',
        emissive: '#FFC266',
        emissiveIntensity: 0.22,
        roughness: 0.2,
      }),
    ),
    poolLedMat: track(
      new THREE.MeshStandardMaterial({
        color: '#A6F4F9',
        emissive: '#14C4D8',
        emissiveIntensity: 0.35,
        roughness: 0.15,
      }),
    ),
  };
}

function addDet(
  ctx: InternalCtx,
  reg: DetailsRegistry,
  target: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number],
  opts?: {
    rot?: [number, number, number];
    cast?: boolean;
    receive?: boolean;
    isAccent?: boolean;
    layer?: number;
    trackExplode?: boolean;
  },
): THREE.Mesh {
  ctx.geometries.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  if (opts?.rot) mesh.rotation.set(...opts.rot);
  mesh.castShadow = opts?.cast ?? true;
  mesh.receiveShadow = opts?.receive ?? true;
  target.add(mesh);
  reg.meshRecords?.push({ mesh, pbr: mat, isAccent: opts?.isAccent });
  if ((opts?.trackExplode ?? true) && target === reg.parent) {
    reg.explodable?.push({ mesh, baseY: pos[1], layer: opts?.layer ?? 1 });
  }
  return mesh;
}

function addSimpleDet(
  ctx: InternalCtx,
  target: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number],
  rot?: [number, number, number],
  cast = true,
) {
  ctx.geometries.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  target.add(mesh);
  return mesh;
}

export function populateObjectDetails(
  reg: DetailsRegistry,
  modelKey: 'ep01' | 'ep05' | 'ep03',
): DetailsController {
  const ctx = createInternalCtx();
  const m = reg.materials;

  if (modelKey === 'ep01') {
    // Photo-matched details for EP-01 (proj-06/01-02.jpg):
    // 1. Two parked sedans (dark royal-blue & dark metallic burgundy) in white-striped parking bays
    const buildParkedSedan = (color: string, px: number, pz: number) => {
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.2,
        metalness: 0.55,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      ctx.materials.push(bodyMat);
      const car = new THREE.Group();
      car.position.set(px, 0.48, pz);
      car.rotation.y = Math.PI / 2;
      reg.parent.add(car);
      reg.explodable?.push({ mesh: car, baseY: 0.48, layer: 2 });
      addDet(ctx, reg, car, new THREE.BoxGeometry(1.12, 0.4, 2.35), bodyMat, [0, 0.4, 0], {
        trackExplode: false,
      });
      addDet(ctx, reg, car, new THREE.BoxGeometry(1.0, 0.36, 1.2), bodyMat, [0, 0.74, -0.05], {
        trackExplode: false,
      });
      addDet(ctx, reg, car, new THREE.BoxGeometry(0.95, 0.28, 1.12), m.glass, [0, 0.74, -0.05], {
        trackExplode: false,
      });
      [
        [-0.54, 0.2, 0.72],
        [0.54, 0.2, 0.72],
        [-0.54, 0.2, -0.72],
        [0.54, 0.2, -0.72],
      ].forEach(([wx, wy, wz]) => {
        addDet(ctx, reg, car, new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), ctx.darkRubber, [wx, wy, wz], {
          rot: [0, 0, Math.PI / 2],
          trackExplode: false,
        });
      });
    };
    buildParkedSedan('#1D4085', -8.8, 6.2);
    buildParkedSedan('#6E1F2A', -8.8, 7.6);
    buildParkedSedan('#254B92', -8.8, 9.0);

    // 2. Round metal manhole hatches on the dark-earth bund mound
    [-5.8, -3.8].forEach((mx) => {
      addDet(ctx, reg, reg.parent, new THREE.CylinderGeometry(0.32, 0.32, 0.12, 14), ctx.stainless, [mx, 1.32, 5.4], {
        layer: 1,
      });
    });

    // 3. Railway steel unloading walkway & articulated unloading arms along tank cars
    [-6.6, -2.0, 2.6].forEach((rz) => {
      addDet(ctx, reg, reg.parent, new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), ctx.stainless, [10.3, 2.75, rz], {
        layer: 2,
      });
      addDet(
        ctx,
        reg,
        reg.parent,
        new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8),
        ctx.stainless,
        [10.85, 3.22, rz],
        { rot: [0, 0, Math.PI / 2], layer: 2 },
      );
    });

    // 4. Two manhole lids in gravel yard beside FESCO container (exact match to proj-06/01.jpg)
    [
      [4.5, 0.5],
      [4.5, 2.6],
    ].forEach(([mx, mz]) => {
      addDet(ctx, reg, reg.parent, new THREE.CylinderGeometry(0.28, 0.28, 0.06, 14), ctx.stainless, [mx, 0.49, mz], {
        layer: 0,
        cast: false,
      });
    });

    // 5. Steel elevated access stairs up to rear loading platform (proj-06/01-02.jpg)
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      addDet(
        ctx,
        reg,
        reg.parent,
        new THREE.BoxGeometry(0.75, 0.06, 0.24),
        ctx.stainless,
        [5.8 + t * 1.4, 0.65 + t * 2.0, -0.5],
        { layer: 1 },
      );
    }
  } else if (modelKey === 'ep05') {
    // Photo-matched interior atrium core & subtle pool rim accents for EP-05 (proj-07/01-02.jpg)
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#B8C3CA',
      roughness: 0.42,
      metalness: 0.62,
    });
    ctx.materials.push(coreMat);

    // Multi-level cylindrical steel atrium core visible inside smoky-dark glass dome
    [1.6, 3.2, 4.8, 6.4].forEach((cy, idx) => {
      const r = 3.2 - idx * 0.25;
      addDet(
        ctx,
        reg,
        reg.parent,
        new THREE.TorusGeometry(r, 0.14, 8, 24),
        coreMat,
        [-2.2, cy, -1.2],
        { rot: [Math.PI / 2, 0, 0], layer: 2 },
      );
    });
    // Vertical steel atrium columns inside dome
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      addDet(
        ctx,
        reg,
        reg.parent,
        new THREE.CylinderGeometry(0.08, 0.08, 6.2, 8),
        coreMat,
        [-2.2 + Math.cos(ang) * 2.6, 3.7, -1.2 + Math.sin(ang) * 2.6],
        { layer: 2 },
      );
    }

    // Subtle warm interior dome lighting ring at evening
    addDet(
      ctx,
      reg,
      reg.parent,
      new THREE.TorusGeometry(3.8, 0.09, 6, 28),
      ctx.archLedMat,
      [-2.2, 4.6, -1.2],
      { rot: [Math.PI / 2, 0, 0], layer: 2, cast: false },
    );

    // Soft underwater turquoise edge light strip along lagoon curve
    addDet(
      ctx,
      reg,
      reg.parent,
      new THREE.TorusGeometry(5.6, 0.05, 6, 36),
      ctx.poolLedMat,
      [5.8, 0.54, 4.2],
      { rot: [Math.PI / 2, 0, 0], layer: 0, cast: false },
    );
  } else if (modelKey === 'ep03') {
    // Photo-matched EP-03 subtle up/down glowing facade wall sconces on wood panels (proj-04/01-02.jpg)
    const sconceBodyMat = new THREE.MeshStandardMaterial({
      color: '#202428',
      roughness: 0.4,
      metalness: 0.65,
    });
    ctx.materials.push(sconceBodyMat);

    // Front facade sconces (6 weathered-oak panels along Z = +4.18)
    [-8.0, -5.8, -3.6, -1.4, 0.8].forEach((sx) => {
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.42, 0.16, 0.24), sconceBodyMat, [sx, 3.1, 4.26], {
        layer: 2,
      });
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.32, 0.04, 0.18), ctx.archLedMat, [sx, 3.01, 4.26], {
        layer: 2,
        cast: false,
      });
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.32, 0.04, 0.18), ctx.archLedMat, [sx, 3.19, 4.26], {
        layer: 2,
        cast: false,
      });
    });

    // Right side facade sconces (4 weathered-oak panels along X = +9.28)
    [-4.6, -2.4, -0.2, 2.0].forEach((sz) => {
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.24, 0.16, 0.42), sconceBodyMat, [9.26, 3.1, sz], {
        layer: 2,
      });
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.18, 0.04, 0.32), ctx.archLedMat, [9.26, 3.01, sz], {
        layer: 2,
        cast: false,
      });
      addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(0.18, 0.04, 0.32), ctx.archLedMat, [9.26, 3.19, sz], {
        layer: 2,
        cast: false,
      });
    });

    // Subtle warm linear accent inside the Mashrabiya portal header (visible at sunset / Тёплый)
    addDet(ctx, reg, reg.parent, new THREE.BoxGeometry(3.4, 0.07, 0.1), ctx.archLedMat, [5.4, 5.25, 5.42], {
      layer: 2,
      cast: false,
    });
  }

  return {
    updateSun: (hour: number, grade?: 'daylight' | 'golden' | 'editorial') => {
      const isEvening = Math.max(0, Math.min(1, (hour - 16.2) / 2.6));
      const warmBoost = grade === 'golden' ? 0.55 : 0;
      ctx.archLedMat.emissiveIntensity = 0.18 + Math.max(isEvening, warmBoost) * 2.25;
      ctx.poolLedMat.emissiveIntensity = 0.3 + Math.max(isEvening, warmBoost * 0.65) * 1.4;
    },
    dispose: () => {
      ctx.geometries.forEach((g) => g.dispose());
      ctx.materials.forEach((m) => m.dispose());
    },
  };
}

export function populateProcessDetails(stages: ProcessDetailsStages): DetailsController {
  const ctx = createInternalCtx();
  const { stage2, stage3, stage4, stage5, materials: m } = stages;

  // Stage 2: Stacked construction material pallets on the side concrete apron
  [-6.8, -5.7].forEach((px, i) => {
    addSimpleDet(ctx, stage2, new THREE.BoxGeometry(0.85, 0.14, 0.85), m.woodAccent, [px, 0.52, 4.3]);
    addSimpleDet(
      ctx,
      stage2,
      new THREE.BoxGeometry(0.75, i === 0 ? 0.42 : 0.32, 0.75),
      i === 0 ? m.concrete : ctx.whiteTrim,
      [px, i === 0 ? 0.8 : 0.75, 4.3],
    );
  });

  // Stage 3: Overhead industrial bridge crane beam (amber-ochre) inside steel frame
  addSimpleDet(ctx, stage3, new THREE.BoxGeometry(0.32, 0.28, 6.8), m.orange, [-1.5, 4.18, 0]);
  addSimpleDet(ctx, stage3, new THREE.BoxGeometry(0.42, 0.24, 0.42), m.steelDark, [-1.5, 3.92, -0.8]);
  addSimpleDet(ctx, stage3, new THREE.BoxGeometry(0.05, 0.75, 0.05), ctx.stainless, [-1.5, 3.45, -0.8]);

  // Stage 4: Connecting steel pipe manifold, valve stands & steel access stair
  addSimpleDet(
    ctx,
    stage4,
    new THREE.CylinderGeometry(0.11, 0.11, 6.6, 12),
    ctx.stainless,
    [-1.2, 2.55, -0.5],
    [0, 0, Math.PI / 2],
  );
  addSimpleDet(
    ctx,
    stage4,
    new THREE.CylinderGeometry(0.09, 0.09, 6.6, 12),
    m.tealBrand,
    [-1.2, 2.55, -0.18],
    [0, 0, Math.PI / 2],
  );
  [-3.8, -1.2, 1.4].forEach((tx) => {
    addSimpleDet(ctx, stage4, new THREE.BoxGeometry(0.14, 1.1, 0.14), m.steelDark, [tx, 1.0, 2.4]);
    addSimpleDet(ctx, stage4, new THREE.TorusGeometry(0.14, 0.03, 6, 10), ctx.safetyRed, [tx, 1.62, 2.4], [Math.PI / 2, 0, 0]);
  });
  const stairSteps = 8;
  for (let i = 0; i < stairSteps; i++) {
    const t = i / (stairSteps - 1);
    const sy = 0.62 + t * 2.38;
    const sz = -2.2 + t * 1.45;
    addSimpleDet(ctx, stage4, new THREE.BoxGeometry(0.72, 0.06, 0.22), m.steelDark, [5.6, sy, sz]);
  }
  [-0.36, 0.36].forEach((ox) => {
    addSimpleDet(
      ctx,
      stage4,
      new THREE.BoxGeometry(0.05, 0.08, 2.85),
      m.steelDark,
      [5.6 + ox, 1.82, -1.48],
      [-1.02, 0, 0],
    );
  });

  // Stage 5: Vertical facade mullions, entrance canopy & second rooftop HVAC chiller
  for (let mx = -5.5; mx <= 0.5; mx += 1.5) {
    addSimpleDet(ctx, stage5, new THREE.BoxGeometry(0.09, 3.28, 0.22), m.steelDark, [mx, 2.2, 3.74]);
  }
  addSimpleDet(ctx, stage5, new THREE.BoxGeometry(3.8, 0.16, 1.35), m.steelDark, [-2.5, 3.78, 4.35]);
  addSimpleDet(ctx, stage5, new THREE.BoxGeometry(3.5, 0.05, 0.14), ctx.archLedMat, [-2.5, 3.68, 4.88], undefined, false);
  addSimpleDet(ctx, stage5, new THREE.BoxGeometry(12.6, 0.06, 0.1), ctx.archLedMat, [0, 5.2, 4.02], undefined, false);
  addSimpleDet(ctx, stage5, new THREE.BoxGeometry(1.15, 0.58, 0.88), ctx.whiteTrim, [-3.4, 5.58, -1.2]);
  const fan = addSimpleDet(ctx, stage5, new THREE.BoxGeometry(0.54, 0.05, 0.12), m.tealBrand, [-3.4, 5.92, -1.2]);
  stages.animators?.push((elapsed) => {
    fan.rotation.y = elapsed * 4.5;
  });

  return {
    dispose: () => {
      ctx.geometries.forEach((g) => g.dispose());
      ctx.materials.forEach((m) => m.dispose());
    },
  };
}
