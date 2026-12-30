import * as THREE from 'three';

export interface AgentMeshRecord {
  mesh: THREE.Mesh;
  pbr: THREE.Material;
  isAccent?: boolean;
}

export interface AgentExplodablePart {
  mesh: THREE.Object3D;
  baseY: number;
  layer: number;
}

export type WorkerVestColor = 'orange' | 'yellow' | 'teal';
export type WorkerHatColor = 'white' | 'yellow';

export interface WorkerPathConfig {
  waypoints: THREE.Vector3[];
  closed?: boolean;
  speed?: number; // units / sec
  phase?: number; // 0..1 initial progress along path
  vestColor?: WorkerVestColor;
  hatColor?: WorkerHatColor;
  stopIndices?: number[]; // waypoint indices where worker pauses to inspect
  stopDuration?: number; // base pause duration in seconds
  scale?: number;
  layer?: number;
}

export interface StationaryWorkerConfig {
  position: [number, number, number];
  rotY: number;
  vestColor?: WorkerVestColor;
  hatColor?: WorkerHatColor;
  clipboard?: boolean;
  phase?: number;
  scale?: number;
  layer?: number;
}

export type VehicleType = 'box_truck' | 'tanker_truck' | 'service_pickup' | 'sedan';

export interface VehicleConfig {
  type: VehicleType;
  curve: THREE.CatmullRomCurve3;
  loopId: string;
  initialU: number; // 0..1
  baseSpeed: number; // world units / sec on straightaways
  slowZones?: { u: number; radius: number; factor: number }[];
  minSafeGap?: number; // parametric u gap along same loopId
  cabColor?: string;
  tankColor?: string;
  scale?: number;
  layer?: number;
}

export interface LivingAgentsSystem {
  addWorkerPath: (cfg: WorkerPathConfig) => void;
  addStationaryWorker: (cfg: StationaryWorkerConfig) => void;
  addVehicle: (cfg: VehicleConfig) => void;
  update: (elapsed: number, dt: number, camera: THREE.Camera) => void;
  updateNight: (nightFactor: number) => void;
  dispose: () => void;
}

