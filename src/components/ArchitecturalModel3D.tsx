import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Layers, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { ensureGsap, prefersReducedMotion } from '../motion/gsapSetup';
import { useSiteContent } from '../context/SiteContentContext';
import { CustomModelMeta, loadModelBinary } from '../data/custom3dStorage';
import {
  createArchitecturalTextures,
  createSkyDome,
} from '../three/architecturalTextures';
import { populateSiteLandscape } from '../three/architecturalLandscape';
import { populateObjectDetails } from '../three/architecturalDetails';
import { buildIndustrialDiorama } from '../three/industrialDioramaBuilder';
import { createLivingAgentsSystem } from '../three/livingIndustrialAgents';

import {
  CameraPreset,
  ColorGradePreset,
  HotspotDef,
  LayerVisibility,
  MODEL_CONFIGS,
  ModelConfig,
  ModelKey,
  ModelRenderMode,
} from '../data/modelConfigs';

export type {
  CameraPreset,
  ColorGradePreset,
  HotspotDef,
  LayerVisibility,
  ModelConfig,
  ModelKey,
  ModelRenderMode,
};
export { MODEL_CONFIGS };

const GRADE_OPTIONS: { id: ColorGradePreset; label: string; filter: string }[] = [
  { id: 'daylight', label: 'Дневной', filter: 'contrast(1.04) saturate(1.04)' },
  { id: 'golden', label: 'Тёплый', filter: 'contrast(1.07) saturate(1.1) sepia(0.06)' },
  { id: 'editorial', label: 'Студия', filter: 'contrast(1.05) saturate(0.92)' },
];

const MODE_LABELS: { id: ModelRenderMode; num: string; label: string }[] = [
  { id: 'wireframe', num: '01', label: 'Каркас' },
  { id: 'volume', num: '02', label: 'Объём' },
  { id: 'presentation', num: '03', label: 'Презентация' },
];

interface ArchitecturalModel3DProps {
  className?: string;
  initialModel?: string;
  onModelChange?: (key: string) => void;
  hideBuiltInHud?: boolean;
  showPins?: boolean;
  externalMode?: ModelRenderMode;
  externalExplode?: number;
  externalSunHour?: number;
  externalLayerVis?: LayerVisibility;
  externalPresetTrigger?: { id: string; seq: number } | null;
}

const DEFAULT_CUSTOM_CONFIG: ModelConfig = {
  key: 'ep01',
  shortLabel: '3D-модель',
  fullName: 'Пользовательская 3D-модель',
  initialCam: [24, 15, 24],
  initialTarget: [0, 2.5, 0],
  presets: [
    { id: 'iso', label: 'Изометрия', pos: [24, 15, 24], target: [0, 2.5, 0] },
    { id: 'front', label: 'Фасад', pos: [0, 6.5, 28], target: [0, 2.5, 0] },
    { id: 'side', label: 'Сбоку', pos: [28, 7.5, 0], target: [0, 2.5, 0] },
    { id: 'top', label: 'Генплан', pos: [0.1, 34, 4], target: [0, 0, 0] },
  ],
  hotspots: [],
};

