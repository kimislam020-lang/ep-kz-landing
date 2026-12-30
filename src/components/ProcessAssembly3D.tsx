import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createProcessTextures } from '../three/architecturalTextures';
import { populateProcessLandscape } from '../three/architecturalLandscape';
import { populateProcessDetails } from '../three/architecturalDetails';

import { PROCESS_I18N } from '../data/i18n';
import { SiteLang } from '../data/siteContent';

interface ProcessAssembly3DProps {
  /** Progress ref 0..1 driven by ScrollTrigger or clicked stage (zero re-renders) */
  progressRef?: React.MutableRefObject<number>;
  /** Optional fallback numeric progress */
  progress?: number;
  lang?: SiteLang;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const rangeProgress = (p: number, start: number, end: number) =>
  clamp01((p - start) / Math.max(0.0001, end - start));

/**
 * Lightweight Scroll-Driven 3D Construction Assembly Viewer:
 * Assembles an industrial EP.KZ building step-by-step across 5 stages:
 *   01 (0–20%): Site grid & perimeter axes
 *   02 (20–40%): Foundations & concrete slab
 *   03 (40–60%): Steel columns & roof trusses (КМ)
 *   04 (60–80%): Industrial tanks, pipe bridge & rail tracks
 *   05 (80–100%): Facades, petrol-teal glazing & corrugated roof
 * Lazy-mounts WebGL only when scrolled near the viewport.
 */
export const ProcessAssembly3D: React.FC<ProcessAssembly3DProps> = ({
  progressRef: externalProgressRef,
  progress = 0.18,
  lang = 'RU',
}) => {
  const pCopy = PROCESS_I18N[lang];
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageTextRef = useRef<HTMLSpanElement | null>(null);
  const pctTextRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const isVisibleRef = useRef(false);
  const fallbackRef = useRef(progress);
  fallbackRef.current = progress;
  const activeProgressRef = externalProgressRef ?? fallbackRef;
  const badgeRef = useRef(pCopy.assemblyBadge);
  badgeRef.current = pCopy.assemblyBadge;

  // Persistent IntersectionObserver: mounts once near viewport, pauses GPU whenever scrolled away
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) setInView(true);
      },
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !mountRef.current) return;
    const container = mountRef.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 260);
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EEF3F4');
    scene.fog = new THREE.Fog('#EEF3F4', 34, 72);

    // Photorealistic IBL reflections + lightweight cached procedural textures
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.68;
    const tex = createProcessTextures();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.2, 120);
    camera.position.set(18, 12.5, 19);
    camera.lookAt(0, 1.8, 0);

    const hemi = new THREE.HemisphereLight('#E4F1F8', '#9BB0B8', 0.88);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#FFF4E2', 1.75);
    sun.position.set(16, 22, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.025;
    scene.add(sun);

    const assembly = new THREE.Group();
    scene.add(assembly);

    const mats = {
      grid: new THREE.LineBasicMaterial({ color: '#006570', transparent: true, opacity: 0.45 }),
      concrete: new THREE.MeshStandardMaterial({
        map: tex.concreteMap,
        bumpMap: tex.concreteBump,
        bumpScale: 0.025,
        roughness: 0.82,
      }),
      steel: new THREE.MeshStandardMaterial({ color: '#222A2F', roughness: 0.32, metalness: 0.78 }),
      tank: new THREE.MeshStandardMaterial({
        map: tex.metalMap,
        bumpMap: tex.metalBump,
        bumpScale: 0.04,
        roughnessMap: tex.metalRough,
        roughness: 0.34,
        metalness: 0.76,
      }),
      facade: new THREE.MeshStandardMaterial({
        map: tex.corrugatedMap,
        bumpMap: tex.corrugatedBump,
        bumpScale: 0.08,
        roughness: 0.38,
        metalness: 0.55,
      }),
      teal: new THREE.MeshStandardMaterial({ color: '#006570', roughness: 0.28, metalness: 0.36 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#0B5C69',
        roughness: 0.06,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.78,
      }),
      orange: new THREE.MeshPhysicalMaterial({
        color: '#C8502A',
        roughness: 0.24,
        metalness: 0.28,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      asphalt: new THREE.MeshStandardMaterial({
        map: tex.asphaltMap,
        bumpMap: tex.asphaltBump,
        bumpScale: 0.03,
        roughnessMap: tex.asphaltRough,
        roughness: 0.86,
        metalness: 0.05,
      }),
      grass: new THREE.MeshStandardMaterial({
        map: tex.grassMap,
        roughness: 0.95,
        metalness: 0,
      }),
      wood: new THREE.MeshStandardMaterial({
        map: tex.woodMap,
        bumpMap: tex.woodBump,
        bumpScale: 0.03,
        roughness: 0.64,
        metalness: 0.04,
      }),
    };

    const grid = new THREE.GridHelper(32, 16, '#006570', '#C4D4D8');
    assembly.add(grid);

    // Stage groups
    const stage1 = new THREE.Group(); // Site axes border
    const stageLandscape = new THREE.Group(); // Grounded site landscape & access road
    const stage2 = new THREE.Group(); // Foundations & plinth
    const stage3 = new THREE.Group(); // Steel columns & trusses (КМ)
    const stage4 = new THREE.Group(); // Tanks, pipe rack & rail track
    const stage5 = new THREE.Group(); // Cladding, glazing, teal roofs

    assembly.add(stage1, stageLandscape, stage2, stage3, stage4, stage5);

    const landscapeAnimators: ((elapsed: number) => void)[] = [];
    const landscape = populateProcessLandscape({
      parent: stageLandscape,
      animators: landscapeAnimators,
      materials: {
        concrete: mats.concrete,
        asphalt: mats.asphalt,
        grass: mats.grass,
        steelDark: mats.steel,
        woodAccent: mats.wood,
        tealBrand: mats.teal,
      },
    });

    const addBox = (
      parent: THREE.Group,
      size: [number, number, number],
      mat: THREE.Material,
      pos: [number, number, number],
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
      m.position.set(...pos);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // Stage 1: Foundation border lines
    const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(16, 0.05, 11));
    const borderLine = new THREE.LineSegments(borderGeo, mats.grid);
    borderLine.position.y = 0.05;
    stage1.add(borderLine);

    // Stage 2: Concrete slab & column pads
    addBox(stage2, [16, 0.45, 11], mats.concrete, [0, 0.225, 0]);
    for (let x = -6; x <= 6; x += 4) {
      addBox(stage2, [0.9, 0.3, 0.9], mats.concrete, [x, 0.55, -3.5]);
      addBox(stage2, [0.9, 0.3, 0.9], mats.concrete, [x, 0.55, 3.5]);
    }

    // Stage 3: Steel H-columns & roof trusses (КМ)
    for (let x = -6; x <= 6; x += 4) {
      addBox(stage3, [0.28, 4.4, 0.28], mats.steel, [x, 2.7, -3.5]);
      addBox(stage3, [0.28, 4.4, 0.28], mats.steel, [x, 2.7, 3.5]);
      addBox(stage3, [0.24, 0.38, 7.3], mats.steel, [x, 4.85, 0]);
    }
    addBox(stage3, [12.4, 0.22, 0.22], mats.steel, [0, 4.85, -3.5]);
    addBox(stage3, [12.4, 0.22, 0.22], mats.steel, [0, 4.85, 3.5]);

    // Stage 4: Tanks, pipe bridge & rail car
    [-3.8, -1.2, 1.4].forEach((tx) => {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 4.6, 20),
        mats.tank,
      );
      tank.rotation.x = Math.PI / 2;
      tank.position.set(tx, 1.55, -0.5);
      tank.castShadow = true;
      stage4.add(tank);
    });
    const bridge = addBox(stage4, [5.8, 0.28, 0.9], mats.steel, [3.6, 3.1, -0.5]);
    bridge.castShadow = true;
    const wagon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 3.4, 18),
      mats.orange,
    );
    wagon.rotation.x = Math.PI / 2;
    wagon.position.set(5.4, 1.5, 2.2);
    wagon.castShadow = true;
    stage4.add(wagon);

    // Stage 5: Cladding walls, panoramic glazing & teal roof cornice
    addBox(stage5, [12.6, 4.2, 0.22], mats.facade, [0, 2.6, -3.72]);
    addBox(stage5, [7.6, 3.2, 0.16], mats.glass, [-2.5, 2.2, 3.68]);
    addBox(stage5, [13.2, 0.28, 8.0], mats.facade, [0, 5.15, 0]);
    addBox(stage5, [13.28, 0.16, 8.08], mats.teal, [0, 5.36, 0]);

    // Rotating rooftop industrial vent unit (Stage 05)
    const ventGroup = new THREE.Group();
    ventGroup.position.set(3.8, 5.6, -1.6);
    stage5.add(ventGroup);
    const ventBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.35, 16), mats.steel);
    ventGroup.add(ventBase);
    const ventBlade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.22), mats.orange);
    ventBlade.position.y = 0.28;
    ventGroup.add(ventBlade);

    // Architectural & engineering detailing per construction stage
    const details = populateProcessDetails({
      stage2,
      stage3,
      stage4,
      stage5,
      animators: landscapeAnimators,
      materials: {
        concrete: mats.concrete,
        steelDark: mats.steel,
        tankBody: mats.tank,
        roofMetal: mats.facade,
        woodAccent: mats.wood,
        tealBrand: mats.teal,
        glass: mats.glass,
        orange: mats.orange,
      },
    });

    // Animated orange tanker truck driving along front asphalt road (clear of 16x11 slab)
    const movingTruck = new THREE.Group();
    movingTruck.position.set(-5, 0.08, 7.2);
    movingTruck.rotation.y = Math.PI / 2;
    assembly.add(movingTruck);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.9), mats.orange);
    cab.position.set(0, 0.65, 1.3);
    cab.castShadow = true;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.4, 16), mats.orange);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.72, -0.45);
    body.castShadow = true;
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.2, 3.2), mats.steel);
    chassis.position.set(0, 0.28, -0.15);
    movingTruck.add(cab, body, chassis);

    const applyStage = (grp: THREE.Group, t: number, startY = -3.2) => {
      const eased = 1 - Math.pow(1 - t, 3);
      grp.visible = t > 0.01;
      grp.position.y = startY * (1 - eased);
      grp.scale.set(0.92 + eased * 0.08, Math.max(0.05, eased), 0.92 + eased * 0.08);
    };

    const ro = new ResizeObserver(() => {
      const cw = Math.max(container.clientWidth, 260);
      const ch = Math.max(container.clientHeight, 240);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    ro.observe(container);

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let lastPct = -1;
    let lastStage = -1;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const now = performance.now();
      if (document.hidden || !isVisibleRef.current) {
        lastNow = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      const p = activeProgressRef.current;

      applyStage(stage1, rangeProgress(p, 0.0, 0.2), -0.4);
      applyStage(stageLandscape, rangeProgress(p, 0.18, 0.45), -0.9);
      applyStage(stage2, rangeProgress(p, 0.16, 0.42), -1.8);
      applyStage(stage3, rangeProgress(p, 0.36, 0.64), 3.6);
      applyStage(stage4, rangeProgress(p, 0.56, 0.82), 2.8);
      applyStage(stage5, rangeProgress(p, 0.76, 1.0), 4.2);

      // Gentle camera orbit synced to assembly progress + live vehicle & mechanical animation
      landscapeAnimators.forEach((fn) => fn(elapsed));
      movingTruck.visible = p >= 0.28;
      if (movingTruck.visible) {
        movingTruck.position.x = ((elapsed * 3.1 + 7.5) % 15) - 7.5;
      }
      if (p >= 0.65) {
        wagon.position.z = 2.2 + Math.sin(elapsed * 0.6) * 1.4;
      }
      if (p >= 0.85) {
        ventBlade.rotation.y = elapsed * 2.8;
      }

      const angle = p * 0.95 + Math.sin(elapsed * 0.35) * 0.12 + 0.65;
      const radius = 23.5 - p * 2.5;
      camera.position.set(
        Math.sin(angle) * radius,
        12.5 - p * 1.4,
        Math.cos(angle) * radius,
      );
      camera.lookAt(0, 1.9, 0);
      renderer.render(scene, camera);

      // Direct DOM HUD updates (zero React re-renders during scroll)
      const pctVal = Math.round(clamp01(p) * 100);
      if (pctVal !== lastPct) {
        lastPct = pctVal;
        if (pctTextRef.current) pctTextRef.current.textContent = `${pctVal}%`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${pctVal / 100})`;
      }
      const stVal = Math.min(5, Math.max(1, Math.ceil(Math.max(0.01, p) * 5)));
      if (stVal !== lastStage) {
        lastStage = stVal;
        if (stageTextRef.current) {
          stageTextRef.current.textContent = `${badgeRef.current} · 0${stVal} / 05`;
        }
      }
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      landscape.dispose();
      details.dispose();
      tex.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [inView]);

  const initialPct = Math.round(clamp01(activeProgressRef.current) * 100);
  const initialStageNum = Math.min(
    5,
    Math.max(1, Math.ceil(Math.max(0.01, activeProgressRef.current) * 5)),
  );

  return (
    <div
      ref={wrapRef}
      className="relative overflow-hidden border border-[#DCE3E6] bg-[#EEF3F4]"
    >
      <div ref={mountRef} className="aspect-[4/3] w-full contrast-[1.04] saturate-[1.04] sm:aspect-[16/11]" />

      {/* Crisp minimal assembly progress HUD */}
      <div className="flex items-center justify-between gap-2 border-t border-[#DCE3E6] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-[11px] text-[#333333] tabular-nums sm:px-4 sm:py-3">
        <span className="min-w-0 truncate">
          <span ref={stageTextRef} className="font-semibold text-[#006570]">
            {pCopy.assemblyBadge} · 0{initialStageNum} / 05
          </span>
          <span className="mx-2 hidden text-[#DCE3E6] sm:inline">|</span>
          <span className="hidden text-[#5C6669] sm:inline">{pCopy.assemblySub}</span>
        </span>
        <span ref={pctTextRef} className="shrink-0 font-semibold text-[#006570]">{initialPct}%</span>
      </div>
      <div className="h-[2px] w-full overflow-hidden bg-[#DCE3E6]">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-[#006570]"
          style={{ transform: `scaleX(${initialPct / 100})` }}
        />
      </div>
    </div>
  );
};