interface WorkerRig {
  root: THREE.Group;
  body: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

interface ActivePathWorker {
  rig: WorkerRig;
  waypoints: THREE.Vector3[];
  closed: boolean;
  segIdx: number;
  dir: 1 | -1;
  distOnSeg: number;
  speed: number;
  walkPhase: number;
  stopIndices: Set<number>;
  stopDuration: number;
  pauseTimer: number;
  idlePhase: number;
  currentYaw: number;
}

interface ActiveStationaryWorker {
  rig: WorkerRig;
  baseYaw: number;
  phase: number;
}

interface ActiveVehicle {
  root: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  curveLength: number;
  loopId: string;
  u: number;
  speed: number;
  baseSpeed: number;
  slowZones: { u: number; radius: number; factor: number }[];
  minSafeGap: number;
  wheelRadius: number;
  wheels: THREE.Group[];
  prevPos: THREE.Vector3;
  beacon?: THREE.MeshStandardMaterial;
  beaconPhase: number;
}

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

function createBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(255, 244, 210, 0.78)');
  grad.addColorStop(0.45, 'rgba(255, 236, 185, 0.30)');
  grad.addColorStop(1.0, 'rgba(255, 236, 185, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared-geometry, zero-physics Living Industrial Agents engine:
 * - Articulated PPE human workers with natural walking cycles & inspection pauses
 * - Realistic industrial/service/passenger vehicles with physically rotating wheels,
 *   curvature-aware acceleration/deceleration, safe-gap collision avoidance & night beams
 */
export function createLivingAgentsSystem(
  parent: THREE.Group,
  meshRecords: AgentMeshRecord[],
  explodable: AgentExplodablePart[],
): LivingAgentsSystem {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // ===== SHARED MATERIALS =====
  const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: '#27313B', roughness: 0.9, metalness: 0.02 }));
  const bootMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1B1F22', roughness: 0.85, metalness: 0.05 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: '#DFB699', roughness: 0.78, metalness: 0.0 }));
  const sleeveMat = trackMat(new THREE.MeshStandardMaterial({ color: '#394652', roughness: 0.88, metalness: 0.02 }));
  const reflectMat = trackMat(new THREE.MeshStandardMaterial({ color: '#E2E9EC', roughness: 0.3, metalness: 0.5 }));
  const clipboardMat = trackMat(new THREE.MeshStandardMaterial({ color: '#5A4A3A', roughness: 0.72, metalness: 0.05 }));

  const vestMats: Record<WorkerVestColor, THREE.MeshStandardMaterial> = {
    orange: trackMat(new THREE.MeshStandardMaterial({ color: '#E6681B', roughness: 0.76, metalness: 0.02 })),
    yellow: trackMat(new THREE.MeshStandardMaterial({ color: '#E4BD22', roughness: 0.76, metalness: 0.02 })),
    teal: trackMat(new THREE.MeshStandardMaterial({ color: '#006570', roughness: 0.74, metalness: 0.04 })),
  };
  const hatMats: Record<WorkerHatColor, THREE.MeshStandardMaterial> = {
    white: trackMat(new THREE.MeshStandardMaterial({ color: '#F3F5F6', roughness: 0.38, metalness: 0.06 })),
    yellow: trackMat(new THREE.MeshStandardMaterial({ color: '#ECC21F', roughness: 0.36, metalness: 0.06 })),
  };

  const chassisDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#222A2F', roughness: 0.55, metalness: 0.62 }));
  const tireMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1A1E21', roughness: 0.92, metalness: 0.04 }));
  const rimSilverMat = trackMat(new THREE.MeshStandardMaterial({ color: '#C8D0D5', roughness: 0.28, metalness: 0.82 }));
  const truckGlassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#1A2D36',
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  }));
  const cargoBoxMat = trackMat(new THREE.MeshStandardMaterial({ color: '#EEF1F2', roughness: 0.52, metalness: 0.16 }));
  const steelTankMat = trackMat(new THREE.MeshStandardMaterial({ color: '#CBD3D7', roughness: 0.24, metalness: 0.86 }));
  const trimBandMat = trackMat(new THREE.MeshStandardMaterial({ color: '#45525A', roughness: 0.42, metalness: 0.68 }));
  const amberBedMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2C3338', roughness: 0.8, metalness: 0.15 }));

  const headlightMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FFF9E2',
    emissive: '#FFE8A3',
    emissiveIntensity: 0.3,
    roughness: 0.18,
  }));
  const taillightMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#C83232',
    emissive: '#B81C1C',
    emissiveIntensity: 0.4,
    roughness: 0.28,
  }));

  const beamTex = createBeamTexture();
  textures.push(beamTex);
  const headlightConeMat = trackMat(new THREE.MeshBasicMaterial({
    color: '#FFE9B5',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }));
  const headlightPoolMat = trackMat(new THREE.MeshBasicMaterial({
    map: beamTex,
    color: '#FFE7AD',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));

  // ===== SHARED WORKER GEOMETRIES (proportioned ~1.18 units tall) =====
  const legGeo = trackGeo(new THREE.BoxGeometry(0.115, 0.44, 0.125));
  const bootGeo = trackGeo(new THREE.BoxGeometry(0.125, 0.08, 0.18));
  const torsoGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.40, 0.19));
  const bandGeo = trackGeo(new THREE.BoxGeometry(0.33, 0.04, 0.20));
  const armGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.36, 0.1));
  const handGeo = trackGeo(new THREE.SphereGeometry(0.052, 7, 6));
  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.06, 0.07, 7));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.105, 10, 8));
  const hatDomeGeo = trackGeo(new THREE.SphereGeometry(0.118, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.56));
  const hatBrimGeo = trackGeo(new THREE.BoxGeometry(0.17, 0.022, 0.22));
  const clipboardGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.02, 0.2));

  // ===== SHARED WHEEL & BEAM GEOMETRIES =====
  const beamConeGeo = trackGeo(new THREE.ConeGeometry(0.9, 3.8, 10, 1, true));
  beamConeGeo.translate(0, -1.9, 0);
  beamConeGeo.rotateX(-Math.PI / 2);
  const beamPoolGeo = trackGeo(new THREE.PlaneGeometry(2.6, 3.8));
  beamPoolGeo.rotateX(-Math.PI / 2);

  const registerMesh = (
    target: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    opts?: { rot?: [number, number, number]; cast?: boolean; receive?: boolean; isAccent?: boolean; record?: boolean },
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    if (opts?.rot) m.rotation.set(...opts.rot);
    m.castShadow = opts?.cast ?? true;
    m.receiveShadow = opts?.receive ?? true;
    target.add(m);
    if (opts?.record ?? true) {
      meshRecords.push({ mesh: m, pbr: mat, isAccent: opts?.isAccent });
    }
    return m;
  };

  function createWorkerRig(
    vestColor: WorkerVestColor = 'orange',
    hatColor: WorkerHatColor = 'white',
    scale = 1.0,
    withClipboard = false,
  ): WorkerRig {
    const root = new THREE.Group();
    root.scale.setScalar(scale);

    const body = new THREE.Group();
    root.add(body);

    const vMat = vestMats[vestColor];
    const hMat = hatMats[hatColor];

    // Left / Right pivoted legs
    const makeLeg = (ox: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(ox, 0.50, 0);
      registerMesh(pivot, legGeo, pantsMat, [0, -0.22, 0]);
      registerMesh(pivot, bootGeo, bootMat, [0, -0.46, 0.03]);
      body.add(pivot);
      return pivot;
    };
    const leftLeg = makeLeg(-0.085);
    const rightLeg = makeLeg(0.085);

    // Torso with safety vest + reflective horizontal strips
    registerMesh(body, torsoGeo, vMat, [0, 0.70, 0], { isAccent: true });
    registerMesh(body, bandGeo, reflectMat, [0, 0.62, 0], { cast: false });
    registerMesh(body, bandGeo, reflectMat, [0, 0.77, 0], { cast: false });

    // Arms pivoted at shoulders
    const makeArm = (ox: number, holdClip = false) => {
      const pivot = new THREE.Group();
      pivot.position.set(ox, 0.86, 0);
      registerMesh(pivot, armGeo, sleeveMat, [0, -0.17, 0]);
      registerMesh(pivot, handGeo, skinMat, [0, -0.36, 0], { cast: false });
      if (holdClip) {
        registerMesh(pivot, clipboardGeo, clipboardMat, [0.05, -0.34, 0.14], { rot: [0.35, 0, 0] });
      }
      body.add(pivot);
      return pivot;
    };
    const leftArm = makeArm(-0.21, false);
    const rightArm = makeArm(0.21, withClipboard);

    // Head + brimmed hard hat
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.96, 0);
    registerMesh(headGroup, neckGeo, skinMat, [0, -0.02, 0], { cast: false });
    registerMesh(headGroup, headGeo, skinMat, [0, 0.08, 0]);
    registerMesh(headGroup, hatDomeGeo, hMat, [0, 0.105, 0], { isAccent: true });
    registerMesh(headGroup, hatBrimGeo, hMat, [0, 0.108, 0.04], { cast: false });
    body.add(headGroup);

    return { root, body, headGroup, leftLeg, rightLeg, leftArm, rightArm };
  }

  // Reusable wheel builders cached by radius
  const wheelGeoCache = new Map<string, {
    tire: THREE.CylinderGeometry;
    rim: THREE.CylinderGeometry;
    spoke: THREE.BoxGeometry;
  }>();
  function getWheelGeos(radius: number, width: number) {
    const key = `${radius.toFixed(3)}_${width.toFixed(3)}`;
    let entry = wheelGeoCache.get(key);
    if (!entry) {
      const tire = trackGeo(new THREE.CylinderGeometry(radius, radius, width, 16));
      tire.rotateZ(Math.PI / 2);
      const rim = trackGeo(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.025, 12));
      rim.rotateZ(Math.PI / 2);
      const spoke = trackGeo(new THREE.BoxGeometry(width + 0.045, radius * 0.96, radius * 0.14));
      entry = { tire, rim, spoke };
      wheelGeoCache.set(key, entry);
    }
    return entry;
  }

  function makeWheel(radius: number, width: number, x: number, y: number, z: number): THREE.Group {
    const { tire, rim, spoke } = getWheelGeos(radius, width);
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    registerMesh(wg, tire, tireMat, [0, 0, 0]);
    registerMesh(wg, rim, rimSilverMat, [0, 0, 0], { cast: false });
    // Two visible lug crossbars so wheel spin is unmistakably readable
    registerMesh(wg, spoke, chassisDarkMat, [0, 0, 0], { cast: false });
    registerMesh(wg, spoke, chassisDarkMat, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
    return wg;
  }

  function addHeadlightBeams(group: THREE.Group, frontZ: number, heightY: number, halfWidth: number) {
    [-halfWidth, halfWidth].forEach((ox) => {
      registerMesh(
        group,
        trackGeo(new THREE.BoxGeometry(0.22, 0.12, 0.06)),
        headlightMat,
        [ox, heightY, frontZ],
        { cast: false, isAccent: true },
      );
      const cone = new THREE.Mesh(beamConeGeo, headlightConeMat);
      cone.position.set(ox, heightY - 0.05, frontZ + 0.08);
      cone.rotation.x = 0.08;
      group.add(cone);
    });
    const pool = new THREE.Mesh(beamPoolGeo, headlightPoolMat);
    pool.position.set(0, 0.04, frontZ + 2.0);
    group.add(pool);
  }

  function addTaillights(group: THREE.Group, backZ: number, heightY: number, halfWidth: number) {
    [-halfWidth, halfWidth].forEach((ox) => {
      registerMesh(
        group,
        trackGeo(new THREE.BoxGeometry(0.24, 0.11, 0.06)),
        taillightMat,
        [ox, heightY, backZ],
        { cast: false },
      );
    });
  }

  const pathWorkers: ActivePathWorker[] = [];
  const stationaryWorkers: ActiveStationaryWorker[] = [];
  const vehicles: ActiveVehicle[] = [];
  const beaconMaterials: { mat: THREE.MeshStandardMaterial; phase: number }[] = [];

  const addWorkerPath = (cfg: WorkerPathConfig) => {
    if (cfg.waypoints.length < 2) return;
    const vestColor = cfg.vestColor ?? 'orange';
    const hatColor = cfg.hatColor ?? 'white';
    const rig = createWorkerRig(vestColor, hatColor, cfg.scale ?? 1.0, false);

    // Place at initial progress fraction along total path length
    const closed = cfg.closed ?? true;
    const segCount = closed ? cfg.waypoints.length : cfg.waypoints.length - 1;
    const segLens: number[] = [];
    let totalLen = 0;
    for (let i = 0; i < segCount; i++) {
      const a = cfg.waypoints[i];
      const b = cfg.waypoints[(i + 1) % cfg.waypoints.length];
      const l = Math.max(0.01, a.distanceTo(b));
      segLens.push(l);
      totalLen += l;
    }
    const targetDist = (((cfg.phase ?? 0) % 1) + 1) % 1 * totalLen;
    let accum = 0;
    let segIdx = 0;
    let distOnSeg = 0;
    for (let i = 0; i < segCount; i++) {
      if (accum + segLens[i] >= targetDist || i === segCount - 1) {
        segIdx = i;
        distOnSeg = targetDist - accum;
        break;
      }
      accum += segLens[i];
    }

    const a = cfg.waypoints[segIdx];
    const b = cfg.waypoints[(segIdx + 1) % cfg.waypoints.length];
    const t = Math.max(0, Math.min(1, distOnSeg / segLens[segIdx]));
    rig.root.position.lerpVectors(a, b, t);
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    rig.root.rotation.y = yaw;

    parent.add(rig.root);
    explodable.push({ mesh: rig.root, baseY: rig.root.position.y, layer: cfg.layer ?? 1 });

    pathWorkers.push({
      rig,
      waypoints: cfg.waypoints.map((p) => p.clone()),
      closed,
      segIdx,
      dir: 1,
      distOnSeg,
      speed: cfg.speed ?? 0.78,
      walkPhase: (cfg.phase ?? 0) * Math.PI * 10,
      stopIndices: new Set(cfg.stopIndices ?? []),
      stopDuration: cfg.stopDuration ?? 3.0,
      pauseTimer: 0,
      idlePhase: (cfg.phase ?? 0) * 19.3,
      currentYaw: yaw,
    });
  };

  const addStationaryWorker = (cfg: StationaryWorkerConfig) => {
    const rig = createWorkerRig(
      cfg.vestColor ?? 'yellow',
      cfg.hatColor ?? 'white',
      cfg.scale ?? 1.0,
      cfg.clipboard ?? true,
    );
    rig.root.position.set(...cfg.position);
    rig.root.rotation.y = cfg.rotY;
    if (cfg.clipboard ?? true) {
      rig.rightArm.rotation.x = -0.82;
      rig.rightArm.rotation.z = -0.14;
      rig.leftArm.rotation.x = -0.25;
    }
    parent.add(rig.root);
    explodable.push({ mesh: rig.root, baseY: cfg.position[1], layer: cfg.layer ?? 1 });
    stationaryWorkers.push({ rig, baseYaw: cfg.rotY, phase: cfg.phase ?? 0 });
  };

  const addVehicle = (cfg: VehicleConfig) => {
    const root = new THREE.Group();
    if (cfg.scale && cfg.scale !== 1) root.scale.setScalar(cfg.scale);
    const wheels: THREE.Group[] = [];
    let wheelRadius = 0.28;
    let beaconMat: THREE.MeshStandardMaterial | undefined;

    const cabHex = cfg.cabColor ?? '#F0F3F4';
    const cabMat = trackMat(new THREE.MeshStandardMaterial({ color: cabHex, roughness: 0.3, metalness: 0.24 }));

    if (cfg.type === 'box_truck') {
      wheelRadius = 0.3;
      // Chassis frame & front/rear bumpers
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.18, 0.22, 4.1)), chassisDarkMat, [0, 0.38, -0.1]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.36, 0.16, 0.2)), chassisDarkMat, [0, 0.34, 2.02]);
      // Cab
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.32, 1.18, 1.12)), cabMat, [0, 1.0, 1.44]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.24, 0.44, 0.08)), truckGlassMat, [0, 1.24, 2.0]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.36, 0.36, 0.68)), truckGlassMat, [0, 1.24, 1.54]);
      // Cargo box with subtle structural ribs
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.42, 1.48, 2.86)), cargoBoxMat, [0, 1.24, -0.66]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.44, 0.09, 2.88)), trimBandMat, [0, 0.56, -0.66], { cast: false });
      [-1.55, -0.66, 0.22].forEach((rz) => {
        registerMesh(root, trackGeo(new THREE.BoxGeometry(1.45, 1.4, 0.05)), trimBandMat, [0, 1.24, rz], { cast: false });
      });
      // 6 rotating wheels
      [1.36, -0.82, -1.56].forEach((wz) => {
        const l = makeWheel(wheelRadius, 0.21, -0.62, wheelRadius, wz);
        const r = makeWheel(wheelRadius, 0.21, 0.62, wheelRadius, wz);
        wheels.push(l, r);
        root.add(l, r);
      });
      addHeadlightBeams(root, 2.03, 0.58, 0.45);
      addTaillights(root, -2.14, 0.46, 0.48);
    } else if (cfg.type === 'tanker_truck') {
      wheelRadius = 0.3;
      const tMat = cfg.tankColor
        ? trackMat(new THREE.MeshPhysicalMaterial({ color: cfg.tankColor, roughness: 0.22, metalness: 0.28, clearcoat: 1.0, clearcoatRoughness: 0.06 }))
        : steelTankMat;
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.18, 0.24, 4.35)), chassisDarkMat, [0, 0.38, -0.15]);
      // Cab
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.3, 1.16, 1.12)), cabMat, [0, 0.98, 1.56]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.22, 0.42, 0.08)), truckGlassMat, [0, 1.22, 2.11]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.34, 0.36, 0.65)), truckGlassMat, [0, 1.22, 1.66]);
      // Cylindrical stainless/colored tanker + reinforcing bands + top hatch catwalk
      registerMesh(
        root,
        trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 3.12, 20)),
        tMat,
        [0, 1.12, -0.68],
        { rot: [Math.PI / 2, 0, 0], isAccent: true },
      );
      [-1.55, -0.68, 0.2].forEach((bz) => {
        registerMesh(
          root,
          trackGeo(new THREE.CylinderGeometry(0.64, 0.64, 0.1, 20)),
          trimBandMat,
          [0, 1.12, bz],
          { rot: [Math.PI / 2, 0, 0], cast: false },
        );
      });
      registerMesh(root, trackGeo(new THREE.BoxGeometry(0.42, 0.06, 2.6)), chassisDarkMat, [0, 1.77, -0.68], { cast: false });
      registerMesh(root, trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 10)), chassisDarkMat, [0, 1.82, -0.68], { cast: false });
      // 6 rotating wheels
      [1.46, -0.82, -1.58].forEach((wz) => {
        const l = makeWheel(wheelRadius, 0.21, -0.62, wheelRadius, wz);
        const r = makeWheel(wheelRadius, 0.21, 0.62, wheelRadius, wz);
        wheels.push(l, r);
        root.add(l, r);
      });
      addHeadlightBeams(root, 2.15, 0.56, 0.44);
      addTaillights(root, -2.33, 0.44, 0.46);
    } else if (cfg.type === 'service_pickup') {
      wheelRadius = 0.24;
      // Pickup body + bed
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.16, 0.44, 2.95)), cabMat, [0, 0.46, 0]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.08, 0.5, 1.12)), cabMat, [0, 0.88, 0.26]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.02, 0.34, 0.98)), truckGlassMat, [0, 0.92, 0.32]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.04, 0.24, 1.16)), amberBedMat, [0, 0.58, -0.86], { cast: false });
      registerMesh(root, trackGeo(new THREE.BoxGeometry(0.96, 0.26, 0.38)), rimSilverMat, [0, 0.72, -0.45]);
      // Subtle amber service beacon on cab roof
      beaconMat = trackMat(new THREE.MeshStandardMaterial({
        color: '#F59E0B',
        emissive: '#F59E0B',
        emissiveIntensity: 0.4,
        roughness: 0.25,
      }));
      beaconMaterials.push({ mat: beaconMat, phase: cfg.initialU * Math.PI * 6 });
      registerMesh(root, trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 10)), beaconMat, [0, 1.18, 0.28], {
        cast: false,
      });
      // 4 rotating wheels
      [0.98, -0.96].forEach((wz) => {
        const l = makeWheel(wheelRadius, 0.17, -0.58, wheelRadius, wz);
        const r = makeWheel(wheelRadius, 0.17, 0.58, wheelRadius, wz);
        wheels.push(l, r);
        root.add(l, r);
      });
      addHeadlightBeams(root, 1.49, 0.48, 0.38);
      addTaillights(root, -1.49, 0.48, 0.4);
    } else {
      // Passenger / Engineer Sedan
      wheelRadius = 0.22;
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.12, 0.38, 2.75)), cabMat, [0, 0.41, 0]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.0, 0.38, 1.38)), cabMat, [0, 0.74, -0.08]);
      registerMesh(root, trackGeo(new THREE.BoxGeometry(1.02, 0.28, 1.24)), truckGlassMat, [0, 0.76, -0.06]);
      [0.86, -0.88].forEach((wz) => {
        const l = makeWheel(wheelRadius, 0.16, -0.55, wheelRadius, wz);
        const r = makeWheel(wheelRadius, 0.16, 0.55, wheelRadius, wz);
        wheels.push(l, r);
        root.add(l, r);
      });
      addHeadlightBeams(root, 1.39, 0.42, 0.36);
      addTaillights(root, -1.39, 0.44, 0.38);
    }

    const initPos = cfg.curve.getPointAt(cfg.initialU);
    const initTan = cfg.curve.getTangentAt(cfg.initialU);
    root.position.copy(initPos);
    root.rotation.y = Math.atan2(initTan.x, initTan.z);

    parent.add(root);
    explodable.push({ mesh: root, baseY: initPos.y, layer: cfg.layer ?? 1 });

    vehicles.push({
      root,
      curve: cfg.curve,
      curveLength: Math.max(1, cfg.curve.getLength()),
      loopId: cfg.loopId,
      u: cfg.initialU,
      speed: cfg.baseSpeed * 0.85,
      baseSpeed: cfg.baseSpeed,
      slowZones: cfg.slowZones ?? [],
      minSafeGap: cfg.minSafeGap ?? 0.15,
      wheelRadius,
      wheels,
      prevPos: initPos.clone(),
      beacon: beaconMat,
      beaconPhase: cfg.initialU * Math.PI * 6,
    });
  };

  // Scratch vectors to avoid per-frame allocations
  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpTanPrev = new THREE.Vector3();
  const tmpTanNext = new THREE.Vector3();

  const update = (elapsed: number, rawDt: number, camera: THREE.Camera) => {
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    // ===== 1. UPDATE PATH WORKERS =====
    for (let i = 0; i < pathWorkers.length; i++) {
      const w = pathWorkers[i];
      const distToCam = camera.position.distanceTo(w.rig.root.position);
      const useDetail = distToCam < 38;

      if (w.pauseTimer > 0) {
        w.pauseTimer -= dt;
        // Relax limbs smoothly while inspecting
        w.rig.leftLeg.rotation.x *= 0.82;
        w.rig.rightLeg.rotation.x *= 0.82;
        w.rig.leftArm.rotation.x *= 0.84;
        w.rig.rightArm.rotation.x *= 0.84;
        w.rig.body.position.y *= 0.84;
        if (useDetail) {
          w.rig.headGroup.rotation.y = Math.sin(elapsed * 1.45 + w.idlePhase) * 0.34;
          w.rig.body.rotation.y = Math.sin(elapsed * 0.9 + w.idlePhase) * 0.05;
        }
        continue;
      }

      const n = w.waypoints.length;
      const fromPt = w.waypoints[w.segIdx];
      const nextIdx = w.closed ? (w.segIdx + 1) % n : w.segIdx + w.dir;
      const toPt = w.waypoints[nextIdx];
      const segLen = Math.max(0.05, fromPt.distanceTo(toPt));
      const step = w.speed * dt;
      w.distOnSeg += step;
      w.walkPhase += step * 8.2;

      if (w.distOnSeg >= segLen) {
        w.distOnSeg = 0;
        w.segIdx = nextIdx;
        if (!w.closed && (w.segIdx === n - 1 || w.segIdx === 0)) {
          w.dir = (w.dir * -1) as 1 | -1;
        }
        if (w.stopIndices.has(w.segIdx)) {
          w.pauseTimer = w.stopDuration + ((i * 0.65) % 1.4);
        }
      }

      const curFrom = w.waypoints[w.segIdx];
      const curNextIdx = w.closed ? (w.segIdx + 1) % n : Math.max(0, Math.min(n - 1, w.segIdx + w.dir));
      const curTo = w.waypoints[curNextIdx];
      const curSegLen = Math.max(0.05, curFrom.distanceTo(curTo));
      const t = Math.max(0, Math.min(1, w.distOnSeg / curSegLen));
      w.rig.root.position.lerpVectors(curFrom, curTo, t);

      const targetYaw = Math.atan2(curTo.x - curFrom.x, curTo.z - curFrom.z);
      w.currentYaw += shortestAngleDiff(w.currentYaw, targetYaw) * Math.min(1, dt * 6.5);
      w.rig.root.rotation.y = w.currentYaw;

      const swing = Math.sin(w.walkPhase);
      w.rig.leftLeg.rotation.x = swing * 0.46;
      w.rig.rightLeg.rotation.x = -swing * 0.46;
      w.rig.leftArm.rotation.x = -swing * 0.34;
      w.rig.rightArm.rotation.x = swing * 0.34;
      w.rig.body.position.y = Math.abs(swing) * 0.032;

      if (useDetail) {
        w.rig.headGroup.rotation.y = Math.sin(w.walkPhase * 0.25 + w.idlePhase) * 0.08;
        w.rig.body.rotation.y = -swing * 0.04;
      }
    }

    // ===== 2. UPDATE STATIONARY WORKERS (subtle breathing & inspection scan) =====
    for (let i = 0; i < stationaryWorkers.length; i++) {
      const s = stationaryWorkers[i];
      if (camera.position.distanceTo(s.rig.root.position) > 42) continue;
      const wave = elapsed * 1.1 + s.phase;
      s.rig.body.position.y = Math.sin(wave * 1.4) * 0.012;
      s.rig.headGroup.rotation.y = Math.sin(wave * 0.65) * 0.28;
      s.rig.root.rotation.y = s.baseYaw + Math.sin(wave * 0.35) * 0.06;
    }

    // ===== 3. UPDATE VEHICLES (curvature-aware speed, safe gap & rotating wheels) =====
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];

      // Curvature slow-down
      v.curve.getTangentAt((v.u - 0.014 + 1) % 1, tmpTanPrev);
      v.curve.getTangentAt((v.u + 0.014) % 1, tmpTanNext);
      const curv = tmpTanNext.distanceTo(tmpTanPrev);
      let targetSpeed = v.baseSpeed * Math.max(0.45, 1.0 - curv * 0.78);

      // Slow zones (KPP gatehouse, zebra pedestrian crossings)
      for (let z = 0; z < v.slowZones.length; z++) {
        const sz = v.slowZones[z];
        let du = Math.abs(v.u - sz.u);
        if (du > 0.5) du = 1 - du;
        if (du < sz.radius) {
          const blend = 1 - du / sz.radius;
          const zoneSpeed = v.baseSpeed * sz.factor;
          targetSpeed = Math.min(targetSpeed, v.baseSpeed * (1 - blend) + zoneSpeed * blend);
        }
      }

      // Safe-gap collision avoidance against vehicles ahead on the same loop
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue;
        const other = vehicles[j];
        if (other.loopId !== v.loopId) continue;
        const aheadGap = (other.u - v.u + 1) % 1;
        if (aheadGap > 0 && aheadGap < v.minSafeGap) {
          const ratio = Math.max(0, (aheadGap - v.minSafeGap * 0.5) / (v.minSafeGap * 0.5));
          targetSpeed = Math.min(targetSpeed, other.speed * ratio * 0.9);
        }
      }

      // Smooth acceleration / deceleration
      const accelRate = targetSpeed < v.speed ? 3.2 : 1.7;
      v.speed += (targetSpeed - v.speed) * Math.min(1, dt * accelRate);

      // Advance along curve by arc length
      const duStep = (v.speed * dt) / v.curveLength;
      v.u = (v.u + duStep) % 1;

      v.curve.getPointAt(v.u, tmpPos);
      v.curve.getTangentAt(v.u, tmpTan);

      // Actual world distance traveled drives exact physical wheel rotation
      const ds = tmpPos.distanceTo(v.prevPos);
      if (ds > 0 && ds < 1.5) {
        const angleInc = ds / v.wheelRadius;
        for (let k = 0; k < v.wheels.length; k++) {
          v.wheels[k].rotation.x += angleInc;
        }
      }
      v.prevPos.copy(tmpPos);

      v.root.position.x = tmpPos.x;
      v.root.position.z = tmpPos.z;
      v.root.rotation.y = Math.atan2(tmpTan.x, tmpTan.z);

      if (v.beacon) {
        const pulse = Math.max(0, Math.sin(elapsed * 4.5 + v.beaconPhase));
        v.beacon.emissiveIntensity = 0.25 + pulse * 2.2;
      }
    }
  };

  const updateNight = (nightFactor: number) => {
    const n = Math.max(0, Math.min(1, nightFactor));
    headlightMat.emissiveIntensity = 0.3 + n * 2.9;
    taillightMat.emissiveIntensity = 0.4 + n * 2.2;
    headlightConeMat.opacity = n * 0.22;
    headlightPoolMat.opacity = n * 0.55;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    addWorkerPath,
    addStationaryWorker,
    addVehicle,
    update,
    updateNight,
    dispose,
  };
}