interface ProjectedPin {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

interface ExplodablePart {
  mesh: THREE.Object3D;
  baseY: number;
  layer: number; // 0 plinth, 1 structure, 2 equipment, 3 roofs/domes
}

export const ArchitecturalModel3D: React.FC<ArchitecturalModel3DProps> = ({
  className = '',
  initialModel = 'ep00',
  onModelChange,
  hideBuiltInHud = false,
  showPins = true,
  externalMode,
  externalExplode,
  externalSunHour,
  externalLayerVis,
  externalPresetTrigger,
}) => {
  const { cms } = useSiteContent();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [modelKey, setModelKey] = useState<string>(initialModel);
  const [mode, setMode] = useState<ModelRenderMode>('presentation');
  const [colorGrade, setColorGrade] = useState<ColorGradePreset>('daylight');
  const [activePreset, setActivePreset] = useState<string>('iso');
  const [explode, setExplode] = useState(0); // 0..100
  const [sunHour, setSunHour] = useState(11.5); // 6..23.5 (Full Day / Sunset / Night)
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [webglFailed, setWebglFailed] = useState(false);
  const [loadingCustom, setLoadingCustom] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Sync external initialModel changes (e.g. clicking "Показать на сайте" in Admin Panel)
  useEffect(() => {
    if (initialModel && initialModel !== modelKey) {
      setPins([]);
      setActiveHotspot(null);
      setActivePreset('iso');
      setExplode(0);
      setModelKey(initialModel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialModel]);

  const activeCustomMeta: CustomModelMeta | null = useMemo(
    () => cms.customModels.find((m) => m.id === modelKey) ?? null,
    [cms.customModels, modelKey],
  );

  const isBuiltInKey =
    modelKey === 'ep00' ||
    modelKey === 'ep01' ||
    modelKey === 'ep05' ||
    modelKey === 'ep03';

  const config: ModelConfig = isBuiltInKey
    ? MODEL_CONFIGS[modelKey]
    : activeCustomMeta
      ? {
          ...DEFAULT_CUSTOM_CONFIG,
          shortLabel: activeCustomMeta.shortLabel,
          fullName: activeCustomMeta.fullName,
        }
      : MODEL_CONFIGS.ep00;

  const currentHotspot = useMemo(
    () => config.hotspots.find((h) => h.id === activeHotspot) ?? null,
    [config.hotspots, activeHotspot],
  );

  const sceneApiRef = useRef<{
    flyTo: (pos: [number, number, number], target: [number, number, number], presetId?: string) => void;
    applyMode: (m: ModelRenderMode) => void;
    applyExplode: (val: number) => void;
    applySun: (hour: number, grade?: ColorGradePreset) => void;
    applyLayerVis: (vis: LayerVisibility) => void;
  } | null>(null);

  const explodeRef = useRef(explode);
  const modeRef = useRef(mode);
  const sunRef = useRef(sunHour);
  const gradeRef = useRef<ColorGradePreset>(colorGrade);
  const showPinsRef = useRef(showPins);
  showPinsRef.current = showPins;
  const hideHudRef = useRef(hideBuiltInHud);
  hideHudRef.current = hideBuiltInHud;
  const lastPinsRef = useRef<ProjectedPin[]>([]);
  const layerVisRef = useRef<LayerVisibility>(
    externalLayerVis ?? {
      architecture: true,
      networks: true,
      equipment: true,
      landscape: true,
    },
  );

  // Sync optional external controlled props cleanly
  useEffect(() => {
    if (externalMode !== undefined && externalMode !== mode) {
      setMode(externalMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalMode]);

  useEffect(() => {
    if (externalExplode !== undefined && externalExplode !== explode) {
      setExplode(externalExplode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalExplode]);

  useEffect(() => {
    if (externalSunHour !== undefined && externalSunHour !== sunHour) {
      setSunHour(externalSunHour);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSunHour]);

  useEffect(() => {
    if (!externalLayerVis) return;
    layerVisRef.current = externalLayerVis;
    sceneApiRef.current?.applyLayerVis(externalLayerVis);
  }, [externalLayerVis]);

  useEffect(() => {
    if (!externalPresetTrigger || !sceneApiRef.current) return;
    const { id } = externalPresetTrigger;
    if (id === 'reset' || id === 'iso') {
      setActiveHotspot(null);
      setExplode(0);
      sceneApiRef.current.flyTo(config.initialCam, config.initialTarget, 'iso');
      return;
    }
    const found = config.presets.find((p) => p.id === id);
    if (found) {
      setActiveHotspot(null);
      sceneApiRef.current.flyTo(found.pos, found.target, found.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPresetTrigger]);

  useEffect(() => {
    explodeRef.current = explode;
    sceneApiRef.current?.applyExplode(explode);
  }, [explode]);

  useEffect(() => {
    modeRef.current = mode;
    sceneApiRef.current?.applyMode(mode);
  }, [mode]);

  useEffect(() => {
    sunRef.current = sunHour;
    sceneApiRef.current?.applySun(sunHour, gradeRef.current);
  }, [sunHour]);

  useEffect(() => {
    gradeRef.current = colorGrade;
    sceneApiRef.current?.applySun(sunRef.current, colorGrade);
  }, [colorGrade]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const gsap = ensureGsap();
    const reduced = prefersReducedMotion();
    const builtInKey: ModelKey | null =
      modelKey === 'ep00' ||
      modelKey === 'ep01' ||
      modelKey === 'ep05' ||
      modelKey === 'ep03'
        ? modelKey
        : null;
    const customMeta = !builtInKey
      ? cms.customModels.find((m) => m.id === modelKey) ?? null
      : null;
    const cfg = builtInKey ? MODEL_CONFIGS[builtInKey] : DEFAULT_CUSTOM_CONFIG;
    let isCancelled = false;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EBF1F3');
    scene.fog = new THREE.Fog('#EBF1F3', 58, 128);

    // Photorealistic IBL environment reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    // Dynamic atmospheric Sky Dome synced with Sun slider
    const skyDome = createSkyDome();
    scene.add(skyDome.mesh);

    // Zero-dependency procedural PBR textures + bump maps
    const tex = createArchitecturalTextures();

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(aspect < 1 ? 48 : 35, aspect, 0.2, 180);
    camera.position.set(...cfg.initialCam);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 12;
    controls.maxDistance = 54;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 1.25;
    controls.target.set(...cfg.initialTarget);
    controls.update();

    const onControlStart = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlStart);

    // ===== LIGHTING (DYNAMIC SUN STUDY 08:00 -> 20:00 + COOL/WARM SPLIT) =====
    const hemiLight = new THREE.HemisphereLight('#E4F1F8', '#9BB0B8', 0.85);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF5E4', 1.8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 95;
    const d = 26;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.028;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#6AAEC0', 0.62);
    rimLight.position.set(-24, 16, -20);
    scene.add(rimLight);

    // ===== PHOTOREALISTIC PBR ARCHITECTURAL MATERIALS =====
    const mats = {
      asphalt: new THREE.MeshStandardMaterial({
        map: tex.asphaltMap,
        bumpMap: tex.asphaltBump,
        bumpScale: 0.03,
        normalMap: tex.asphaltNormal,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughnessMap: tex.asphaltRough,
        roughness: 0.86,
        metalness: 0.05,
      }),
      gravel: new THREE.MeshStandardMaterial({
        map: tex.gravelMap,
        bumpMap: tex.gravelBump,
        bumpScale: 0.05,
        normalMap: tex.gravelNormal,
        normalScale: new THREE.Vector2(1.2, 1.2),
        roughness: 0.96,
        metalness: 0.02,
      }),
      grass: new THREE.MeshStandardMaterial({
        map: tex.grassMap,
        roughness: 0.95,
        metalness: 0,
      }),
      steppeGrass: new THREE.MeshStandardMaterial({
        map: tex.steppeGrassMap,
        normalMap: tex.steppeGrassNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.97,
        metalness: 0,
      }),
      resortGrass: new THREE.MeshStandardMaterial({
        map: tex.resortGrassMap,
        roughness: 0.95,
        metalness: 0,
      }),
      palmFrondMat: new THREE.MeshStandardMaterial({
        map: tex.palmFrondMap,
        alphaMap: tex.palmFrondAlpha,
        alphaTest: 0.35,
        roughness: 0.72,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
      foliageLeafMat: new THREE.MeshStandardMaterial({
        map: tex.foliageLeafMap,
        bumpMap: tex.foliageLeafBump,
        bumpScale: 0.08,
        roughness: 0.86,
        metalness: 0,
      }),
      concrete: new THREE.MeshStandardMaterial({
        map: tex.concreteMap,
        bumpMap: tex.concreteBump,
        bumpScale: 0.025,
        roughness: 0.78,
        metalness: 0.04,
      }),
      stoneWarm: new THREE.MeshStandardMaterial({
        color: '#F3EDE3',
        map: tex.travertineMap,
        bumpMap: tex.travertineBump,
        bumpScale: 0.035,
        roughness: 0.78,
        metalness: 0.03,
      }),
      woodAccent: new THREE.MeshStandardMaterial({
        map: tex.woodMap,
        bumpMap: tex.woodBump,
        bumpScale: 0.03,
        roughness: 0.64,
        metalness: 0.04,
      }),
      roofMetal: new THREE.MeshStandardMaterial({
        map: tex.corrugatedMap,
        bumpMap: tex.corrugatedBump,
        bumpScale: 0.09,
        roughness: 0.34,
        metalness: 0.62,
      }),
      steelDark: new THREE.MeshStandardMaterial({
        color: '#222A2F',
        roughness: 0.32,
        metalness: 0.78,
      }),
      tankBody: new THREE.MeshStandardMaterial({
        map: tex.metalMap,
        bumpMap: tex.metalBump,
        bumpScale: 0.04,
        roughnessMap: tex.metalRough,
        roughness: 0.34,
        metalness: 0.76,
      }),
      tealBrand: new THREE.MeshStandardMaterial({
        color: '#006570',
        roughness: 0.26,
        metalness: 0.42,
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: '#127C8C',
        bumpMap: tex.waterBump,
        bumpScale: 0.045,
        roughness: 0.06,
        metalness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.88,
      }),
      truckOrange: new THREE.MeshPhysicalMaterial({
        color: '#C8502A',
        roughness: 0.24,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      railWood: new THREE.MeshStandardMaterial({ color: '#5A4A3E', roughness: 0.92, metalness: 0.02 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#0B5C69',
        roughness: 0.06,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.76,
      }),
      windowGlow: new THREE.MeshStandardMaterial({
        color: '#FFF3DC',
        emissive: '#FFC978',
        emissiveIntensity: 0.18,
        roughness: 0.3,
      }),
    };

    const clayMat = new THREE.MeshStandardMaterial({ color: '#F2F5F6', roughness: 0.92, metalness: 0.02 });
    const clayAccent = new THREE.MeshStandardMaterial({ color: '#CBE0E4', roughness: 0.85, metalness: 0.05 });
    const wireSurface = new THREE.MeshBasicMaterial({
      color: '#F6F9FA',
      transparent: true,
      opacity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const siteGroup = new THREE.Group();
    scene.add(siteGroup);

    const meshRecords: { mesh: THREE.Mesh; pbr: THREE.Material; isAccent?: boolean }[] = [];
    const wireOverlays: THREE.LineSegments[] = [];
    const explodable: ExplodablePart[] = [];
    const animators: ((elapsed: number) => void)[] = [];
    const dynamicUpdaters: ((elapsed: number, dt: number, cam: THREE.Camera) => void)[] = [];
    const nightUpdaters: ((hour: number, nightFactor: number) => void)[] = [];
    const extraDisposers: (() => void)[] = [];

    const addPart = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number],
      opts?: { rot?: [number, number, number]; isAccent?: boolean; cast?: boolean; layer?: number },
    ) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      if (opts?.rot) mesh.rotation.set(...opts.rot);
      mesh.castShadow = opts?.cast ?? true;
      mesh.receiveShadow = true;
      siteGroup.add(mesh);
      meshRecords.push({ mesh, pbr: mat, isAccent: opts?.isAccent });
      explodable.push({ mesh, baseY: pos[1], layer: opts?.layer ?? 0 });

      const edges = new THREE.EdgesGeometry(geo, 26);
      const lineMat = new THREE.LineBasicMaterial({
        color: opts?.isAccent ? '#006570' : '#435B62',
        transparent: true,
        opacity: 0.12,
      });
      const line = new THREE.LineSegments(edges, lineMat);
      mesh.add(line);
      wireOverlays.push(line);
      return mesh;
    };

    // Common Ground Shadow Plane & CAD Grid
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.ShadowMaterial({ opacity: 0.25 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const gridHelper = new THREE.GridHelper(76, 38, '#9AB4BB', '#D3DFE2');
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // ===== MODEL BUILDERS (1:1 PHOTO-MATCHED WITH REAL EP.KZ RENDERS) =====
    const silverRoofMat = new THREE.MeshStandardMaterial({
      map: tex.corrugatedSilverMap,
      normalMap: tex.corrugatedSilverNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      bumpMap: tex.corrugatedSilverBump,
      bumpScale: 0.14,
      roughness: 0.42,
      metalness: 0.36,
    });
    const darkSlatMat = new THREE.MeshStandardMaterial({
      map: tex.darkHorizontalSlatMap,
      normalMap: tex.darkHorizontalSlatNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      bumpMap: tex.darkHorizontalSlatBump,
      bumpScale: 0.1,
      roughness: 0.48,
      metalness: 0.45,
    });
    const weatheredOakMat = new THREE.MeshStandardMaterial({
      map: tex.weatheredOakMap,
      normalMap: tex.weatheredOakNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      bumpMap: tex.weatheredOakBump,
      bumpScale: 0.07,
      roughness: 0.74,
      metalness: 0.02,
    });
    const ashlarStoneMat = new THREE.MeshStandardMaterial({
      map: tex.ashlarLightMap,
      normalMap: tex.ashlarLightNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      bumpMap: tex.ashlarLightBump,
      bumpScale: 0.06,
      roughness: 0.78,
      metalness: 0.02,
    });
    const darkMirrorGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#171E24',
      roughness: 0.05,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.92,
    });
    const mashrabiyaScreenMat = new THREE.MeshStandardMaterial({
      map: tex.mashrabiyaMap,
      alphaMap: tex.mashrabiyaAlpha,
      transparent: true,
      alphaTest: 0.35,
      roughness: 0.38,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });
    const couFriezeMat = new THREE.MeshStandardMaterial({
      map: tex.couPortalFriezeMap,
      roughness: 0.72,
      metalness: 0.08,
    });
    const fescoMat = new THREE.MeshStandardMaterial({
      map: tex.fescoContainerMap,
      roughness: 0.46,
      metalness: 0.42,
    });
    const beachSandMat = new THREE.MeshStandardMaterial({
      map: tex.beachSandMap,
      normalMap: tex.beachSandNormal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      bumpMap: tex.beachSandBump,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0,
    });
    const thatchMat = new THREE.MeshStandardMaterial({
      map: tex.thatchRoofMap,
      normalMap: tex.thatchRoofNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      bumpMap: tex.thatchRoofBump,
      bumpScale: 0.09,
      roughness: 0.94,
      metalness: 0,
    });
    const lagoonMat = new THREE.MeshPhysicalMaterial({
      map: tex.lagoonWaterMap,
      bumpMap: tex.waterBump,
      bumpScale: 0.045,
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.9,
    });
    const railTankBrownMat = new THREE.MeshStandardMaterial({
      color: '#8E7F78',
      roughness: 0.38,
      metalness: 0.52,
    });
    const truckVividRedMat = new THREE.MeshPhysicalMaterial({
      color: '#EE4420',
      roughness: 0.22,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const royalBlueTrimMat = new THREE.MeshStandardMaterial({
      color: '#2563EB',
      roughness: 0.35,
      metalness: 0.2,
    });
    const slideCyanMat = new THREE.MeshPhysicalMaterial({
      color: '#1AC6F5',
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const kidsYellowMat = new THREE.MeshStandardMaterial({
      color: '#F5C523',
      roughness: 0.38,
      metalness: 0.08,
    });
    const smokyDomeGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#3F505C',
      roughness: 0.05,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const whiteCleanMat = new THREE.MeshStandardMaterial({
      color: '#F1F2F3',
      roughness: 0.72,
      metalness: 0.03,
    });

    if (modelKey === 'ep00') {
      // ===== EP-00: FLAGSHIP INDUSTRIAL PROCESS COMPLEX DIORAMA =====
      const diorama = buildIndustrialDiorama(siteGroup, meshRecords, explodable, {
        asphalt: mats.asphalt,
        concrete: mats.concrete,
        grass: mats.grass,
        steppeGrass: mats.steppeGrass,
        steelDark: mats.steelDark,
        tankBody: mats.tankBody,
        tealBrand: mats.tealBrand,
        glass: mats.glass,
        windowGlow: mats.windowGlow,
        foliageLeafMat: mats.foliageLeafMat,
      });
      dynamicUpdaters.push((el, dt, cam) => diorama.update(el, dt, cam));
      nightUpdaters.push((hr, nf) => diorama.updateSun(hr, nf));
      extraDisposers.push(() => diorama.dispose());
    } else if (modelKey === 'ep01') {
      // ===== EP-01: 1-TO-1 WITH proj-06/01.jpg & 02.jpg =====
      // Site plinth: light crushed gravel base + asphalt yard + dark-green lawn + white perimeter wall
      addPart(new THREE.BoxGeometry(30, 0.4, 22), mats.gravel, [0, 0.2, 0], { cast: false, layer: 0 });
      addPart(new THREE.BoxGeometry(19.8, 0.08, 19.6), mats.asphalt, [-3.8, 0.44, 0], { cast: false, layer: 0 });
      // White parking stripes matching proj-06/01-02.jpg
      const stripeMat = new THREE.MeshStandardMaterial({ color: '#F0F2F3', roughness: 0.75 });
      [5.5, 6.9, 8.3, 9.7].forEach((pz) => {
        addPart(new THREE.BoxGeometry(2.6, 0.02, 0.08), stripeMat, [-8.8, 0.495, pz], { cast: false, layer: 0 });
      });
      // Dark olive lawn rectangle + trapezoidal dark-earth bund mound
      const lawnDarkMat = new THREE.MeshStandardMaterial({ color: '#394D24', roughness: 0.96 });
      const earthBundMat = new THREE.MeshStandardMaterial({ color: '#5C4030', roughness: 0.98 });
      addPart(new THREE.BoxGeometry(5.6, 0.1, 7.2), lawnDarkMat, [-4.8, 0.45, 5.4], { cast: false, layer: 0 });
      addPart(new THREE.BoxGeometry(2.8, 0.82, 5.2), earthBundMat, [-4.8, 0.88, 5.4], { layer: 1 });
      // Clean white perimeter walls
      addPart(new THREE.BoxGeometry(30, 1.5, 0.28), whiteCleanMat, [0, 1.15, -10.86], { layer: 0 });
      addPart(new THREE.BoxGeometry(0.28, 1.5, 22), whiteCleanMat, [-14.86, 1.15, 0], { layer: 0 });
      addPart(new THREE.BoxGeometry(0.28, 1.5, 22), whiteCleanMat, [14.86, 1.15, 0], { layer: 0 });
      addPart(new THREE.BoxGeometry(11.5, 1.5, 0.28), whiteCleanMat, [-9.1, 1.15, 10.86], { layer: 0 });
      addPart(new THREE.BoxGeometry(11.5, 1.5, 0.28), whiteCleanMat, [9.1, 1.15, 10.86], { layer: 0 });

      // 3 Large Silver Corrugated-Roof Canopies with exposed dark-steel gable trusses!
      const buildTankCanopy = (cx: number, cz: number, w: number, d: number, withTanks = true) => {
        // Light crushed gravel containment island + concrete curb
        addPart(new THREE.BoxGeometry(w + 0.9, 0.12, d + 1.0), mats.gravel, [cx, 0.5, cz], { cast: false, layer: 0 });
        if (withTanks) {
          for (let t = -1; t <= 1; t += 2) {
            addPart(
              new THREE.CylinderGeometry(0.68, 0.68, d - 1.4, 20),
              whiteCleanMat,
              [cx + t * 1.45, 1.38, cz],
              { rot: [Math.PI / 2, 0, 0], layer: 2 },
            );
          }
        }
        for (let z = -d / 2 + 0.4; z <= d / 2 - 0.35; z += 2.2) {
          addPart(new THREE.BoxGeometry(0.16, 2.5, 0.16), mats.steelDark, [cx - w / 2 + 0.2, 1.75, cz + z], { layer: 1 });
          addPart(new THREE.BoxGeometry(0.16, 2.5, 0.16), mats.steelDark, [cx + w / 2 - 0.2, 1.75, cz + z], { layer: 1 });
        }
        // Exposed dark-steel truss chords & diagonal web bars on gable ends
        [-d / 2 + 0.25, d / 2 - 0.25].forEach((gz) => {
          addPart(new THREE.BoxGeometry(w - 0.2, 0.14, 0.14), mats.steelDark, [cx, 3.0, cz + gz], { layer: 3 });
          addPart(new THREE.BoxGeometry(w - 0.2, 0.14, 0.14), mats.steelDark, [cx, 3.55, cz + gz], { layer: 3 });
          for (let wx = -w / 2 + 0.8; wx <= w / 2 - 0.8; wx += 1.4) {
            addPart(new THREE.BoxGeometry(0.08, 0.72, 0.08), mats.steelDark, [cx + wx, 3.28, cz + gz], {
              rot: [0, 0, 0.75],
              layer: 3,
            });
          }
        });
        // Bright corrugated silver sheet-metal roof (proj-06/01.jpg!)
        addPart(new THREE.BoxGeometry(w + 0.4, 0.16, d + 0.3), silverRoofMat, [cx, 3.68, cz], { rot: [0, 0, 0.03], layer: 3 });
      };
      buildTankCanopy(-6.4, -4.6, 6.2, 8.8, true);
      buildTankCanopy(1.6, -4.6, 6.2, 8.8, true);
      // Long 3rd canopy running along railway siding (proj-06/01.jpg)
      buildTankCanopy(7.6, -4.0, 4.2, 10.6, false);

      // White & Gray-Banded Water Tower on square white stepped plinth + white ladder cage (proj-06/02.jpg!)
      const tx = -11.4, tz = 4.6;
      const grayBandMat = new THREE.MeshStandardMaterial({ color: '#8A949A', roughness: 0.45, metalness: 0.25 });
      addPart(new THREE.BoxGeometry(3.2, 0.42, 3.2), whiteCleanMat, [tx, 0.65, tz], { layer: 0 });
      addPart(new THREE.CylinderGeometry(0.62, 0.74, 8.4, 22), whiteCleanMat, [tx, 5.05, tz], { layer: 1 });
      addPart(new THREE.CylinderGeometry(1.38, 1.38, 3.1, 24), whiteCleanMat, [tx, 10.65, tz], { layer: 2 });
      // Signature gray horizontal band matching proj-06/02.jpg (fixed shaft collar radius!)
      addPart(new THREE.CylinderGeometry(1.4, 1.4, 0.9, 24), grayBandMat, [tx, 10.85, tz], { layer: 2 });
      addPart(new THREE.CylinderGeometry(0.73, 0.75, 0.28, 24), grayBandMat, [tx, 6.2, tz], { layer: 1 });
      addPart(new THREE.BoxGeometry(0.1, 10.2, 0.1), whiteCleanMat, [tx + 0.85, 5.8, tz], { layer: 1 });
      for (let ly = 2.0; ly <= 10.2; ly += 0.95) {
        addPart(new THREE.TorusGeometry(0.32, 0.035, 6, 12), whiteCleanMat, [tx + 0.82, ly, tz], {
          rot: [Math.PI / 2, 0, 0],
          layer: 1,
        });
      }

      // White Modular ABK Cabin with Royal-Blue Top Fascia & Narrow Vertical Windows (proj-06/01-02.jpg!)
      addPart(new THREE.BoxGeometry(4.8, 2.25, 2.4), whiteCleanMat, [-5.0, 1.56, 0.8], { layer: 1 });
      addPart(new THREE.BoxGeometry(4.86, 0.24, 2.46), royalBlueTrimMat, [-5.0, 2.75, 0.8], { isAccent: true, layer: 3 });
      [-6.5, -5.0, -3.5].forEach((wx) => {
        addPart(new THREE.BoxGeometry(0.45, 1.1, 2.44), mats.steelDark, [wx, 1.75, 0.8], { layer: 1 });
        addPart(new THREE.BoxGeometry(0.34, 0.96, 2.48), mats.glass, [wx, 1.75, 0.8], { isAccent: true, layer: 1 });
      });

      // Central Fuel Loading Canopy + Dark-Gray Horizontally-Clad Workshop + FESCO Generator Container!
      addPart(new THREE.BoxGeometry(2.6, 0.14, 8.6), silverRoofMat, [-0.5, 3.6, 5.0], { layer: 3 });
      for (let z = 1.4; z <= 8.6; z += 2.4) {
        addPart(new THREE.BoxGeometry(0.14, 3.2, 0.14), mats.steelDark, [-0.5, 2.0, z], { layer: 1 });
      }
      // Dark horizontally-clad workshop building with silver corrugated pitched roof
      addPart(new THREE.BoxGeometry(7.2, 2.8, 5.4), darkSlatMat, [7.6, 1.85, 5.4], { layer: 1 });
      addPart(new THREE.BoxGeometry(7.8, 0.16, 6.0), silverRoofMat, [7.6, 3.38, 5.4], { rot: [0.05, 0, 0], layer: 3 });
      // Black/White FESCO generator container prominently visible in yard (exact match to proj-06/01.jpg!)
      addPart(new THREE.BoxGeometry(2.6, 1.65, 1.35), fescoMat, [2.8, 1.28, 3.4], { layer: 2 });

      // Railway Siding & 3 Taupe-Brown Coupled Tank Cars (proj-06/01-02.jpg!)
      const rx = 11.4;
      addPart(new THREE.BoxGeometry(3.2, 0.25, 18.8), mats.gravel, [rx, 0.52, -1.2], { cast: false, layer: 0 });
      addPart(new THREE.BoxGeometry(0.1, 0.12, 18.2), mats.steelDark, [rx - 0.55, 0.72, -1.2], { layer: 0 });
      addPart(new THREE.BoxGeometry(0.1, 0.12, 18.2), mats.steelDark, [rx + 0.55, 0.72, -1.2], { layer: 0 });
      for (let sz = -9.8; sz <= 7.4; sz += 0.9) {
        addPart(new THREE.BoxGeometry(1.7, 0.08, 0.22), mats.railWood, [rx, 0.66, sz], { cast: false, layer: 0 });
      }
      addPart(new THREE.BoxGeometry(1.6, 1.0, 0.24), mats.steelDark, [rx, 1.2, 7.6], { layer: 1 });

      const railConsist = new THREE.Group();
      siteGroup.add(railConsist);
      explodable.push({ mesh: railConsist, baseY: 0, layer: 2 });
      [-6.8, -2.2, 2.4].forEach((cz) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 4.0), mats.steelDark);
        frame.position.set(rx, 1.05, cz);
        frame.castShadow = true;
        railConsist.add(frame);
        meshRecords.push({ mesh: frame, pbr: mats.steelDark });

        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.75, 22), railTankBrownMat);
        cyl.rotation.x = Math.PI / 2;
        cyl.position.set(rx, 2.15, cz);
        cyl.castShadow = true;
        railConsist.add(cyl);
        meshRecords.push({ mesh: cyl, pbr: railTankBrownMat });

        const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.35, 12), mats.steelDark);
        hatch.position.set(rx, 3.15, cz);
        railConsist.add(hatch);
        meshRecords.push({ mesh: hatch, pbr: mats.steelDark });
      });
      animators.push((elapsed) => {
        railConsist.position.z = Math.sin(elapsed * 0.42) * 1.65;
      });

      // Vivid Red-Orange 6-Wheel Rotating-Wheel Fuel Tanker Trucks + Articulated PPE Workers (proj-06/01.jpg!)
      const truckLoopCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-11.8, 0.48, 8.2),
          new THREE.Vector3(-11.8, 0.48, -0.5),
          new THREE.Vector3(-11.8, 0.48, -8.8),
          new THREE.Vector3(-2.6, 0.48, -9.8),
          new THREE.Vector3(5.6, 0.48, -8.6),
          new THREE.Vector3(4.6, 0.48, -0.8),
          new THREE.Vector3(0.8, 0.48, 1.4),
          new THREE.Vector3(0.8, 0.48, 8.4),
          new THREE.Vector3(-5.2, 0.48, 9.2),
        ],
        true,
      );
      const ep01Agents = createLivingAgentsSystem(siteGroup, meshRecords, explodable);
      ep01Agents.addVehicle({
        type: 'tanker_truck',
        curve: truckLoopCurve,
        loopId: 'ep01-yard',
        initialU: 0.05,
        baseSpeed: 2.6,
        minSafeGap: 0.25,
        cabColor: '#EE4420',
        tankColor: '#EE4420',
        scale: 0.96,
      });
      ep01Agents.addVehicle({
        type: 'tanker_truck',
        curve: truckLoopCurve,
        loopId: 'ep01-yard',
        initialU: 0.54,
        baseSpeed: 2.5,
        minSafeGap: 0.25,
        cabColor: '#EE4420',
        tankColor: '#D9DFE3',
        scale: 0.94,
      });
      // Articulated PPE yard workers walking clear of truck loop & equipment
      ep01Agents.addWorkerPath({
        waypoints: [
          new THREE.Vector3(-8.4, 0.48, 2.2),
          new THREE.Vector3(-2.4, 0.48, 2.2),
          new THREE.Vector3(-2.4, 0.48, 8.0),
        ],
        closed: false,
        speed: 0.72,
        phase: 0.15,
        vestColor: 'orange',
        hatColor: 'white',
        stopIndices: [1],
        stopDuration: 3.0,
        scale: 0.95,
      });
      ep01Agents.addWorkerPath({
        waypoints: [
          new THREE.Vector3(2.8, 0.48, 7.6),
          new THREE.Vector3(2.8, 0.48, 5.0),
          new THREE.Vector3(4.2, 0.48, 5.0),
        ],
        closed: false,
        speed: 0.68,
        phase: 0.52,
        vestColor: 'yellow',
        hatColor: 'yellow',
        stopIndices: [2],
        stopDuration: 2.8,
        scale: 0.94,
      });
      ep01Agents.addStationaryWorker({
        position: [-4.8, 0.48, 2.05],
        rotY: 0.3,
        vestColor: 'teal',
        hatColor: 'white',
        phase: 0.9,
        scale: 0.95,
      });
      ep01Agents.addStationaryWorker({
        position: [9.4, 0.48, 1.8],
        rotY: Math.PI * 0.48,
        vestColor: 'orange',
        hatColor: 'yellow',
        phase: 2.4,
        scale: 0.94,
      });
      dynamicUpdaters.push((el, dt, cam) => ep01Agents.update(el, dt, cam));
      nightUpdaters.push((_hr, nf) => ep01Agents.updateNight(nf));
      extraDisposers.push(() => ep01Agents.dispose());
    } else if (modelKey === 'ep05') {
      // ===== EP-05: 1-TO-1 WITH proj-07/01.jpg & 02.jpg =====
      // Resort terrace base + turquoise-emerald freeform lagoon + green palm island
      addPart(new THREE.BoxGeometry(27, 0.44, 21), beachSandMat, [0, 0.22, 0], { cast: false, layer: 0 });
      // Freeform turquoise-emerald lagoon pool wrapping around front & right of dome
      addPart(new THREE.CylinderGeometry(8.8, 8.8, 0.18, 36), lagoonMat, [5.4, 0.48, 3.6], {
        isAccent: true,
        cast: false,
        layer: 0,
      });
      addPart(new THREE.CylinderGeometry(5.6, 5.6, 0.18, 32), lagoonMat, [-1.5, 0.48, 7.6], {
        isAccent: true,
        cast: false,
        layer: 0,
      });
      // Green palm island inside the lagoon (exact match to proj-07/02.jpg!)
      addPart(new THREE.CylinderGeometry(2.6, 2.8, 0.34, 24), whiteCleanMat, [4.6, 0.56, 6.4], { layer: 0 });
      addPart(new THREE.CylinderGeometry(2.3, 2.4, 0.38, 24), mats.grass, [4.6, 0.62, 6.4], { cast: false, layer: 0 });

      // Sandy beach terrace edge curving along the dome front
      addPart(new THREE.CylinderGeometry(8.2, 8.4, 0.14, 36), beachSandMat, [-2.2, 0.52, -1.2], {
        cast: false,
        layer: 0,
      });

      // Monumental Smoky-Dark Mirror-Glass Geodesic Hemisphere Dome (proj-07/01-02.jpg!)
      addPart(new THREE.CylinderGeometry(7.2, 7.4, 1.0, 36), darkSlatMat, [-2.2, 0.9, -1.2], { layer: 1 });
      const domeGeo = new THREE.SphereGeometry(7.1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54);
      const dome = addPart(domeGeo, smokyDomeGlassMat, [-2.2, 1.35, -1.2], { isAccent: true, layer: 3 });
      const geodesicWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(7.16, 2), 1),
        new THREE.LineBasicMaterial({ color: '#DDE5EA', transparent: true, opacity: 0.78 }),
      );
      geodesicWire.geometry.scale(1, 0.58, 1);
      dome.add(geodesicWire);

      // Stepped 5-Story White Resort Hotel Wing behind right of dome (proj-07/02.jpg!)
      [0, 1, 2, 3, 4].forEach((fl) => {
        const w = 9.5 - fl * 0.9;
        addPart(new THREE.BoxGeometry(w, 1.25, 5.2), whiteCleanMat, [6.2 + fl * 0.35, 1.1 + fl * 1.28, -7.2], {
          layer: fl > 2 ? 3 : 1,
        });
        addPart(new THREE.BoxGeometry(w - 0.4, 0.55, 5.28), smokyDomeGlassMat, [6.2 + fl * 0.35, 1.15 + fl * 1.28, -7.2], {
          layer: fl > 2 ? 3 : 1,
        });
      });

      // Continuous Arc of 12 White Beach Umbrellas & Wooden Loungers along sandy terrace (proj-07/01-02.jpg!)
      const umbWhiteMat = new THREE.MeshStandardMaterial({ color: '#FBFBF9', roughness: 0.65 });
      for (let i = 0; i < 12; i++) {
        const ang = -0.35 + (i / 11) * 1.85;
        const ux = -2.2 + Math.cos(ang) * 8.15;
        const uz = -1.2 + Math.sin(ang) * 8.15;
        addPart(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 6), mats.steelDark, [ux, 1.12, uz], { layer: 2 });
        addPart(new THREE.ConeGeometry(0.75, 0.25, 6), umbWhiteMat, [ux, 1.82, uz], { layer: 2 });
        addPart(new THREE.BoxGeometry(0.42, 0.14, 0.95), mats.woodAccent, [ux, 0.62, uz], {
          rot: [0, -ang + Math.PI / 2, 0],
          layer: 2,
        });
      }

      // Circular Thatched-Roof Swim-Up Bar Gazebo standing inside the lagoon (proj-07/01.jpg!)
      const gx = 3.2, gz = 3.4;
      addPart(new THREE.CylinderGeometry(1.4, 1.5, 0.6, 12), beachSandMat, [gx, 0.72, gz], { layer: 1 });
      addPart(new THREE.CylinderGeometry(1.0, 1.0, 1.2, 12), whiteCleanMat, [gx, 1.2, gz], { layer: 1 });
      addPart(new THREE.ConeGeometry(2.1, 1.1, 12), thatchMat, [gx, 2.55, gz], { layer: 3 });

      // Kids' Circular Splash Pool with Bright Yellow Conical Canopy (proj-07/01.jpg!)
      addPart(new THREE.CylinderGeometry(2.2, 2.3, 0.2, 24), lagoonMat, [9.2, 0.56, 3.6], { layer: 0, cast: false });
      addPart(new THREE.CylinderGeometry(0.09, 0.11, 2.5, 8), mats.steelDark, [9.2, 1.75, 3.6], { layer: 2 });
      addPart(new THREE.ConeGeometry(2.15, 0.75, 16), kidsYellowMat, [9.2, 3.15, 3.6], { layer: 3, isAccent: true });

      // Twin Vivid Sky-Blue/Cyan Spiral Water Slides & OPEN Silver-Steel Frame Launch Tower (rear-right, ZERO foreground block!)
      const twX = 10.6, twZ = -2.4;
      const galvMat = new THREE.MeshStandardMaterial({ color: '#AEB7BD', roughness: 0.36, metalness: 0.72 });
      [
        [-1.0, -1.0],
        [1.0, -1.0],
        [-1.0, 1.0],
        [1.0, 1.0],
      ].forEach(([ox, oz]) => {
        addPart(new THREE.BoxGeometry(0.16, 5.4, 0.16), galvMat, [twX + ox, 3.15, twZ + oz], { layer: 1 });
      });
      // Cross braces & top platform deck
      addPart(new THREE.BoxGeometry(2.4, 0.22, 2.4), galvMat, [twX, 5.8, twZ], { layer: 2 });
      addPart(new THREE.BoxGeometry(2.4, 0.14, 2.4), galvMat, [twX, 3.1, twZ], { layer: 1 });
      // Top safety rail perimeter
      addPart(new THREE.BoxGeometry(2.4, 0.65, 0.08), galvMat, [twX, 6.22, twZ + 1.16], { layer: 2 });
      addPart(new THREE.BoxGeometry(2.4, 0.65, 0.08), galvMat, [twX, 6.22, twZ - 1.16], { layer: 2 });
      const slide1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(twX - 0.5, 5.5, twZ + 0.8),
        new THREE.Vector3(twX - 2.6, 4.1, twZ + 2.4),
        new THREE.Vector3(twX - 1.2, 2.7, twZ + 4.0),
        new THREE.Vector3(twX - 3.2, 1.4, twZ + 4.8),
        new THREE.Vector3(twX - 2.2, 0.65, twZ + 5.6),
      ]);
      const slide2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(twX + 0.6, 5.2, twZ + 0.8),
        new THREE.Vector3(twX + 1.8, 3.8, twZ + 2.8),
        new THREE.Vector3(twX + 0.6, 2.1, twZ + 4.4),
        new THREE.Vector3(twX - 0.6, 0.65, twZ + 5.4),
      ]);
      addPart(new THREE.TubeGeometry(slide1, 32, 0.44, 10, false), slideCyanMat, [0, 0, 0], { isAccent: true, layer: 2 });
      addPart(new THREE.TubeGeometry(slide2, 28, 0.38, 10, false), slideCyanMat, [0, 0, 0], { isAccent: true, layer: 2 });

      // Red-and-White Striped Tall Boiler Chimney + Utility House on right (proj-07/02.jpg!)
      addPart(new THREE.BoxGeometry(2.8, 1.8, 2.2), whiteCleanMat, [14.2, 1.1, -6.2], { layer: 1 });
      for (let i = 0; i < 6; i++) {
        addPart(
          new THREE.CylinderGeometry(0.32 - i * 0.025, 0.34 - i * 0.025, 1.35, 12),
          i % 2 === 0 ? whiteCleanMat : truckVividRedMat,
          [14.8, 2.6 + i * 1.35, -6.2],
          { layer: 2 },
        );
      }

      // Gentle lagoon water shimmer animation
      animators.push((elapsed) => {
        lagoonMat.opacity = 0.85 + Math.sin(elapsed * 1.8) * 0.05;
      });
    } else if (modelKey === 'ep03') {
      // ===== EP-03: 1-TO-1 WITH proj-04/01.jpg & 02.jpg =====
      // Main 2-story dark charcoal horizontal-slatted monolith
      addPart(new THREE.BoxGeometry(18.6, 5.8, 8.6), darkSlatMat, [-0.2, 2.95, 0], { layer: 1 });
      // Crisp top fascia cap & subtle base plinth
      addPart(new THREE.BoxGeometry(18.8, 0.35, 8.8), darkSlatMat, [-0.2, 5.95, 0], { layer: 3 });

      // Front facade rhythmic bays: 5 wide vertical weathered-oak timber panels + recessed louver strips (proj-04/01.jpg!)
      const frontOakXs = [-8.0, -5.8, -3.6, -1.4, 0.8];
      frontOakXs.forEach((ox) => {
        addPart(new THREE.BoxGeometry(1.45, 4.3, 0.14), weatheredOakMat, [ox, 2.85, 4.32], { layer: 2 });
      });
      // Recessed dark louver strips between front oak panels
      [-6.9, -4.7, -2.5, -0.3, 1.9].forEach((lx) => {
        addPart(new THREE.BoxGeometry(0.68, 4.3, 0.1), mats.steelDark, [lx, 2.85, 4.28], { layer: 2 });
        for (let ly = 0.9; ly <= 4.8; ly += 0.32) {
          addPart(new THREE.BoxGeometry(0.64, 0.05, 0.16), darkSlatMat, [lx, ly, 4.32], { layer: 2 });
        }
      });

      // Right side facade rhythmic bays: 4 weathered-oak panels + louver strips (proj-04/02.jpg!)
      const sideOakZs = [-4.6, -2.4, -0.2, 2.0];
      sideOakZs.forEach((oz) => {
        addPart(new THREE.BoxGeometry(0.14, 4.3, 1.45), weatheredOakMat, [9.14, 2.85, oz], { layer: 2 });
      });
      [-3.5, -1.3, 0.9].forEach((lz) => {
        addPart(new THREE.BoxGeometry(0.1, 4.3, 0.68), mats.steelDark, [9.1, 2.85, lz], { layer: 2 });
        for (let ly = 0.9; ly <= 4.8; ly += 0.32) {
          addPart(new THREE.BoxGeometry(0.16, 0.05, 0.64), darkSlatMat, [9.14, ly, lz], { layer: 2 });
        }
      });

      // Monumental Projecting Corner Light-Gray Ashlar Stone Portal (front-right corner, proj-04/01.jpg!)
      const px = 5.4, pz = 3.8;
      // Left & right massive ashlar stone piers + back return wall
      addPart(new THREE.BoxGeometry(1.5, 6.75, 3.2), ashlarStoneMat, [px - 2.35, 3.38, pz], { layer: 2 });
      addPart(new THREE.BoxGeometry(1.5, 6.75, 3.2), ashlarStoneMat, [px + 2.35, 3.38, pz], { layer: 2 });
      // Side stone wall with iconic tall vertical slit glass window (proj-04/02.jpg!)
      addPart(new THREE.BoxGeometry(0.32, 6.75, 1.1), ashlarStoneMat, [px + 2.95, 3.38, pz - 1.05], { layer: 2 });
      addPart(new THREE.BoxGeometry(0.32, 6.75, 1.1), ashlarStoneMat, [px + 2.95, 3.38, pz + 1.05], { layer: 2 });
      addPart(new THREE.BoxGeometry(0.24, 5.2, 0.72), darkMirrorGlassMat, [px + 2.95, 2.8, pz], { isAccent: true, layer: 2 });
      // Upper ashlar stone header frieze with gold-bronze emblem & KZ/RU inscription (proj-04/01.jpg!)
      addPart(new THREE.BoxGeometry(6.2, 1.65, 3.2), ashlarStoneMat, [px, 5.95, pz], { layer: 3 });
      addPart(new THREE.PlaneGeometry(5.9, 1.48), couFriezeMat, [px, 5.95, pz + 1.62], { layer: 3, cast: false });
      // Portal entry step plinth
      addPart(new THREE.BoxGeometry(6.4, 0.16, 3.6), mats.steelDark, [px, 0.08, pz + 0.1], { layer: 0 });
      // Deep reflective dark mirror glazing recessed inside portal (removes unnatural cyan tint!)
      addPart(new THREE.BoxGeometry(3.4, 5.1, 0.2), darkMirrorGlassMat, [px, 2.65, pz + 0.55], { isAccent: true, layer: 2 });
      // Full-height perforated geometric Kazakh star Mashrabiya screen!
      addPart(new THREE.PlaneGeometry(3.35, 5.0), mashrabiyaScreenMat, [px, 2.68, pz + 0.92], {
        isAccent: true,
        layer: 2,
        cast: false,
      });
      // Bright stainless-framed double glass entrance doors at ground level (exact match to proj-04/01.jpg!)
      const frameSilverMat = new THREE.MeshStandardMaterial({ color: '#D0D5D8', roughness: 0.25, metalness: 0.85 });
      addPart(new THREE.BoxGeometry(1.92, 2.2, 0.16), frameSilverMat, [px, 1.22, pz + 0.96], { layer: 2 });
      addPart(new THREE.BoxGeometry(0.82, 2.02, 0.2), darkMirrorGlassMat, [px - 0.45, 1.22, pz + 0.96], { isAccent: true, layer: 2 });
      addPart(new THREE.BoxGeometry(0.82, 2.02, 0.2), darkMirrorGlassMat, [px + 0.45, 1.22, pz + 0.96], { isAccent: true, layer: 2 });

      // Living rotating-wheel forecourt approach vehicles + walking staff on EP-03
      const ep03Road = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-14, 0.02, 10.6),
          new THREE.Vector3(0, 0.02, 10.6),
          new THREE.Vector3(14, 0.02, 10.6),
          new THREE.Vector3(16.5, 0.02, 12.2),
          new THREE.Vector3(14, 0.02, 14.0),
          new THREE.Vector3(0, 0.02, 14.0),
          new THREE.Vector3(-14, 0.02, 14.0),
          new THREE.Vector3(-16.5, 0.02, 12.2),
        ],
        true,
      );
      const ep03Agents = createLivingAgentsSystem(siteGroup, meshRecords, explodable);
      ep03Agents.addVehicle({
        type: 'sedan',
        curve: ep03Road,
        loopId: 'ep03-forecourt',
        initialU: 0.1,
        baseSpeed: 3.4,
        minSafeGap: 0.28,
        cabColor: '#DCE2E6',
      });
      ep03Agents.addVehicle({
        type: 'service_pickup',
        curve: ep03Road,
        loopId: 'ep03-forecourt',
        initialU: 0.58,
        baseSpeed: 3.0,
        minSafeGap: 0.28,
        cabColor: '#2B353C',
      });
      ep03Agents.addWorkerPath({
        waypoints: [
          new THREE.Vector3(-6.2, 0.02, 6.8),
          new THREE.Vector3(3.8, 0.02, 6.8),
        ],
        closed: false,
        speed: 0.72,
        phase: 0.2,
        vestColor: 'teal',
        hatColor: 'white',
        stopIndices: [1],
        stopDuration: 3.5,
      });
      dynamicUpdaters.push((el, dt, cam) => ep03Agents.update(el, dt, cam));
      nightUpdaters.push((_hr, nf) => ep03Agents.updateNight(nf));
      extraDisposers.push(() => ep03Agents.dispose());
    }

    let details: {
      updateSun?: (hour: number, grade?: ColorGradePreset) => void;
      dispose: () => void;
    } = { dispose: () => {} };
    let landscape: {
      updateSun: (hour: number) => void;
      dispose: () => void;
    } = { updateSun: () => {}, dispose: () => {} };

    setCustomError(null);
    setLoadingCustom(false);

    if (builtInKey && builtInKey !== 'ep00') {
      // ===== PROCEDURAL ARCHITECTURAL & ENGINEERING OBJECT DETAILS =====
      details = populateObjectDetails(
        {
          parent: siteGroup,
          meshRecords,
          explodable,
          animators,
          materials: {
            concrete: mats.concrete,
            steelDark: mats.steelDark,
            tankBody: mats.tankBody,
            roofMetal: mats.roofMetal,
            woodAccent: mats.woodAccent,
            tealBrand: mats.tealBrand,
            glass: mats.glass,
            windowGlow: mats.windowGlow,
            truckOrange: mats.truckOrange,
          },
        },
        builtInKey,
      );

      // ===== PROCEDURAL LANDSCAPE, LIGHTING, FURNITURE & CONTEXT =====
      landscape = populateSiteLandscape(
        {
          parent: siteGroup,
          meshRecords,
          animators,
          materials: {
            concrete: mats.concrete,
            asphalt: mats.asphalt,
            grass: mats.grass,
            steelDark: mats.steelDark,
            woodAccent: mats.woodAccent,
            tealBrand: mats.tealBrand,
            water: mats.water,
            steppeGrass: mats.steppeGrass,
            resortGrass: mats.resortGrass,
            palmFrondMat: mats.palmFrondMat,
            foliageLeafMat: mats.foliageLeafMat,
          },
        },
        builtInKey,
      );
    } else if (!builtInKey && customMeta) {
      // ===== USER-UPLOADED .GLB / .GLTF MODEL FROM INDEXEDDB =====
      if (customMeta.showGround) {
        addPart(new THREE.BoxGeometry(28, 0.45, 22), mats.concrete, [0, 0.225, 0], {
          cast: false,
          layer: 0,
        });
      }
      setLoadingCustom(true);
      loadModelBinary(customMeta.id)
        .then((blob) => {
          if (isCancelled) return;
          if (!blob) {
            setCustomError('3D-файл не найден в локальном хранилище. Загрузите его снова в Админ-панели.');
            setLoadingCustom(false);
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          const loader = new GLTFLoader();
          loader.load(
            objectUrl,
            (gltf) => {
              URL.revokeObjectURL(objectUrl);
              if (isCancelled) return;

              const root = gltf.scene;
              const rawBox = new THREE.Box3().setFromObject(root);
              const size = new THREE.Vector3();
              const center = new THREE.Vector3();
              rawBox.getSize(size);
              rawBox.getCenter(center);

              const maxDim = Math.max(size.x, size.y, size.z, 0.001);
              const targetSpan = 18 * (customMeta.scale || 1);
              const fitScale = targetSpan / maxDim;
              root.scale.setScalar(fitScale);

              const scaledBox = new THREE.Box3().setFromObject(root);
              const scaledCenter = new THREE.Vector3();
              scaledBox.getCenter(scaledCenter);
              root.position.set(
                -scaledCenter.x,
                (customMeta.showGround ? 0.45 : 0) - scaledBox.min.y,
                -scaledCenter.z,
              );

              const pivot = new THREE.Group();
              pivot.rotation.y = ((customMeta.rotationYDeg || 0) * Math.PI) / 180;
              pivot.add(root);
              siteGroup.add(pivot);

              const minY = scaledBox.min.y;
              const heightSpan = Math.max(scaledBox.max.y - scaledBox.min.y, 0.1);

              root.traverse((obj) => {
                if ((obj as THREE.Mesh).isMesh) {
                  const m = obj as THREE.Mesh;
                  m.castShadow = true;
                  m.receiveShadow = true;
                  meshRecords.push({ mesh: m, pbr: m.material as THREE.Material });

                  // Layer explode by relative mesh height
                  const wPos = new THREE.Vector3();
                  m.getWorldPosition(wPos);
                  const rel = (wPos.y - minY) / heightSpan;
                  const layer = rel > 0.68 ? 3 : rel > 0.35 ? 2 : 1;
                  explodable.push({ mesh: m, baseY: m.position.y, layer });

                  try {
                    const edges = new THREE.EdgesGeometry(m.geometry, 28);
                    const lineMat = new THREE.LineBasicMaterial({
                      color: '#435B62',
                      transparent: true,
                      opacity: modeRef.current === 'wireframe' ? 0.85 : 0.1,
                    });
                    const line = new THREE.LineSegments(edges, lineMat);
                    m.add(line);
                    wireOverlays.push(line);
                  } catch {
                    // Ignore complex non-standard geometry edge errors
                  }
                }
              });

              applyMode(modeRef.current);
              applyExplode(explodeRef.current);
              applySun(sunRef.current, gradeRef.current);
              setLoadingCustom(false);
            },
            undefined,
            () => {
              URL.revokeObjectURL(objectUrl);
              if (isCancelled) return;
              setCustomError('Не удалось разобрать 3D-файл. Проверьте формат (.glb / .gltf).');
              setLoadingCustom(false);
            },
          );
        })
        .catch(() => {
          if (isCancelled) return;
          setCustomError('Ошибка чтения 3D-модели из IndexedDB.');
          setLoadingCustom(false);
        });
    }

    // ===== API METHODS =====
    const applyMode = (nextMode: ModelRenderMode) => {
      // Hide architectural CAD grid in photorealistic 03 Презентация mode!
      gridHelper.visible = nextMode !== 'presentation';
      meshRecords.forEach(({ mesh, pbr, isAccent }) => {
        if (nextMode === 'wireframe') mesh.material = wireSurface;
        else if (nextMode === 'volume') mesh.material = isAccent ? clayAccent : clayMat;
        else mesh.material = pbr;
      });
      wireOverlays.forEach((line) => {
        const m = line.material as THREE.LineBasicMaterial;
        m.opacity = nextMode === 'wireframe' ? 0.85 : nextMode === 'volume' ? 0.18 : 0.03;
      });
    };

    const applyExplode = (pct: number) => {
      const f = pct / 100;
      explodable.forEach((part) => {
        part.mesh.position.y = part.baseY + f * part.layer * 2.15;
      });
    };

      const applySun = (hour: number, grade: ColorGradePreset = gradeRef.current) => {
      const isStudioDiorama = builtInKey === 'ep00';

      // Continuous Night Factor: 0 (07:30–17:30), ramps 0->1 (17:30–20:30), 1->0 (06:00–07:30)
      const nightFactor =
        hour >= 17.5
          ? Math.min(1, (hour - 17.5) / 3.0)
          : hour <= 7.5
            ? Math.min(1, (7.5 - hour) / 1.5)
            : 0;

      // Solar arc position across 06:00–19:30, moonlight angle at night
      const tDay = Math.max(0, Math.min(1, (hour - 6.0) / 13.5));
      const angle = (tDay - 0.5) * Math.PI * 0.94;
      const elevation = Math.max(0.18, Math.sin(tDay * Math.PI));
      const r = 34;

      if (nightFactor < 0.72) {
        sunLight.position.set(
          Math.sin(angle) * r,
          elevation * 34 + 6,
          Math.cos(angle) * r * 0.65,
        );
        const dayMult = 1 - nightFactor;
        sunLight.intensity = 0.45 + (0.95 + elevation * 0.85) * dayMult;
        const warmth = Math.max(1 - elevation, nightFactor * 0.85);
        sunLight.color.setRGB(1.0, 0.96 - warmth * 0.17, 0.89 - warmth * 0.34);
      } else {
        // Cool readable architectural moonlight silhouette key
        sunLight.position.set(-20, 26, 22);
        sunLight.intensity = 0.44;
        sunLight.color.set('#8BB2DC');
      }

      // Apply live architectural color-grade preset + night exposure calibration
      if (nightFactor > 0.55) {
        renderer.toneMappingExposure = 1.0 + (nightFactor - 0.55) * 0.14;
        hemiLight.color.set('#28405F');
        hemiLight.groundColor.set('#141F2E');
        hemiLight.intensity = 0.22 + (1 - nightFactor) * 0.45;
        rimLight.color.set('#4A7CA3');
        rimLight.intensity = 0.38;
        scene.environmentIntensity = 0.22 + (1 - nightFactor) * 0.3;
      } else if (grade === 'golden') {
        renderer.toneMappingExposure = 1.12;
        sunLight.color.lerp(new THREE.Color('#FFCF91'), 0.45);
        hemiLight.color.set('#F5E6D3');
        hemiLight.groundColor.set('#A89E92');
        hemiLight.intensity = 0.82 * (1 - nightFactor * 0.45);
        rimLight.color.set('#84A9B8');
        rimLight.intensity = 0.6;
        scene.environmentIntensity = 0.72 * (1 - nightFactor * 0.42);
      } else if (grade === 'editorial' || isStudioDiorama) {
        renderer.toneMappingExposure = isStudioDiorama ? 1.04 : 1.02;
        sunLight.color.lerp(new THREE.Color('#F5F9FC'), isStudioDiorama ? 0.35 : 0.55);
        hemiLight.color.set('#EEF3F7');
        hemiLight.groundColor.set('#BCC6CC');
        hemiLight.intensity = 0.94 * (1 - nightFactor * 0.55);
        rimLight.color.set('#96BDC9');
        rimLight.intensity = 0.64;
        scene.environmentIntensity = 0.8 * (1 - nightFactor * 0.48);
      } else {
        renderer.toneMappingExposure = 1.05;
        hemiLight.color.set('#E4F1F8');
        hemiLight.groundColor.set('#9BB0B8');
        hemiLight.intensity = 0.85 * (1 - nightFactor * 0.5);
        rimLight.color.set('#6AAEC0');
        rimLight.intensity = 0.62;
        scene.environmentIntensity = 0.74 * (1 - nightFactor * 0.45);
      }

      // Sync atmospheric Sky Dome, distant subtle fog, landscape lamps, buildings & agents
      const sunDir = sunLight.position.clone().normalize();
      skyDome.updateSun(hour, grade, sunDir, isStudioDiorama);
      const lampHour = grade === 'golden' && nightFactor < 0.3 ? Math.max(hour, 17.6) : hour;
      landscape.updateSun(lampHour);
      details.updateSun?.(hour, grade);
      nightUpdaters.forEach((fn) => fn(hour, nightFactor));

      const glowFactor = grade === 'golden' ? Math.max(nightFactor, 0.3) : nightFactor;
      mats.windowGlow.emissiveIntensity = 0.14 + glowFactor * 2.4;

      // Subtle background & distant fog (never obscures engineering geometry!)
      const bgDay = isStudioDiorama
        ? new THREE.Color('#E8ECEF')
        : new THREE.Color('#EBF1F3');
      const bgGolden = new THREE.Color('#F0DCC6');
      const bgNight = new THREE.Color('#1B2C44');
      const targetBg = grade === 'golden' ? bgGolden.clone() : bgDay.clone();
      targetBg.lerp(bgNight, nightFactor);
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(targetBg);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(targetBg);
        scene.fog.near = 68;
        scene.fog.far = 158;
      }
    };

    const flyTo = (
      pos: [number, number, number],
      target: [number, number, number],
      presetId?: string,
    ) => {
      controls.autoRotate = false;
      if (presetId) setActivePreset(presetId);
      if (reduced) {
        camera.position.set(...pos);
        controls.target.set(...target);
        controls.update();
        return;
      }
      gsap.to(camera.position, {
        x: pos[0],
        y: pos[1],
        z: pos[2],
        duration: 1.15,
        ease: 'power3.inOut',
      });
      gsap.to(controls.target, {
        x: target[0],
        y: target[1],
        z: target[2],
        duration: 1.15,
        ease: 'power3.inOut',
      });
    };

    const applyLayerVis = (vis: LayerVisibility) => {
      explodable.forEach((part) => {
        if (part.layer === 0) part.mesh.visible = vis.landscape;
        else if (part.layer === 1) part.mesh.visible = vis.architecture;
        else if (part.layer === 2) part.mesh.visible = vis.equipment;
        else part.mesh.visible = vis.networks;
      });
    };

    sceneApiRef.current = { flyTo, applyMode, applyExplode, applySun, applyLayerVis };
    applyMode(modeRef.current);
    applyExplode(explodeRef.current);
    applySun(sunRef.current, gradeRef.current);
    applyLayerVis(layerVisRef.current);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 240);
      const a = w / h;
      camera.aspect = a;
      camera.fov = a < 1 ? 48 : 35;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Persistent IntersectionObserver: pause GPU/CPU completely when scrolled off-screen
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px' },
    );
    io.observe(container);

    // Render loop + moving vehicles/details + 3D->2D Hotspot pin projection
    let rafId = 0;
    const tempVec = new THREE.Vector3();
    let frameCount = 0;
    let lastFrameTs = performance.now();
    let elapsed = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const now = performance.now();
      if (document.hidden || !isVisible) {
        lastFrameTs = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTs) / 1000));
      lastFrameTs = now;
      if (!reduced) {
        elapsed += dt;
        animators.forEach((fn) => fn(elapsed));
        dynamicUpdaters.forEach((fn) => fn(elapsed, dt, camera));
        skyDome.updateTime(elapsed);
        // Continuous shimmering water surface bump drift
        tex.waterBump.offset.x = (elapsed * 0.035) % 1;
        tex.waterBump.offset.y = (elapsed * 0.022) % 1;
      }
      controls.update();
      renderer.render(scene, camera);

      // Update projected HTML pins only when visible, HUD enabled, and pin coordinates actually moved
      frameCount++;
      if (
        frameCount % 2 === 0 &&
        showPinsRef.current &&
        !hideHudRef.current &&
        cfg.hotspots.length > 0 &&
        container
      ) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const f = explodeRef.current / 100;
        const nextPins: ProjectedPin[] = cfg.hotspots.map((hs) => {
          tempVec.set(
            hs.worldPos[0],
            hs.worldPos[1] + f * 3.8,
            hs.worldPos[2],
          );
          tempVec.project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const visible = tempVec.z < 1 && x > 20 && x < w - 20 && y > 44 && y < h - 48;
          return { id: hs.id, label: hs.label, x, y, visible };
        });

        const prevPins = lastPinsRef.current;
        const changed =
          prevPins.length !== nextPins.length ||
          nextPins.some((np, idx) => {
            const pp = prevPins[idx];
            return (
              !pp ||
              pp.visible !== np.visible ||
              Math.abs(Math.round(pp.x) - Math.round(np.x)) >= 1 ||
              Math.abs(Math.round(pp.y) - Math.round(np.y)) >= 1
            );
          });
        if (changed) {
          lastPinsRef.current = nextPins;
          setPins(nextPins);
        }
      }
    };
    animate();

    return () => {
      isCancelled = true;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      details.dispose();
      landscape.dispose();
      extraDisposers.forEach((fn) => fn());
      skyDome.dispose();
      tex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      sceneApiRef.current = null;
    };
  }, [modelKey, activeCustomMeta?.scale, activeCustomMeta?.rotationYDeg, activeCustomMeta?.showGround]);

  const handleSelectModel = (key: string) => {
    setPins([]);
    setModelKey(key);
    setActiveHotspot(null);
    setActivePreset('iso');
    setExplode(0);
    onModelChange?.(key);
  };

  const formattedTime = `${String(Math.floor(sunHour)).padStart(2, '0')}:${
    sunHour % 1 >= 0.5 ? '30' : '00'
  }`;

  if (webglFailed) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#F0F4F5] ${className}`}>
        <img
          src="/images/projects/proj-06/01.jpg"
          alt="EP.KZ 3D"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#EBF1F3] select-none ${className}`}
    >
      {/* WebGL Canvas */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab transition-[filter] duration-300 active:cursor-grabbing"
        style={{
          filter: GRADE_OPTIONS.find((g) => g.id === colorGrade)?.filter,
        }}
        aria-label={`Интерактивная 3D-модель: ${config.fullName}`}
      />

      {/* Custom 3D Model Loading / Error Overlay */}
      {loadingCustom && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#EEF3F4]/70 backdrop-blur-xs">
          <div className="border border-[#DCE3E6] bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] font-medium text-[#006570]">
            Загрузка 3D-модели…
          </div>
        </div>
      )}
      {customError && (
        <div className="absolute inset-x-4 top-16 z-30 border border-[#C64A2B]/40 bg-[#FFFFFF]/96 px-4 py-2.5 text-[12px] text-[#9A341A] shadow-sm">
          {customError}
        </div>
      )}

      {/* Projected Interactive 3D Hotspot Pins */}
      {showPins && !hideBuiltInHud && (
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {pins.map((pin) => {
          if (!pin.visible) return null;
          const isSelected = activeHotspot === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => {
                const hs = config.hotspots.find((h) => h.id === pin.id);
                if (!hs) return;
                setActiveHotspot(hs.id);
                sceneApiRef.current?.flyTo(hs.camPos, hs.camTarget);
              }}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
              style={{ left: pin.x, top: pin.y }}
              aria-label={`Приблизить узел: ${pin.label}`}
            >
              <span
                className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[9px] font-medium whitespace-nowrap shadow-sm backdrop-blur-xs transition-colors sm:text-[10px] ${
                  isSelected
                    ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                    : 'border-[#DCE3E6] bg-[#FFFFFF]/92 text-[#333333] hover:border-[#006570] hover:text-[#006570]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'bg-[#FFFFFF]' : 'bg-[#006570]'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden md:inline">{pin.label}</span>
              </span>
            </button>
          );
        })}
      </div>
      )}

      {/* Selected Hotspot Info Card + Built-in Top/Bottom HUD (hidden when Hero renders smoked-glass collage) */}
      {!hideBuiltInHud && (
      <>
      {currentHotspot && (
        <div className="absolute bottom-14 left-3 z-20 w-[min(90%,290px)] border border-[#DCE3E6] bg-[#FFFFFF]/96 p-3.5 shadow-lg backdrop-blur-md sm:bottom-16 sm:left-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold text-[#006570]">
                {currentHotspot.code}
              </span>
              <h4 className="text-[13px] font-semibold text-[#333333]">
                {currentHotspot.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveHotspot(null);
                sceneApiRef.current?.flyTo(config.initialCam, config.initialTarget, 'iso');
              }}
              aria-label="Закрыть карточку узла"
              className="p-0.5 text-[#5C6669] hover:text-[#333333]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1.5 text-[12px] leading-[1.45] text-[#5C6669]">
            {currentHotspot.desc}
          </p>
        </div>
      )}

      {/* Top Control Row: Object Switcher (left) + Camera Presets (right) — never overlaps */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex items-start justify-between gap-2 sm:top-4 sm:right-4 sm:left-4">
        <div
          className="pointer-events-auto inline-flex flex-wrap border border-[#DCE3E6] bg-[#FFFFFF]/92 backdrop-blur-sm"
          role="tablist"
          aria-label="Выбор 3D-объекта"
        >
          {(Object.keys(MODEL_CONFIGS) as ModelKey[]).map((key) => {
            const active = modelKey === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectModel(key)}
                className={`px-2 py-1 font-mono text-[9.5px] font-medium whitespace-nowrap transition-colors sm:text-[10px] ${
                  active
                    ? 'bg-[#006570] text-[#FFFFFF]'
                    : 'text-[#5C6669] hover:text-[#333333]'
                }`}
              >
                {MODEL_CONFIGS[key].shortLabel}
              </button>
            );
          })}
          {cms.customModels.map((cm) => {
            const active = modelKey === cm.id;
            return (
              <button
                key={cm.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectModel(cm.id)}
                className={`px-2 py-1 font-mono text-[9.5px] font-medium whitespace-nowrap transition-colors sm:text-[10px] ${
                  active
                    ? 'bg-[#006570] text-[#FFFFFF]'
                    : 'text-[#006570] hover:bg-[#F0F4F5]'
                }`}
              >
                {cm.shortLabel}
              </button>
            );
          })}
        </div>

        <div
          className="pointer-events-auto hidden shrink-0 items-center gap-1 md:flex"
          role="group"
          aria-label="Ракурсы 3D-камеры"
        >
          {config.presets.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setActiveHotspot(null);
                  sceneApiRef.current?.flyTo(preset.pos, preset.target, preset.id);
                }}
                className={`border px-2 py-1 font-mono text-[9.5px] font-medium whitespace-nowrap backdrop-blur-sm transition-colors sm:text-[10px] ${
                  active
                    ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                    : 'border-[#DCE3E6] bg-[#FFFFFF]/90 text-[#333333] hover:border-[#006570] hover:text-[#006570]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setActiveHotspot(null);
              setExplode(0);
              sceneApiRef.current?.flyTo(config.initialCam, config.initialTarget, 'iso');
            }}
            aria-label="Сбросить ракурс"
            title="Сбросить камеру и взрыв-схему"
            className="inline-flex h-[25px] w-[25px] items-center justify-center border border-[#DCE3E6] bg-[#FFFFFF]/90 text-[#333333] backdrop-blur-sm transition-colors hover:border-[#006570] hover:text-[#006570]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom Engineering Control Dock: Exploded View + Live Sun Study + Render Modes */}
      <div className="absolute right-3 bottom-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2 sm:right-4 sm:bottom-4 sm:left-4">
        {/* Explode + Sun sliders */}
        <div className="flex flex-wrap items-center gap-3 border border-[#DCE3E6] bg-[#FFFFFF]/92 px-3 py-1.5 backdrop-blur-sm">
          <label className="flex items-center gap-2 font-mono text-[10px] text-[#333333]">
            <Layers className="h-3.5 w-3.5 text-[#006570]" aria-hidden="true" />
            <span className="hidden sm:inline">Взрыв</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="h-1 w-16 cursor-pointer accent-[#006570] sm:w-20"
              aria-label="Взрыв-схема конструкции"
            />
            <span className="w-7 text-right text-[#006570] tabular-nums">{explode}%</span>
          </label>

          <span className="hidden h-3.5 w-px bg-[#DCE3E6] sm:block" aria-hidden="true" />

          <label className="flex items-center gap-2 font-mono text-[10px] text-[#333333]">
            <button
              type="button"
              onClick={() => setSunHour((h) => (h >= 19 || h < 7 ? 11.5 : 22))}
              aria-label={sunHour >= 19 || sunHour < 7 ? 'Включить день' : 'Включить ночь'}
              title={sunHour >= 19 || sunHour < 7 ? 'Переключить на день (11:30)' : 'Переключить на ночь (22:00)'}
              className="inline-flex h-5 w-5 items-center justify-center rounded-sm text-[#006570] transition-colors hover:bg-[#006570]/10"
            >
              {sunHour >= 19 || sunHour < 7 ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={6}
              max={23.5}
              step={0.5}
              value={sunHour}
              onChange={(e) => setSunHour(Number(e.target.value))}
              className="h-1 w-16 cursor-pointer accent-[#006570] sm:w-20"
              aria-label="Время суток: день и ночь"
            />
            <span className="w-9 text-right text-[#006570] tabular-nums">{formattedTime}</span>
          </label>
        </div>

        {/* Color Grade Preset Pill + Render Mode Tabs */}
        <div className="flex flex-col items-end gap-1.5">
          <div
            className="hidden items-center border border-[#DCE3E6] bg-[#FFFFFF]/92 backdrop-blur-sm sm:inline-flex"
            role="group"
            aria-label="Цветокоррекция сцены"
          >
            {GRADE_OPTIONS.map((g) => {
              const active = colorGrade === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setColorGrade(g.id)}
                  aria-pressed={active}
                  className={`px-2 py-1 font-mono text-[9.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#333333] text-[#FFFFFF]'
                      : 'text-[#5C6669] hover:text-[#333333]'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>

          {/* 01 Каркас / 02 Объём / 03 Презентация */}
          <div
            className="inline-flex border border-[#DCE3E6] bg-[#FFFFFF]/92 backdrop-blur-sm"
            role="group"
            aria-label="Режим отображения 3D-модели"
          >
            {MODE_LABELS.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  aria-pressed={active}
                  className={`px-2 py-1.5 font-mono text-[10px] font-medium transition-colors sm:px-2.5 sm:text-[10.5px] ${
                    active
                      ? 'bg-[#006570] text-[#FFFFFF]'
                      : 'text-[#5C6669] hover:text-[#333333]'
                  }`}
                >
                  <span className="mr-1 opacity-75">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
