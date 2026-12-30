import * as THREE from 'three';
import { createLightPoolTexture } from './architecturalTextures';
import {
  AgentExplodablePart,
  AgentMeshRecord,
  createLivingAgentsSystem,
} from './livingIndustrialAgents';

export interface IndustrialDioramaMaterials {
  asphalt: THREE.Material;
  concrete: THREE.Material;
  grass: THREE.Material;
  steppeGrass?: THREE.Material;
  steelDark: THREE.Material;
  tankBody: THREE.Material;
  tealBrand: THREE.Material;
  glass: THREE.Material;
  windowGlow: THREE.Material;
  foliageLeafMat?: THREE.Material;
}

export interface IndustrialDioramaController {
  update: (elapsed: number, dt: number, camera: THREE.Camera) => void;
  updateSun: (hour: number, nightFactor: number) => void;
  dispose: () => void;
}

function seededRandom(seed: number) {
  let s = Math.floor(Math.abs(seed * 7919) + 13) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

/**
 * Flagship EP-00 Industrial Process Complex Diorama
 * Ultra-crisp rounded-corner studio maquette with distillation column, braced reactor tower,
 * striped exhaust stack, multi-level pipe racks, vertical/horizontal storage vessels,
 * KPP booth, perimeter security fence, ring road with dashed markings & zebra crosswalks,
 * restrained perimeter vegetation, functional night lighting, articulated PPE workers,
 * and moving vehicles with physically rotating wheels.
 */
export function buildIndustrialDiorama(
  parent: THREE.Group,
  meshRecords: AgentMeshRecord[],
  explodable: AgentExplodablePart[],
  mats: IndustrialDioramaMaterials,
): IndustrialDioramaController {
  const geometries: THREE.BufferGeometry[] = [];
  const localMaterials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const pointLights: THREE.PointLight[] = [];
  const treeCrowns: { group: THREE.Group; seed: number }[] = [];
  const beacons: { mat: THREE.MeshStandardMaterial; phase: number }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMaterials.push(m);
    return m;
  };

  // ===== CALIBRATED INDUSTRIAL PBR MATERIALS =====
  const plinthMat = trackMat(new THREE.MeshStandardMaterial({ color: '#DDE2E5', roughness: 0.84, metalness: 0.04 }));
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ color: '#C5CDD2', roughness: 0.8, metalness: 0.04 }));
  const sidewalkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#D7DDE0', roughness: 0.78, metalness: 0.03 }));
  const whitePaintMat = trackMat(new THREE.MeshStandardMaterial({ color: '#F0F3F4', roughness: 0.68, metalness: 0.06 }));
  const precastHallMat = trackMat(new THREE.MeshStandardMaterial({ color: '#D4D9DC', roughness: 0.78, metalness: 0.06 }));
  const darkRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: '#394046', roughness: 0.88, metalness: 0.14 }));
  const dockDoorMat = trackMat(new THREE.MeshStandardMaterial({ color: '#9AA3A8', roughness: 0.56, metalness: 0.35 }));
  const stainlessMat = trackMat(new THREE.MeshStandardMaterial({ color: '#C5CDD2', roughness: 0.28, metalness: 0.82 }));
  const silverPipeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#B7C0C6', roughness: 0.32, metalness: 0.76 }));
  const yellowSafetyMat = trackMat(new THREE.MeshStandardMaterial({ color: '#E3B61F', roughness: 0.42, metalness: 0.16 }));
  const stackDarkBandMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2F363B', roughness: 0.5, metalness: 0.45 }));
  const tankRimRedMat = trackMat(new THREE.MeshStandardMaterial({ color: '#C44D2B', roughness: 0.38, metalness: 0.22 }));
  const fencePostMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6E787E', roughness: 0.45, metalness: 0.65 }));
  const fenceMeshMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#8E99A0',
    roughness: 0.5,
    metalness: 0.55,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
  }));
  const markingWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: '#EEF1F2', roughness: 0.76, metalness: 0.0 }));
  const barrierRedMat = trackMat(new THREE.MeshStandardMaterial({ color: '#CC3E2A', roughness: 0.4, metalness: 0.2 }));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#534538', roughness: 0.94, metalness: 0.0 }));
  const grassVergeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6C7D60', roughness: 0.95, metalness: 0.0 }));
  const shrubMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: '#55694B', roughness: 0.88 })),
    trackMat(new THREE.MeshStandardMaterial({ color: '#627756', roughness: 0.88 })),
  ];
  const lampLensMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FFF4D8',
    emissive: '#FFC86A',
    emissiveIntensity: 0.2,
    roughness: 0.18,
  }));
  const workLightMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FFEBC4',
    emissive: '#FFB952',
    emissiveIntensity: 0.18,
    roughness: 0.2,
  }));

  const poolTex = createLightPoolTexture('#FFD580');
  textures.push(poolTex);
  const lightPoolMat = trackMat(new THREE.MeshBasicMaterial({
    map: poolTex,
    color: '#FFD580',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  const lampHaloMat = trackMat(new THREE.MeshBasicMaterial({
    color: '#FFD27D',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));

  const add = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    opts?: {
      rot?: [number, number, number];
      scale?: [number, number, number];
      cast?: boolean;
      receive?: boolean;
      isAccent?: boolean;
      layer?: number;
      record?: boolean;
    },
  ): THREE.Mesh => {
    trackGeo(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    if (opts?.rot) mesh.rotation.set(...opts.rot);
    if (opts?.scale) mesh.scale.set(...opts.scale);
    mesh.castShadow = opts?.cast ?? true;
    mesh.receiveShadow = opts?.receive ?? true;
    parent.add(mesh);
    if (opts?.record ?? true) {
      meshRecords.push({ mesh, pbr: mat, isAccent: opts?.isAccent });
      explodable.push({ mesh, baseY: pos[1], layer: opts?.layer ?? 0 });
    }
    return mesh;
  };

  // ===== 1. ROUNDED-CORNER ARCHITECTURAL STUDIO PLINTH (36 x 28) =====
  const plinthShape = createRoundedRectShape(36, 28, 1.6);
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
    depth: 0.4,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 3,
    curveSegments: 10,
  });
  plinthGeo.rotateX(Math.PI / 2);
  add(plinthGeo, plinthMat, [0, 0.4, 0], { cast: true, receive: true, layer: 0 });
  const topY = 0.48;

  // Inner core process concrete pad
  add(new THREE.BoxGeometry(20.6, 0.06, 13.8), mats.concrete, [0.3, topY + 0.03, 0], {
    cast: false,
    receive: true,
    layer: 0,
  });

  // ===== 2. PERIMETER ASPHALT RING ROAD (centerline x=-12.6/+13.2, z=-9.4/+9.4, width 2.8) =====
  const roadY = topY + 0.025;
  add(new THREE.BoxGeometry(28.6, 0.05, 2.8), mats.asphalt, [0.3, roadY, -9.4], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(28.6, 0.05, 2.8), mats.asphalt, [0.3, roadY, 9.4], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(2.8, 0.05, 16.0), mats.asphalt, [-12.6, roadY, 0], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(2.8, 0.05, 16.0), mats.asphalt, [13.2, roadY, 0], { cast: false, layer: 0 });

  // South-west exterior access apron leading out toward site entrance
  add(new THREE.BoxGeometry(3.4, 0.05, 3.2), mats.asphalt, [-12.6, roadY, 12.3], { cast: false, layer: 0 });
  // East parking bay (3 compact marked slots outside east fence? No, tucked along outer south-east apron inside fence)
  add(new THREE.BoxGeometry(5.6, 0.05, 2.0), mats.asphalt, [7.6, roadY, 11.7], { cast: false, layer: 0 });
  [5.6, 7.6, 9.6].forEach((px) => {
    add(new THREE.BoxGeometry(0.08, 0.015, 1.7), markingWhiteMat, [px, roadY + 0.032, 11.7], { cast: false, layer: 0 });
  });

  // White dashed centerlines along all 4 ring road straights
  for (let x = -10.2; x <= 10.8; x += 2.2) {
    add(new THREE.BoxGeometry(1.05, 0.014, 0.09), markingWhiteMat, [x, roadY + 0.032, -9.4], { cast: false, layer: 0 });
    add(new THREE.BoxGeometry(1.05, 0.014, 0.09), markingWhiteMat, [x, roadY + 0.032, 9.4], { cast: false, layer: 0 });
  }
  for (let z = -6.8; z <= 6.8; z += 2.2) {
    add(new THREE.BoxGeometry(0.09, 0.014, 1.05), markingWhiteMat, [-12.6, roadY + 0.032, z], { cast: false, layer: 0 });
    add(new THREE.BoxGeometry(0.09, 0.014, 1.05), markingWhiteMat, [13.2, roadY + 0.032, z], { cast: false, layer: 0 });
  }

  // 4 White zebra pedestrian crossings (West KPP, South, North, East)
  const addZebra = (x: number, z: number, span: number, alongZ: boolean) => {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * (span / count);
      if (alongZ) {
        add(new THREE.BoxGeometry(1.55, 0.016, 0.24), markingWhiteMat, [x, roadY + 0.033, z + off], { cast: false, layer: 0 });
      } else {
        add(new THREE.BoxGeometry(0.24, 0.016, 1.55), markingWhiteMat, [x + off, roadY + 0.033, z], { cast: false, layer: 0 });
      }
    }
  };
  addZebra(-12.6, 5.4, 2.2, true); // In front of KPP
  addZebra(-5.2, 9.4, 2.2, false); // South tank-farm crossing
  addZebra(13.2, -3.2, 2.2, true); // East warehouse crossing
  addZebra(2.4, -9.4, 2.2, false); // North crossing

  // Stop bar near KPP gate
  add(new THREE.BoxGeometry(1.3, 0.016, 0.16), markingWhiteMat, [-11.9, roadY + 0.033, 7.2], { cast: false, layer: 0 });

  // ===== 3. CONCRETE PEDESTRIAN SIDEWALKS (y = topY + 0.07 = 0.55) =====
  const swY = topY + 0.07;
  // Inner sidewalk ring wrapping core pad
  add(new THREE.BoxGeometry(22.6, 0.08, 0.9), sidewalkMat, [0.3, topY + 0.04, -7.4], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(22.6, 0.08, 0.9), sidewalkMat, [0.3, topY + 0.04, 7.4], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(0.9, 0.08, 13.9), sidewalkMat, [-10.6, topY + 0.04, 0], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(0.9, 0.08, 13.9), sidewalkMat, [11.2, topY + 0.04, 0], { cast: false, layer: 0 });
  // KPP outer pedestrian apron
  add(new THREE.BoxGeometry(2.8, 0.08, 4.4), sidewalkMat, [-15.5, topY + 0.04, 5.4], { cast: false, layer: 0 });

  // ===== 4. RESTRAINED PERIMETER GRASS VERGES & SECURITY FENCE =====
  add(new THREE.BoxGeometry(2.6, 0.06, 21.8), grassVergeMat, [-15.6, topY + 0.03, -1.6], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(2.2, 0.06, 24.4), grassVergeMat, [16.0, topY + 0.03, 0], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(29.0, 0.06, 1.9), grassVergeMat, [0.3, topY + 0.03, -12.0], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(14.8, 0.06, 1.9), grassVergeMat, [-3.0, topY + 0.03, 12.0], { cast: false, layer: 0 });
  add(new THREE.BoxGeometry(4.2, 0.06, 1.9), grassVergeMat, [12.9, topY + 0.03, 12.0], { cast: false, layer: 0 });

  // Steel-post security fence around perimeter (leaving clean SW vehicle gate open!)
  const addFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const fh = 1.12;
    // Low concrete curb
    add(new THREE.BoxGeometry(0.16, 0.2, len), curbMat, [cx, topY + 0.1, cz], { rot: [0, angle, 0], layer: 0 });
    // Translucent mesh infill
    add(new THREE.BoxGeometry(0.04, fh - 0.18, len), fenceMeshMat, [cx, topY + 0.2 + (fh - 0.18) / 2, cz], {
      rot: [0, angle, 0],
      cast: false,
      layer: 0,
    });
    // Top rail
    add(new THREE.BoxGeometry(0.06, 0.05, len), fencePostMat, [cx, topY + fh, cz], { rot: [0, angle, 0], layer: 0 });
    // Posts every ~2.8m
    const posts = Math.max(2, Math.round(len / 2.8) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      add(
        new THREE.BoxGeometry(0.09, fh + 0.08, 0.09),
        fencePostMat,
        [x1 + dx * t, topY + fh * 0.5 + 0.04, z1 + dz * t],
        { layer: 0 },
      );
    }
  };
  addFenceRun(-17.3, -13.3, 17.3, -13.3); // North
  addFenceRun(17.3, -13.3, 17.3, 13.3); // East
  addFenceRun(-17.3, -13.3, -17.3, 13.3); // West
  addFenceRun(-17.3, 13.3, -14.5, 13.3); // South-west stub
  addFenceRun(-10.7, 13.3, 17.3, 13.3); // South main (gate open between x=-14.5 and -10.7!)

  // Restrained industrial perimeter trees (never obstructing engineering structures!)
  const rand = seededRandom(2027);
  const addRestrainedTree = (x: number, z: number, scale: number) => {
    const tGrp = new THREE.Group();
    tGrp.position.set(x, topY + 0.06, z);
    parent.add(tGrp);
    const th = 1.05 * scale;
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065 * scale, 0.095 * scale, th, 7)), trunkMat);
    trunk.position.y = th * 0.5;
    trunk.castShadow = true;
    tGrp.add(trunk);
    meshRecords.push({ mesh: trunk, pbr: trunkMat });

    const crown = new THREE.Group();
    crown.position.y = th;
    tGrp.add(crown);
    const leafMat = mats.foliageLeafMat ?? shrubMats[0];
    for (let i = 0; i < 4; i++) {
      const r = (i === 0 ? 0.58 : 0.4 + rand() * 0.14) * scale;
      const a = (i / 3) * Math.PI * 2 + rand() * 0.4;
      const dist = i === 0 ? 0 : 0.3 * scale;
      const sMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 9, 7)), leafMat);
      sMesh.position.set(Math.cos(a) * dist, (i === 0 ? 0.44 : 0.24 + rand() * 0.24) * scale, Math.sin(a) * dist);
      sMesh.scale.set(1.05, 0.85, 1.05);
      sMesh.castShadow = true;
      sMesh.receiveShadow = true;
      crown.add(sMesh);
      meshRecords.push({ mesh: sMesh, pbr: leafMat });
    }
    explodable.push({ mesh: tGrp, baseY: tGrp.position.y, layer: 1 });
    treeCrowns.push({ group: crown, seed: rand() * 20 });
  };
  [
    [-15.7, -8.8, 0.95],
    [-15.7, -4.4, 1.08],
    [-15.7, 0.2, 0.9],
    [-15.7, 9.6, 0.88],
    [-12.6, -12.0, 0.92],
    [-6.8, -12.0, 1.04],
    [1.8, -12.0, 0.96],
    [10.2, -12.0, 1.02],
    [15.9, -7.8, 0.98],
    [15.9, -1.2, 1.06],
    [15.9, 5.8, 0.92],
    [-1.8, 12.0, 0.9],
    [14.0, 12.0, 0.94],
  ].forEach(([tx, tz, sc]) => addRestrainedTree(tx, tz, sc));

  // Small clipped perimeter shrubs near KPP & corners
  [
    [-15.5, 3.0],
    [-15.5, 7.8],
    [-7.8, 12.0],
    [2.6, 12.0],
  ].forEach(([sx, sz], idx) => {
    add(new THREE.BoxGeometry(1.4, 0.36, 0.55), shrubMats[idx % 2], [sx, topY + 0.24, sz], { layer: 1 });
  });

  // ===== 5. HELPER: YELLOW SAFETY RING PLATFORM =====
  const addYellowPlatformRing = (cx: number, cz: number, y: number, innerR: number, outerR: number, layer = 2) => {
    // Grated ring deck
    const deckGeo = new THREE.RingGeometry(innerR, outerR, 20);
    deckGeo.rotateX(-Math.PI / 2);
    add(deckGeo, yellowSafetyMat, [cx, y, cz], { isAccent: true, layer, cast: false });
    // Solid rim band
    add(new THREE.TorusGeometry(outerR, 0.045, 6, 22), yellowSafetyMat, [cx, y, cz], {
      rot: [Math.PI / 2, 0, 0],
      isAccent: true,
      layer,
    });
    // Upper handrail
    add(new THREE.TorusGeometry(outerR, 0.032, 6, 22), yellowSafetyMat, [cx, y + 0.44, cz], {
      rot: [Math.PI / 2, 0, 0],
      isAccent: true,
      layer,
    });
    // Stanchion posts
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      add(
        new THREE.CylinderGeometry(0.025, 0.025, 0.46, 5),
        yellowSafetyMat,
        [cx + Math.cos(a) * outerR, y + 0.23, cz + Math.sin(a) * outerR],
        { layer, cast: false },
      );
    }
  };

  // Helper: Yellow handrail frame segment
  const addRail = (x1: number, z1: number, x2: number, z2: number, y: number, layer = 2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    add(new THREE.BoxGeometry(0.045, 0.045, len), yellowSafetyMat, [cx, y + 0.46, cz], {
      rot: [0, angle, 0],
      isAccent: true,
      layer,
      cast: false,
    });
    add(new THREE.BoxGeometry(0.035, 0.035, len), yellowSafetyMat, [cx, y + 0.24, cz], {
      rot: [0, angle, 0],
      isAccent: true,
      layer,
      cast: false,
    });
    const posts = Math.max(2, Math.round(len / 1.1) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      add(
        new THREE.BoxGeometry(0.04, 0.48, 0.04),
        yellowSafetyMat,
        [x1 + dx * t, y + 0.24, z1 + dz * t],
        { layer, cast: false },
      );
    }
  };

  // Helper: Flashing aviation warning beacon
  const addBeacon = (x: number, y: number, z: number, phase: number, layer = 3) => {
    const bMat = trackMat(new THREE.MeshStandardMaterial({
      color: '#FF3B30',
      emissive: '#FF2A1A',
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }));
    beacons.push({ mat: bMat, phase });
    add(new THREE.SphereGeometry(0.11, 8, 8), bMat, [x, y, z], { layer, cast: false });
  };

  // ===== 6. HERO: TALL SILVER DISTILLATION COLUMN (x=-7.2, z=-1.4, h=13.8) =====
  const colX = -7.2, colZ = -1.4;
  add(new THREE.CylinderGeometry(1.18, 1.28, 0.9, 20), curbMat, [colX, topY + 0.45, colZ], { layer: 1 });
  add(new THREE.CylinderGeometry(0.92, 0.95, 11.4, 24), mats.tankBody, [colX, topY + 6.6, colZ], { layer: 2 });
  // Hemispherical top dome
  add(
    new THREE.SphereGeometry(0.92, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    stainlessMat,
    [colX, topY + 12.3, colZ],
    { layer: 3 },
  );
  // Structural seam bands
  [2.5, 4.7, 6.9, 9.1, 11.3].forEach((hy) => {
    add(new THREE.CylinderGeometry(0.96, 0.96, 0.08, 22), mats.steelDark, [colX, topY + hy, colZ], { layer: 2, cast: false });
  });
  // 6 circular yellow caged maintenance platforms
  [2.8, 4.6, 6.4, 8.2, 10.0, 11.8].forEach((py) => {
    addYellowPlatformRing(colX, colZ, topY + py, 0.94, 1.46, py > 8 ? 3 : 2);
  });
  // Vertical caged service ladder
  add(new THREE.BoxGeometry(0.08, 11.8, 0.08), yellowSafetyMat, [colX + 1.05, topY + 6.1, colZ + 0.16], { layer: 2 });
  add(new THREE.BoxGeometry(0.08, 11.8, 0.08), yellowSafetyMat, [colX + 1.05, topY + 6.1, colZ - 0.16], { layer: 2 });
  for (let ly = 2.0; ly <= 11.5; ly += 1.0) {
    add(new THREE.TorusGeometry(0.28, 0.025, 5, 10), yellowSafetyMat, [colX + 1.24, topY + ly, colZ], {
      rot: [Math.PI / 2, 0, 0],
      layer: 2,
      cast: false,
    });
  }
  // Heavy overhead vapor U-pipe descending straight down to the pipe rack!
  const colPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(colX, topY + 13.15, colZ),
    new THREE.Vector3(colX, topY + 13.9, colZ),
    new THREE.Vector3(colX + 1.35, topY + 13.9, colZ),
    new THREE.Vector3(colX + 1.5, topY + 12.6, colZ),
    new THREE.Vector3(colX + 1.5, topY + 2.5, colZ),
  ]);
  add(new THREE.TubeGeometry(colPipeCurve, 32, 0.22, 10, false), stainlessMat, [0, 0, 0], { layer: 3 });
  // Work light + aviation beacon at column peak
  add(new THREE.BoxGeometry(0.24, 0.14, 0.2), workLightMat, [colX + 1.3, topY + 11.9, colZ + 0.55], { layer: 3, cast: false });
  add(new THREE.BoxGeometry(0.24, 0.14, 0.2), workLightMat, [colX - 1.3, topY + 6.5, colZ + 0.55], { layer: 2, cast: false });
  addBeacon(colX, topY + 14.25, colZ, 0.0, 3);

  // ===== 7. HERO: CENTRAL BRACED REACTOR TOWER (x=-3.0, z=-2.4) =====
  const rx = -3.0, rz = -2.4, rw = 3.9, rd = 3.3, rh = 8.4;
  // Insulated silver/white process enclosure core
  add(new THREE.BoxGeometry(rw - 0.35, rh - 0.8, rd - 0.35), whitePaintMat, [rx, topY + (rh - 0.8) / 2 + 0.2, rz], {
    layer: 1,
  });
  // Dark structural steel H-column frame
  [
    [-rw / 2, -rd / 2],
    [rw / 2, -rd / 2],
    [-rw / 2, rd / 2],
    [rw / 2, rd / 2],
    [0, rd / 2],
    [0, -rd / 2],
  ].forEach(([ox, oz]) => {
    add(new THREE.BoxGeometry(0.18, rh, 0.18), mats.steelDark, [rx + ox, topY + rh / 2, rz + oz], { layer: 1 });
  });
  // Horizontal steel truss rings + yellow maintenance decks
  [2.6, 5.2, 7.6, rh].forEach((hy) => {
    add(new THREE.BoxGeometry(rw + 0.18, 0.16, rd + 0.18), mats.steelDark, [rx, topY + hy, rz], { layer: 2 });
  });
  // Yellow safety handrails on upper deck
  addRail(rx - rw / 2, rz + rd / 2, rx + rw / 2, rz + rd / 2, topY + rh + 0.08, 2);
  addRail(rx - rw / 2, rz - rd / 2, rx + rw / 2, rz - rd / 2, topY + rh + 0.08, 2);
  addRail(rx - rw / 2, rz - rd / 2, rx - rw / 2, rz + rd / 2, topY + rh + 0.08, 2);
  addRail(rx + rw / 2, rz - rd / 2, rx + rw / 2, rz + rd / 2, topY + rh + 0.08, 2);
  // Diagonal X-brace crossbars on front & sides
  for (let i = 0; i < 2; i++) {
    const by = topY + 2.6 + i * 2.6 + 1.3;
    add(new THREE.BoxGeometry(0.08, 3.1, 0.08), mats.steelDark, [rx - rw / 2, by, rz], { rot: [0.68, 0, 0], layer: 1 });
    add(new THREE.BoxGeometry(0.08, 3.1, 0.08), mats.steelDark, [rx + rw / 2, by, rz], { rot: [-0.68, 0, 0], layer: 1 });
  }
  // Dual domed top vertical vessels + arched U-pipes!
  [-0.95, 0.95].forEach((vx) => {
    add(new THREE.CylinderGeometry(0.62, 0.62, 1.8, 18), stainlessMat, [rx + vx, topY + rh + 0.98, rz], { layer: 3 });
    add(
      new THREE.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      stainlessMat,
      [rx + vx, topY + rh + 1.88, rz],
      { layer: 3 },
    );
    const uCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx + vx - 0.15, topY + rh + 2.4, rz),
      new THREE.Vector3(rx + vx - 0.15, topY + rh + 3.05, rz),
      new THREE.Vector3(rx + vx + 0.45, topY + rh + 3.05, rz + 0.85),
      new THREE.Vector3(rx + vx + 0.45, topY + rh + 0.1, rz + 0.85),
    ]);
    add(new THREE.TubeGeometry(uCurve, 22, 0.15, 8, false), stainlessMat, [0, 0, 0], { layer: 3 });
  });
  // 4 thick vertical downcomer pipes along south face into main pipe rack
  [-1.35, -0.45, 0.45, 1.35].forEach((px) => {
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx + px, topY + 6.4, rz + rd / 2 - 0.2),
      new THREE.Vector3(rx + px, topY + 6.4, rz + rd / 2 + 0.52),
      new THREE.Vector3(rx + px, topY + 2.1, rz + rd / 2 + 0.52),
      new THREE.Vector3(rx + px, topY + 2.1, 0.45),
    ]);
    add(new THREE.TubeGeometry(dCurve, 22, 0.17, 8, false), silverPipeMat, [0, 0, 0], { layer: 2 });
  });
  // Reactor tower work lights
  add(new THREE.BoxGeometry(0.32, 0.14, 0.2), workLightMat, [rx, topY + rh - 0.2, rz + rd / 2 + 0.14], { layer: 2, cast: false });
  add(new THREE.BoxGeometry(0.32, 0.14, 0.2), workLightMat, [rx - 1.2, topY + 5.1, rz + rd / 2 + 0.14], { layer: 2, cast: false });

  // ===== 8. HERO: TALL STRIPED EXHAUST STACK (x=+0.6, z=-5.1) =====
  const sx = 0.6, sz = -5.1;
  add(new THREE.CylinderGeometry(0.75, 0.88, 1.2, 16), curbMat, [sx, topY + 0.6, sz], { layer: 1 });
  add(new THREE.CylinderGeometry(0.38, 0.56, 12.2, 18), stainlessMat, [sx, topY + 7.2, sz], { layer: 2 });
  // Signature dark-charcoal/white horizontal aviation warning stripes near top
  [9.8, 11.1, 12.4].forEach((sy) => {
    const r = 0.46 - (sy - 9.8) * 0.03;
    add(new THREE.CylinderGeometry(r + 0.01, r + 0.02, 0.62, 18), stackDarkBandMat, [sx, topY + sy, sz], {
      layer: 3,
      cast: false,
    });
  });
  addYellowPlatformRing(sx, sz, topY + 5.4, 0.52, 0.96, 2);
  addYellowPlatformRing(sx, sz, topY + 8.6, 0.46, 0.88, 3);
  addBeacon(sx, topY + 13.42, sz, Math.PI * 0.85, 3);

  // ===== 9. MULTI-LEVEL SILVER PIPE RACK & INTERCONNECT BRIDGE =====
  const rackZ = 0.45;
  for (let px = -6.8; px <= 6.2; px += 2.6) {
    add(new THREE.BoxGeometry(0.14, 2.8, 0.14), mats.steelDark, [px, topY + 1.4, rackZ - 0.68], { layer: 1 });
    add(new THREE.BoxGeometry(0.14, 2.8, 0.14), mats.steelDark, [px, topY + 1.4, rackZ + 0.68], { layer: 1 });
    add(new THREE.BoxGeometry(0.14, 0.14, 1.56), mats.steelDark, [px, topY + 1.92, rackZ], { layer: 1 });
    add(new THREE.BoxGeometry(0.14, 0.14, 1.56), mats.steelDark, [px, topY + 2.64, rackZ], { layer: 2 });
  }
  // Yellow operator catwalk rail along pipe rack
  addRail(-6.8, rackZ + 0.72, 6.2, rackZ + 0.72, topY + 2.7, 2);
  // Parallel brushed-silver process pipes at 2 tiers
  [-0.44, -0.14, 0.18, 0.46].forEach((oz, idx) => {
    add(
      new THREE.CylinderGeometry(0.11 + (idx % 2) * 0.03, 0.11 + (idx % 2) * 0.03, 13.6, 12),
      silverPipeMat,
      [-0.3, topY + (idx % 2 === 0 ? 2.12 : 2.84), rackZ + oz],
      { rot: [0, 0, Math.PI / 2], layer: 2 },
    );
  });
  // Branch pipe bridge down to tank farm
  add(new THREE.CylinderGeometry(0.14, 0.14, 3.8, 12), silverPipeMat, [0.6, topY + 2.8, 2.25], {
    rot: [Math.PI / 2, 0, 0],
    layer: 2,
  });
  add(new THREE.CylinderGeometry(0.12, 0.12, 3.9, 12), silverPipeMat, [-3.4, topY + 2.15, 2.35], {
    rot: [Math.PI / 2, 0, 0],
    layer: 2,
  });

  // ===== 10. CLUSTER OF 4 VERTICAL STORAGE TANKS + SLIM BUFFER VESSEL =====
  const buildVerticalTank = (
    tx: number,
    tz: number,
    r: number,
    h: number,
    redRim: boolean,
    doubleDeck: boolean,
  ) => {
    // Concrete circular bund pad
    add(new THREE.CylinderGeometry(r + 0.24, r + 0.3, 0.18, 26), curbMat, [tx, topY + 0.09, tz], {
      cast: false,
      layer: 0,
    });
    // White/silver painted tank shell
    add(new THREE.CylinderGeometry(r, r, h, 26), whitePaintMat, [tx, topY + 0.18 + h / 2, tz], { layer: 1 });
    // Conical roof cap
    add(new THREE.ConeGeometry(r + 0.04, 0.36, 26), whitePaintMat, [tx, topY + 0.18 + h + 0.18, tz], { layer: 2 });
    if (redRim) {
      add(new THREE.TorusGeometry(r + 0.02, 0.075, 8, 28), tankRimRedMat, [tx, topY + 0.18 + h, tz], {
        rot: [Math.PI / 2, 0, 0],
        isAccent: true,
        layer: 2,
      });
    }
    // Yellow perimeter walkways + ladder
    addYellowPlatformRing(tx, tz, topY + 0.18 + h - 0.1, r + 0.02, r + 0.34, 2);
    if (doubleDeck) {
      addYellowPlatformRing(tx, tz, topY + 0.18 + h * 0.52, r + 0.02, r + 0.36, 2);
    }
    add(new THREE.BoxGeometry(0.16, h, 0.06), yellowSafetyMat, [tx - r - 0.12, topY + 0.18 + h / 2, tz], { layer: 2 });
  };

  buildVerticalTank(0.6, 3.6, 1.48, 4.4, true, true); // Main tall tank with terracotta-red rim
  buildVerticalTank(-3.4, 4.2, 1.18, 3.2, false, false); // West tank
  buildVerticalTank(3.5, 4.9, 0.94, 2.85, false, false); // Front-right tank A
  buildVerticalTank(5.9, 4.7, 0.94, 3.15, false, false); // Front-right tank B
  // Slim vertical buffer vessel
  add(new THREE.CylinderGeometry(0.48, 0.48, 3.1, 18), stainlessMat, [-1.5, topY + 1.65, 2.4], { layer: 2 });
  add(new THREE.SphereGeometry(0.48, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), stainlessMat, [-1.5, topY + 3.2, 2.4], {
    layer: 2,
  });

  // ===== 11. TWIN HORIZONTAL PRESSURIZED VESSELS ON STEEL CRADLES =====
  const buildHorizVessel = (vx: number, vz: number, len: number, r: number) => {
    const vy = topY + 1.6;
    // Steel cradle legs
    [-len * 0.34, len * 0.34].forEach((ox) => {
      add(new THREE.BoxGeometry(0.24, 1.32, r * 1.55), mats.steelDark, [vx + ox, topY + 0.66, vz], { layer: 1 });
    });
    // Capsule body + spherical end caps
    add(new THREE.CylinderGeometry(r, r, len, 22), stainlessMat, [vx, vy, vz], {
      rot: [0, 0, Math.PI / 2],
      layer: 2,
    });
    [-len / 2, len / 2].forEach((ox) => {
      add(new THREE.SphereGeometry(r, 18, 12), stainlessMat, [vx + ox, vy, vz], { layer: 2 });
    });
    // Overhead safety railing catwalk
    addRail(vx - len / 2, vz + r + 0.25, vx + len / 2, vz + r + 0.25, topY + 1.25, 2);
  };
  buildHorizVessel(6.4, 0.0, 4.1, 0.68);
  buildHorizVessel(6.4, 2.0, 3.7, 0.62);

  // ===== 12. PRODUCTION WAREHOUSE / CONTROL HALL (x=+6.4, z=-4.6) =====
  const wx = 6.4, wz = -4.6, ww = 7.4, wd = 3.8, wh = 3.1;
  add(new THREE.BoxGeometry(ww, wh, wd), precastHallMat, [wx, topY + wh / 2, wz], { layer: 1 });
  add(new THREE.BoxGeometry(ww + 0.16, 0.22, wd + 0.16), darkRoofMat, [wx, topY + wh + 0.11, wz], { layer: 3 });
  // Rooftop HVAC units
  add(new THREE.BoxGeometry(1.4, 0.48, 0.9), stainlessMat, [wx - 1.6, topY + wh + 0.46, wz], { layer: 3 });
  add(new THREE.BoxGeometry(1.0, 0.42, 0.8), stainlessMat, [wx + 0.4, topY + wh + 0.43, wz - 0.3], { layer: 3 });
  // Warm glowing ribbon clerestory windows (south & east sides)
  add(new THREE.BoxGeometry(ww - 0.6, 0.46, 0.08), mats.windowGlow, [wx, topY + 2.45, wz + wd / 2 + 0.02], {
    layer: 2,
    cast: false,
  });
  add(new THREE.BoxGeometry(0.08, 0.46, wd - 0.6), mats.windowGlow, [wx + ww / 2 + 0.02, topY + 2.45, wz], {
    layer: 2,
    cast: false,
  });
  // Two sectional loading dock doors + signature EP.KZ Petrol-Teal Awning!
  [-1.7, 0.8].forEach((dx) => {
    add(new THREE.BoxGeometry(1.9, 1.9, 0.08), dockDoorMat, [wx + dx, topY + 0.96, wz + wd / 2 + 0.02], { layer: 2 });
  });
  add(new THREE.BoxGeometry(ww - 0.4, 0.18, 0.85), mats.tealBrand, [wx, topY + 2.08, wz + wd / 2 + 0.44], {
    isAccent: true,
    layer: 3,
  });

  // ===== 13. KPP SECURITY GATEHOUSE (outer-left x=-15.6, z=+5.4) =====
  const kx = -15.6, kz = 5.4;
  add(new THREE.BoxGeometry(2.1, 1.85, 2.2), whitePaintMat, [kx, topY + 0.98, kz], { layer: 1 });
  // Warm-lit wrap-around guard booth windows
  add(new THREE.BoxGeometry(2.16, 0.72, 1.75), mats.windowGlow, [kx, topY + 1.24, kz], { layer: 2, cast: false });
  add(new THREE.BoxGeometry(1.5, 0.72, 2.26), mats.windowGlow, [kx, topY + 1.24, kz], { layer: 2, cast: false });
  // EP.KZ Petrol-Teal flat overhanging roof fascia
  add(new THREE.BoxGeometry(2.5, 0.24, 2.6), mats.tealBrand, [kx, topY + 2.02, kz], { isAccent: true, layer: 3 });
  // Automatic barrier arm pedestal (resting safely outside the road at x=-14.3, angled UP open so trucks pass freely!)
  add(new THREE.BoxGeometry(0.24, 0.78, 0.24), yellowSafetyMat, [-14.28, topY + 0.44, 6.7], { layer: 1 });
  add(new THREE.BoxGeometry(1.85, 0.07, 0.07), barrierRedMat, [-13.68, topY + 1.32, 6.7], {
    rot: [0, 0, 0.72],
    layer: 2,
  });

  // ===== 14. FUNCTIONAL INDUSTRIAL STREETLAMPS + NIGHT LIGHT POOLS =====
  const lampPositions: [number, number, number][] = [
    [-14.35, -6.2, -Math.PI / 2],
    [-14.35, 1.6, -Math.PI / 2],
    [-14.35, 9.2, -Math.PI / 2],
    [14.95, -6.2, Math.PI / 2],
    [14.95, 1.6, Math.PI / 2],
    [14.95, 8.8, Math.PI / 2],
    [-7.8, -11.1, 0],
    [2.8, -11.1, 0],
    [10.2, -11.1, 0],
    [-6.6, 11.1, Math.PI],
    [2.4, 11.1, Math.PI],
    [10.6, 11.1, Math.PI],
  ];
  lampPositions.forEach(([lx, lz, rot]) => {
    const grp = new THREE.Group();
    grp.position.set(lx, topY + 0.04, lz);
    grp.rotation.y = rot;
    parent.add(grp);

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.075, 4.1, 7)), mats.steelDark);
    pole.position.y = 2.05;
    pole.castShadow = true;
    grp.add(pole);
    meshRecords.push({ mesh: pole, pbr: mats.steelDark });

    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.06, 0.76)), mats.steelDark);
    arm.position.set(0, 4.12, 0.34);
    grp.add(arm);
    meshRecords.push({ mesh: arm, pbr: mats.steelDark });

    const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.08, 0.42)), lampLensMat);
    lens.position.set(0, 4.08, 0.62);
    grp.add(lens);
    meshRecords.push({ mesh: lens, pbr: lampLensMat, isAccent: true });

    const halo = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 8, 6)), lampHaloMat);
    halo.position.set(0, 3.98, 0.62);
    grp.add(halo);

    // Soft ground light pool projected onto the asphalt lane right underneath the luminaire
    const pool = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 4.4)), lightPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.04, 1.3);
    grp.add(pool);
  });

  // Strategic warm PointLights (max 4, decay=2) for genuine night ground/equipment illumination!
  const plDefs: [number, number, number, number][] = [
    [-12.6, 5.2, 6.2, 16], // KPP & front entrance road
    [-5.0, 6.8, -0.8, 18], // Distillation column & reactor pipe rack
    [1.6, 5.6, 4.2, 16], // Vertical tank farm
    [8.2, 5.2, -1.8, 18], // Warehouse dock & east vessels
  ];
  plDefs.forEach(([px, py, pz, dist]) => {
    const pl = new THREE.PointLight('#FFD796', 0, dist, 2);
    pl.position.set(px, py, pz);
    parent.add(pl);
    pointLights.push(pl);
  });

  // ===== 15. LIVING AGENTS: ROTATING-WHEEL VEHICLES & ARTICULATED PPE WORKERS =====
  const agents = createLivingAgentsSystem(parent, meshRecords, explodable);

  // Outer perimeter ring road curve (exact centerline x=-12.6/+13.2, z=-9.4/+9.4, smooth rounded corners!)
  const outerRoadCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-12.6, roadY + 0.025, 6.2),
      new THREE.Vector3(-12.6, roadY + 0.025, 0.0),
      new THREE.Vector3(-12.6, roadY + 0.025, -6.2),
      new THREE.Vector3(-12.2, roadY + 0.025, -8.8),
      new THREE.Vector3(-9.6, roadY + 0.025, -9.4),
      new THREE.Vector3(0.2, roadY + 0.025, -9.4),
      new THREE.Vector3(10.2, roadY + 0.025, -9.4),
      new THREE.Vector3(12.6, roadY + 0.025, -8.8),
      new THREE.Vector3(13.2, roadY + 0.025, -6.2),
      new THREE.Vector3(13.2, roadY + 0.025, 0.0),
      new THREE.Vector3(13.2, roadY + 0.025, 6.2),
      new THREE.Vector3(12.6, roadY + 0.025, 8.8),
      new THREE.Vector3(10.0, roadY + 0.025, 9.4),
      new THREE.Vector3(0.2, roadY + 0.025, 9.4),
      new THREE.Vector3(-9.6, roadY + 0.025, 9.4),
      new THREE.Vector3(-12.2, roadY + 0.025, 8.8),
    ],
    true,
    'catmullrom',
    0.35,
  );

  const ringSlowZones = [
    { u: 0.0, radius: 0.06, factor: 0.52 }, // KPP crossing
    { u: 0.34, radius: 0.05, factor: 0.62 }, // North zebra
    { u: 0.56, radius: 0.05, factor: 0.62 }, // East warehouse zebra
    { u: 0.84, radius: 0.05, factor: 0.60 }, // South tank-farm zebra
  ];

  // 5 Believable Vehicles staggered evenly along ring road with safe-gap separation
  agents.addVehicle({
    type: 'box_truck',
    curve: outerRoadCurve,
    loopId: 'outer',
    initialU: 0.04,
    baseSpeed: 3.1,
    slowZones: ringSlowZones,
    minSafeGap: 0.14,
    cabColor: '#F1F4F5',
    scale: 0.9,
  });
  agents.addVehicle({
    type: 'tanker_truck',
    curve: outerRoadCurve,
    loopId: 'outer',
    initialU: 0.25,
    baseSpeed: 2.8,
    slowZones: ringSlowZones,
    minSafeGap: 0.14,
    cabColor: '#E8ECEE',
    scale: 0.92,
  });
  agents.addVehicle({
    type: 'service_pickup',
    curve: outerRoadCurve,
    loopId: 'outer',
    initialU: 0.48,
    baseSpeed: 3.5,
    slowZones: ringSlowZones,
    minSafeGap: 0.14,
    cabColor: '#F4F6F7',
    scale: 0.9,
  });
  agents.addVehicle({
    type: 'sedan',
    curve: outerRoadCurve,
    loopId: 'outer',
    initialU: 0.68,
    baseSpeed: 3.6,
    slowZones: ringSlowZones,
    minSafeGap: 0.14,
    cabColor: '#CBD4D9',
    scale: 0.88,
  });
  agents.addVehicle({
    type: 'tanker_truck',
    curve: outerRoadCurve,
    loopId: 'outer',
    initialU: 0.86,
    baseSpeed: 2.75,
    slowZones: ringSlowZones,
    minSafeGap: 0.14,
    cabColor: '#006570',
    tankColor: '#DCE2E5',
    scale: 0.86,
  });

  // 6 Walking Articulated PPE Workers strictly along designated concrete sidewalks (swY=0.55)
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(-10.6, swY, 7.4),
      new THREE.Vector3(-5.2, swY, 7.4),
      new THREE.Vector3(2.8, swY, 7.4),
      new THREE.Vector3(11.2, swY, 7.4),
      new THREE.Vector3(11.2, swY, -3.2),
    ],
    closed: false,
    speed: 0.78,
    phase: 0.12,
    vestColor: 'orange',
    hatColor: 'white',
    stopIndices: [1, 3],
    stopDuration: 3.0,
    scale: 0.95,
  });
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(11.2, swY, -7.4),
      new THREE.Vector3(2.4, swY, -7.4),
      new THREE.Vector3(-6.2, swY, -7.4),
      new THREE.Vector3(-10.6, swY, -7.4),
      new THREE.Vector3(-10.6, swY, 1.8),
    ],
    closed: false,
    speed: 0.72,
    phase: 0.42,
    vestColor: 'yellow',
    hatColor: 'yellow',
    stopIndices: [1, 2],
    stopDuration: 2.8,
    scale: 0.95,
  });
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(-10.6, swY, -2.5),
      new THREE.Vector3(-10.6, swY, 5.4),
      new THREE.Vector3(-10.6, swY, 7.4),
      new THREE.Vector3(-3.0, swY, 7.4),
    ],
    closed: false,
    speed: 0.84,
    phase: 0.65,
    vestColor: 'teal',
    hatColor: 'white',
    stopIndices: [1],
    stopDuration: 2.5,
    scale: 0.94,
  });
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(11.2, swY, 5.6),
      new THREE.Vector3(11.2, swY, -1.8),
      new THREE.Vector3(11.2, swY, -6.6),
    ],
    closed: false,
    speed: 0.74,
    phase: 0.82,
    vestColor: 'orange',
    hatColor: 'yellow',
    stopIndices: [1],
    stopDuration: 3.2,
    scale: 0.94,
  });
  // Worker walking across the south zebra crosswalk to outer south edge
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(-5.2, swY, 7.4),
      new THREE.Vector3(-5.2, swY, 11.4),
    ],
    closed: false,
    speed: 0.68,
    phase: 0.28,
    vestColor: 'yellow',
    hatColor: 'white',
    stopIndices: [0, 1],
    stopDuration: 3.8,
    scale: 0.93,
  });
  // Worker walking near KPP outer apron
  agents.addWorkerPath({
    waypoints: [
      new THREE.Vector3(-14.6, swY, 4.0),
      new THREE.Vector3(-14.6, swY, 6.8),
    ],
    closed: false,
    speed: 0.62,
    phase: 0.55,
    vestColor: 'orange',
    hatColor: 'white',
    stopIndices: [0, 1],
    stopDuration: 3.4,
    scale: 0.93,
  });

  // 3 Stationary PPE Inspectors at key operational nodes
  agents.addStationaryWorker({
    position: [-14.2, swY, 4.7],
    rotY: Math.PI * 0.48,
    vestColor: 'teal',
    hatColor: 'white',
    clipboard: true,
    phase: 0.4,
    scale: 0.95,
  });
  agents.addStationaryWorker({
    position: [-1.0, topY + 0.06, 5.4],
    rotY: 0.35,
    vestColor: 'yellow',
    hatColor: 'yellow',
    clipboard: true,
    phase: 2.1,
    scale: 0.95,
  });
  agents.addStationaryWorker({
    position: [8.4, topY + 0.06, -1.5],
    rotY: Math.PI * 0.9,
    vestColor: 'orange',
    hatColor: 'white',
    clipboard: true,
    phase: 4.3,
    scale: 0.95,
  });

  return {
    update: (elapsed: number, dt: number, camera: THREE.Camera) => {
      agents.update(elapsed, dt, camera);

      // Gentle restrained wind sway on perimeter trees
      for (let i = 0; i < treeCrowns.length; i++) {
        const tc = treeCrowns[i];
        tc.group.rotation.z = Math.sin(elapsed * 1.15 + tc.seed) * 0.02;
        tc.group.rotation.x = Math.cos(elapsed * 0.85 + tc.seed * 0.7) * 0.014;
      }

      // Subtle aviation warning beacon pulses atop distillation column & exhaust stack
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        const pulse = Math.pow(Math.max(0, Math.sin(elapsed * 2.8 + b.phase)), 3);
        b.mat.emissiveIntensity = 0.25 + pulse * 3.2;
      }
    },
    updateSun: (_hour: number, nightFactor: number) => {
      const n = Math.max(0, Math.min(1, nightFactor));
      agents.updateNight(n);
      lampLensMat.emissiveIntensity = 0.22 + n * 3.8;
      workLightMat.emissiveIntensity = 0.2 + n * 3.0;
      lightPoolMat.opacity = n * 0.36;
      lampHaloMat.opacity = n * 0.38;
      pointLights[0].intensity = n * 16;
      pointLights[1].intensity = n * 22;
      pointLights[2].intensity = n * 16;
      pointLights[3].intensity = n * 16;
    },
    dispose: () => {
      agents.dispose();
      geometries.forEach((g) => g.dispose());
      localMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
