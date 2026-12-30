import * as THREE from 'three';

export interface ArchTexturePack {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRough: THREE.CanvasTexture;
  corrugatedMap: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  corrugatedSilverMap: THREE.CanvasTexture;
  corrugatedSilverBump: THREE.CanvasTexture;
  corrugatedSilverNormal: THREE.CanvasTexture;
  darkHorizontalSlatMap: THREE.CanvasTexture;
  darkHorizontalSlatBump: THREE.CanvasTexture;
  darkHorizontalSlatNormal: THREE.CanvasTexture;
  weatheredOakMap: THREE.CanvasTexture;
  weatheredOakBump: THREE.CanvasTexture;
  weatheredOakNormal: THREE.CanvasTexture;
  ashlarLightMap: THREE.CanvasTexture;
  ashlarLightBump: THREE.CanvasTexture;
  ashlarLightNormal: THREE.CanvasTexture;
  mashrabiyaMap: THREE.CanvasTexture;
  mashrabiyaAlpha: THREE.CanvasTexture;
  couPortalFriezeMap: THREE.CanvasTexture;
  fescoContainerMap: THREE.CanvasTexture;
  beachSandMap: THREE.CanvasTexture;
  beachSandBump: THREE.CanvasTexture;
  beachSandNormal: THREE.CanvasTexture;
  thatchRoofMap: THREE.CanvasTexture;
  thatchRoofBump: THREE.CanvasTexture;
  thatchRoofNormal: THREE.CanvasTexture;
  lagoonWaterMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  palmFrondAlpha: THREE.CanvasTexture;
  foliageLeafMap: THREE.CanvasTexture;
  foliageLeafBump: THREE.CanvasTexture;
  steppeGrassMap: THREE.CanvasTexture;
  steppeGrassNormal: THREE.CanvasTexture;
  resortGrassMap: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  gravelMap: THREE.CanvasTexture;
  gravelBump: THREE.CanvasTexture;
  gravelNormal: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  metalMap: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  metalRough: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random generator for clean repeatable architectural grain
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Module-level canvas caches: expensive procedural textures & Sobel normal maps
// are synthesized at most once per browser session. Fresh THREE.CanvasTexture
// wrappers are created per mount so renderer dispose() stays leak-free.
interface CachedTextureEntry {
  canvas: HTMLCanvasElement;
  repeatX: number;
  repeatY: number;
  isColor: boolean;
}

let cachedFullPack: Record<string, CachedTextureEntry> | null = null;
let cachedProcessPack: Record<string, CachedTextureEntry> | null = null;

export interface ProcessTexturePack {
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  metalMap: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  metalRough: THREE.CanvasTexture;
  corrugatedMap: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  asphaltRough: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Ultra-fast cached procedural texture pack for ProcessAssembly3D:
 * Uses only the 6 required materials at 256x256 with zero Sobel normal-map passes.
 */
export function createProcessTextures(): ProcessTexturePack {
  if (!cachedProcessPack) {
    const rand = seededRandom(7331);
    const sz = 256;

    // Concrete slab + panel seams
    const [concC, concCtx] = makeCanvas(sz);
    const [concBC, concBCtx] = makeCanvas(sz);
    concCtx.fillStyle = '#E3E6E4';
    concCtx.fillRect(0, 0, sz, sz);
    concBCtx.fillStyle = '#888888';
    concBCtx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 2000; i++) {
      const x = rand() * sz;
      const y = rand() * sz;
      const d = Math.floor(208 + rand() * 28);
      concCtx.fillStyle = `rgba(${d + 2},${d + 2},${d - 1},0.35)`;
      concCtx.fillRect(x, y, 2, 2);
      const b = Math.floor(110 + rand() * 40);
      concBCtx.fillStyle = `rgb(${b},${b},${b})`;
      concBCtx.fillRect(x, y, 2, 2);
    }
    concCtx.strokeStyle = 'rgba(92,106,110,0.28)';
    concCtx.lineWidth = 1.5;
    concBCtx.strokeStyle = '#3A3A3A';
    concBCtx.lineWidth = 1.5;
    for (let p = 0; p < sz; p += 64) {
      concCtx.beginPath();
      concCtx.moveTo(p, 0);
      concCtx.lineTo(p, sz);
      concCtx.moveTo(0, p);
      concCtx.lineTo(sz, p);
      concCtx.stroke();
      concBCtx.beginPath();
      concBCtx.moveTo(p, 0);
      concBCtx.lineTo(p, sz);
      concBCtx.moveTo(0, p);
      concBCtx.lineTo(sz, p);
      concBCtx.stroke();
    }

    // Asphalt road aggregate
    const [asphC, asphCtx] = makeCanvas(sz);
    const [asphBC, asphBCtx] = makeCanvas(sz);
    const [asphRC, asphRCtx] = makeCanvas(sz);
    asphCtx.fillStyle = '#32383D';
    asphCtx.fillRect(0, 0, sz, sz);
    asphBCtx.fillStyle = '#808080';
    asphBCtx.fillRect(0, 0, sz, sz);
    asphRCtx.fillStyle = '#DCDCDC';
    asphRCtx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 4000; i++) {
      const x = rand() * sz;
      const y = rand() * sz;
      const v = 38 + Math.floor(rand() * 40);
      asphCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      asphCtx.fillRect(x, y, 1.5, 1.5);
      const b = 90 + Math.floor(rand() * 80);
      asphBCtx.fillStyle = `rgb(${b},${b},${b})`;
      asphBCtx.fillRect(x, y, 1.5, 1.5);
    }

    // Corrugated cladding metal
    const [roofC, roofCtx] = makeCanvas(sz);
    const [roofBC, roofBCtx] = makeCanvas(sz);
    for (let x = 0; x < sz; x++) {
      const wave = 0.5 + 0.5 * Math.sin((x / 8) * Math.PI * 2);
      const cVal = Math.floor(196 + wave * 38);
      roofCtx.fillStyle = `rgb(${cVal},${cVal + 4},${cVal + 6})`;
      roofCtx.fillRect(x, 0, 1, sz);
      const bVal = Math.floor(40 + wave * 200);
      roofBCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      roofBCtx.fillRect(x, 0, 1, sz);
    }
    roofCtx.fillStyle = 'rgba(70,84,90,0.18)';
    roofCtx.fillRect(0, sz / 2 - 1, sz, 2);

    // Brushed tank metal
    const [metC, metCtx] = makeCanvas(sz);
    const [metBC, metBCtx] = makeCanvas(sz);
    const [metRC, metRCtx] = makeCanvas(sz);
    metCtx.fillStyle = '#D4DCE0';
    metCtx.fillRect(0, 0, sz, sz);
    metBCtx.fillStyle = '#808080';
    metBCtx.fillRect(0, 0, sz, sz);
    metRCtx.fillStyle = '#606060';
    metRCtx.fillRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y += 2) {
      const v = 200 + Math.floor(rand() * 28);
      metCtx.fillStyle = `rgba(${v},${v + 4},${v + 8},0.35)`;
      metCtx.fillRect(0, y, sz, 1);
      const rv = 70 + Math.floor(rand() * 55);
      metRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      metRCtx.fillRect(0, y, sz, 1);
    }
    metCtx.strokeStyle = 'rgba(84,98,104,0.35)';
    metCtx.lineWidth = 2;
    metCtx.strokeRect(0, sz / 2, sz, sz / 2);
    metBCtx.fillStyle = '#404040';
    metBCtx.fillRect(0, sz / 2 - 1, sz, 2);

    // Grass turf
    const [grC, grCtx] = makeCanvas(sz);
    grCtx.fillStyle = '#5B7D44';
    grCtx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 4000; i++) {
      const g = 104 + Math.floor(rand() * 50);
      grCtx.fillStyle = `rgba(${Math.floor(g * 0.72)},${g},${Math.floor(g * 0.5)},0.55)`;
      grCtx.fillRect(rand() * sz, rand() * sz, 2, 3);
    }

    // Warm timber accent
    const [wdC, wdCtx] = makeCanvas(sz);
    const [wdBC, wdBCtx] = makeCanvas(sz);
    wdCtx.fillStyle = '#9D7753';
    wdCtx.fillRect(0, 0, sz, sz);
    wdBCtx.fillStyle = '#808080';
    wdBCtx.fillRect(0, 0, sz, sz);
    for (let x = 0; x < sz; x += 2) {
      const v = Math.floor(rand() * 34 - 17);
      wdCtx.fillStyle = `rgb(${157 + v},${119 + Math.floor(v * 0.8)},${83 + Math.floor(v * 0.6)})`;
      wdCtx.fillRect(x, 0, 2, sz);
      const bv = 128 + v * 2;
      wdBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      wdBCtx.fillRect(x, 0, 2, sz);
    }

    cachedProcessPack = {
      concreteMap: { canvas: concC, repeatX: 2, repeatY: 2, isColor: true },
      concreteBump: { canvas: concBC, repeatX: 2, repeatY: 2, isColor: false },
      asphaltMap: { canvas: asphC, repeatX: 4, repeatY: 4, isColor: true },
      asphaltBump: { canvas: asphBC, repeatX: 4, repeatY: 4, isColor: false },
      asphaltRough: { canvas: asphRC, repeatX: 4, repeatY: 4, isColor: false },
      corrugatedMap: { canvas: roofC, repeatX: 3, repeatY: 2, isColor: true },
      corrugatedBump: { canvas: roofBC, repeatX: 3, repeatY: 2, isColor: false },
      metalMap: { canvas: metC, repeatX: 2, repeatY: 1, isColor: true },
      metalBump: { canvas: metBC, repeatX: 2, repeatY: 1, isColor: false },
      metalRough: { canvas: metRC, repeatX: 2, repeatY: 1, isColor: false },
      grassMap: { canvas: grC, repeatX: 6, repeatY: 6, isColor: true },
      woodMap: { canvas: wdC, repeatX: 2, repeatY: 2, isColor: true },
      woodBump: { canvas: wdBC, repeatX: 2, repeatY: 2, isColor: false },
    };
  }

  const all: THREE.CanvasTexture[] = [];
  const wrap = (key: string) => {
    const e = cachedProcessPack![key];
    const t = finalizeTex(e.canvas, e.repeatX, e.repeatY, e.isColor);
    all.push(t);
    return t;
  };

  return {
    concreteMap: wrap('concreteMap'),
    concreteBump: wrap('concreteBump'),
    metalMap: wrap('metalMap'),
    metalBump: wrap('metalBump'),
    metalRough: wrap('metalRough'),
    corrugatedMap: wrap('corrugatedMap'),
    corrugatedBump: wrap('corrugatedBump'),
    asphaltMap: wrap('asphaltMap'),
    asphaltBump: wrap('asphaltBump'),
    asphaltRough: wrap('asphaltRough'),
    grassMap: wrap('grassMap'),
    woodMap: wrap('woodMap'),
    woodBump: wrap('woodBump'),
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}

/**
 * Generates a real tangent-space RGB Normal Map from any grayscale height canvas
 * using a wrapping Sobel filter so PBR surfaces catch genuine directional light relief.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  strength = 2.5,
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const outC = document.createElement('canvas');
  outC.width = w;
  outC.height = h;
  const outCtx = outC.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const xx = (x + w) % w;
    const yy = (y + h) % h;
    return src[(yy * w + xx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return finalizeTex(outC, repeatX, repeatY, false);
}

/**
 * Generates zero-dependency procedural PBR color + bump textures for
 * asphalt, corrugated sheet metal, architectural concrete, crushed gravel,
 * landscape grass, brushed steel tanks, and animated pool water ripples.
 */
export function createArchitecturalTextures(): ArchTexturePack {
  if (cachedFullPack) {
    const all: THREE.CanvasTexture[] = [];
    const wrap = (key: string) => {
      const e = cachedFullPack![key];
      const t = finalizeTex(e.canvas, e.repeatX, e.repeatY, e.isColor);
      all.push(t);
      return t;
    };
    return {
      asphaltMap: wrap('asphaltMap'),
      asphaltBump: wrap('asphaltBump'),
      asphaltNormal: wrap('asphaltNormal'),
      asphaltRough: wrap('asphaltRough'),
      corrugatedMap: wrap('corrugatedMap'),
      corrugatedBump: wrap('corrugatedBump'),
      corrugatedSilverMap: wrap('corrugatedSilverMap'),
      corrugatedSilverBump: wrap('corrugatedSilverBump'),
      corrugatedSilverNormal: wrap('corrugatedSilverNormal'),
      darkHorizontalSlatMap: wrap('darkHorizontalSlatMap'),
      darkHorizontalSlatBump: wrap('darkHorizontalSlatBump'),
      darkHorizontalSlatNormal: wrap('darkHorizontalSlatNormal'),
      weatheredOakMap: wrap('weatheredOakMap'),
      weatheredOakBump: wrap('weatheredOakBump'),
      weatheredOakNormal: wrap('weatheredOakNormal'),
      ashlarLightMap: wrap('ashlarLightMap'),
      ashlarLightBump: wrap('ashlarLightBump'),
      ashlarLightNormal: wrap('ashlarLightNormal'),
      mashrabiyaMap: wrap('mashrabiyaMap'),
      mashrabiyaAlpha: wrap('mashrabiyaAlpha'),
      couPortalFriezeMap: wrap('couPortalFriezeMap'),
      fescoContainerMap: wrap('fescoContainerMap'),
      beachSandMap: wrap('beachSandMap'),
      beachSandBump: wrap('beachSandBump'),
      beachSandNormal: wrap('beachSandNormal'),
      thatchRoofMap: wrap('thatchRoofMap'),
      thatchRoofBump: wrap('thatchRoofBump'),
      thatchRoofNormal: wrap('thatchRoofNormal'),
      lagoonWaterMap: wrap('lagoonWaterMap'),
      palmFrondMap: wrap('palmFrondMap'),
      palmFrondAlpha: wrap('palmFrondAlpha'),
      foliageLeafMap: wrap('foliageLeafMap'),
      foliageLeafBump: wrap('foliageLeafBump'),
      steppeGrassMap: wrap('steppeGrassMap'),
      steppeGrassNormal: wrap('steppeGrassNormal'),
      resortGrassMap: wrap('resortGrassMap'),
      concreteMap: wrap('concreteMap'),
      concreteBump: wrap('concreteBump'),
      travertineMap: wrap('travertineMap'),
      travertineBump: wrap('travertineBump'),
      woodMap: wrap('woodMap'),
      woodBump: wrap('woodBump'),
      gravelMap: wrap('gravelMap'),
      gravelBump: wrap('gravelBump'),
      gravelNormal: wrap('gravelNormal'),
      grassMap: wrap('grassMap'),
      metalMap: wrap('metalMap'),
      metalBump: wrap('metalBump'),
      metalRough: wrap('metalRough'),
      waterBump: wrap('waterBump'),
      dispose: () => {
        all.forEach((t) => t.dispose());
      },
    };
  }

  const rand = seededRandom(4219);
  const all: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Asphalt (deep rich mineral tarmac aggregate + bump)
  const [asphC, asphCtx] = makeCanvas(512);
  const [asphBC, asphBCtx] = makeCanvas(512);
  asphCtx.fillStyle = '#32383D';
  asphCtx.fillRect(0, 0, 512, 512);
  asphBCtx.fillStyle = '#808080';
  asphBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 38 + Math.floor(rand() * 40);
    const sz = 1 + rand() * 1.8;
    asphCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    asphCtx.fillRect(x, y, sz, sz);
    const b = 90 + Math.floor(rand() * 80);
    asphBCtx.fillStyle = `rgb(${b},${b},${b})`;
    asphBCtx.fillRect(x, y, sz, sz);
  }
  const asphaltMap = reg(finalizeTex(asphC, 4, 4, true));
  const asphaltBump = reg(finalizeTex(asphBC, 4, 4, false));

  // 2. Corrugated Roof Metal (sharp architectural ribs)
  const [roofC, roofCtx] = makeCanvas(512);
  const [roofBC, roofBCtx] = makeCanvas(512);
  for (let x = 0; x < 512; x++) {
    const wave = 0.5 + 0.5 * Math.sin((x / 16) * Math.PI * 2);
    const cVal = Math.floor(196 + wave * 38);
    roofCtx.fillStyle = `rgb(${cVal},${cVal + 4},${cVal + 6})`;
    roofCtx.fillRect(x, 0, 1, 512);
    const bVal = Math.floor(40 + wave * 200);
    roofBCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    roofBCtx.fillRect(x, 0, 1, 512);
  }
  // Subtle horizontal sheet overlap seams
  roofCtx.fillStyle = 'rgba(70,84,90,0.18)';
  roofCtx.fillRect(0, 254, 512, 3);
  roofCtx.fillRect(0, 509, 512, 3);
  const corrugatedMap = reg(finalizeTex(roofC, 3, 2, true));
  const corrugatedBump = reg(finalizeTex(roofBC, 3, 2, false));

  // 3. Architectural Concrete / Travertine Panel Grid (neutral-warm calibrated)
  const [concC, concCtx] = makeCanvas(512);
  const [concBC, concBCtx] = makeCanvas(512);
  concCtx.fillStyle = '#E3E6E4';
  concCtx.fillRect(0, 0, 512, 512);
  concBCtx.fillStyle = '#888888';
  concBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const d = Math.floor(208 + rand() * 28);
    concCtx.fillStyle = `rgba(${d + 2},${d + 2},${d - 1},0.35)`;
    concCtx.fillRect(x, y, 2.5, 2.5);
    const b = Math.floor(110 + rand() * 40);
    concBCtx.fillStyle = `rgb(${b},${b},${b})`;
    concBCtx.fillRect(x, y, 2, 2);
  }
  // Clean formwork panel joints
  concCtx.strokeStyle = 'rgba(92,106,110,0.28)';
  concCtx.lineWidth = 2;
  concBCtx.strokeStyle = '#3A3A3A';
  concBCtx.lineWidth = 2;
  for (let p = 0; p < 512; p += 128) {
    concCtx.beginPath();
    concCtx.moveTo(p, 0);
    concCtx.lineTo(p, 512);
    concCtx.moveTo(0, p);
    concCtx.lineTo(512, p);
    concCtx.stroke();
    concBCtx.beginPath();
    concBCtx.moveTo(p, 0);
    concBCtx.lineTo(p, 512);
    concBCtx.moveTo(0, p);
    concBCtx.lineTo(512, p);
    concBCtx.stroke();
  }
  const concreteMap = reg(finalizeTex(concC, 2, 2, true));
  const concreteBump = reg(finalizeTex(concBC, 2, 2, false));

  // 4. Crushed Gravel Yard (warm-gray crushed stone)
  const [gravC, gravCtx] = makeCanvas(512);
  const [gravBC, gravBCtx] = makeCanvas(512);
  gravCtx.fillStyle = '#BFC3C0';
  gravCtx.fillRect(0, 0, 512, 512);
  gravBCtx.fillStyle = '#787878';
  gravBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 152 + Math.floor(rand() * 64);
    const sz = 1.2 + rand() * 2.4;
    gravCtx.fillStyle = `rgb(${v + 4},${v + 2},${v - 1})`;
    gravCtx.fillRect(x, y, sz, sz);
    const b = 60 + Math.floor(rand() * 140);
    gravBCtx.fillStyle = `rgb(${b},${b},${b})`;
    gravBCtx.fillRect(x, y, sz, sz);
  }
  const gravelMap = reg(finalizeTex(gravC, 6, 4, true));
  const gravelBump = reg(finalizeTex(gravBC, 6, 4, false));

  // 5. Organic Landscape Grass (natural olive-sage architectural turf)
  const [grassC, grassCtx] = makeCanvas(512);
  grassCtx.fillStyle = '#546B50';
  grassCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const g = 92 + Math.floor(rand() * 40);
    const r = Math.floor(g * 0.84);
    const b = Math.floor(g * 0.66);
    grassCtx.fillStyle = `rgba(${r},${g},${b},0.48)`;
    grassCtx.fillRect(x, y, 2 + rand() * 2.5, 2 + rand() * 2.5);
  }
  const grassMap = reg(finalizeTex(grassC, 2, 2, true));

  // 6. Brushed Industrial Steel & Tank Weld Seams
  const [metC, metCtx] = makeCanvas(512);
  const [metBC, metBCtx] = makeCanvas(512);
  metCtx.fillStyle = '#BAC4C9';
  metCtx.fillRect(0, 0, 512, 512);
  metBCtx.fillStyle = '#808080';
  metBCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const v = 176 + Math.floor((rand() - 0.5) * 20);
    metCtx.fillStyle = `rgb(${v},${v + 5},${v + 8})`;
    metCtx.fillRect(0, y, 512, 2);
  }
  // Tank weld rings
  for (let y = 128; y < 512; y += 128) {
    metCtx.fillStyle = 'rgba(52,64,70,0.38)';
    metCtx.fillRect(0, y - 2, 512, 4);
    metBCtx.fillStyle = '#D5D5D5';
    metBCtx.fillRect(0, y - 2, 512, 4);
  }
  const metalMap = reg(finalizeTex(metC, 1, 1, true));
  const metalBump = reg(finalizeTex(metBC, 1, 1, false));

  // 7. Animated Pool Water Ripple Bump Map
  const [watC, watCtx] = makeCanvas(256);
  watCtx.fillStyle = '#808080';
  watCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x += 2) {
      const w1 = Math.sin((x / 256) * Math.PI * 6 + Math.cos((y / 256) * Math.PI * 4));
      const w2 = Math.cos((y / 256) * Math.PI * 8 - Math.sin((x / 256) * Math.PI * 6));
      const val = Math.floor(128 + (w1 + w2) * 32);
      watCtx.fillStyle = `rgb(${val},${val},${val})`;
      watCtx.fillRect(x, y, 2, 1);
    }
  }
  const waterBump = reg(finalizeTex(watC, 3, 3, false));

  // 8. Travertine / Kazakh Limestone Ashlar Stone Blocks + Bump
  const [travC, travCtx] = makeCanvas(512);
  const [travBC, travBCtx] = makeCanvas(512);
  travCtx.fillStyle = '#EAE2D5';
  travCtx.fillRect(0, 0, 512, 512);
  travBCtx.fillStyle = '#909090';
  travBCtx.fillRect(0, 0, 512, 512);
  // Subtle horizontal sedimentary veining
  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.14) * 5 + Math.cos(y * 0.05) * 4;
    const tone = Math.floor(224 + wave + (rand() - 0.5) * 8);
    travCtx.fillStyle = `rgba(${tone + 6},${tone - 1},${tone - 14},0.28)`;
    travCtx.fillRect(0, y, 512, 1);
  }
  // Fine stone pores
  for (let i = 0; i < 6000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const d = Math.floor(204 + rand() * 34);
    travCtx.fillStyle = `rgba(${d + 4},${d},${d - 10},0.25)`;
    travCtx.fillRect(x, y, 3 + rand() * 4, 1.5);
  }
  // Staggered ashlar block mortar joints
  const rowH = 64;
  travCtx.strokeStyle = 'rgba(130,118,104,0.3)';
  travCtx.lineWidth = 2;
  travBCtx.strokeStyle = '#383838';
  travBCtx.lineWidth = 2;
  for (let r = 0; r < 8; r++) {
    const y = r * rowH;
    travCtx.beginPath();
    travCtx.moveTo(0, y);
    travCtx.lineTo(512, y);
    travCtx.stroke();
    travBCtx.beginPath();
    travBCtx.moveTo(0, y);
    travBCtx.lineTo(512, y);
    travBCtx.stroke();
    const offset = r % 2 === 0 ? 0 : 64;
    for (let x = offset; x < 512; x += 128) {
      travCtx.beginPath();
      travCtx.moveTo(x, y);
      travCtx.lineTo(x, y + rowH);
      travCtx.stroke();
      travBCtx.beginPath();
      travBCtx.moveTo(x, y);
      travBCtx.lineTo(x, y + rowH);
      travBCtx.stroke();
    }
  }
  const travertineMap = reg(finalizeTex(travC, 2, 2, true));
  const travertineBump = reg(finalizeTex(travBC, 2, 2, false));

  // 9. Architectural Teak Wood Planks + Bump
  const [woodC, woodCtx] = makeCanvas(512);
  const [woodBC, woodBCtx] = makeCanvas(512);
  woodCtx.fillStyle = '#8F6240';
  woodCtx.fillRect(0, 0, 512, 512);
  woodBCtx.fillStyle = '#848484';
  woodBCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = Math.sin(y * 0.35 + Math.sin(y * 0.04) * 3) * 10;
    const r = Math.min(255, Math.max(60, Math.floor(142 + streak + (rand() - 0.5) * 12)));
    const g = Math.min(255, Math.max(40, Math.floor(96 + streak * 0.72 + (rand() - 0.5) * 10)));
    const b = Math.min(255, Math.max(25, Math.floor(62 + streak * 0.48 + (rand() - 0.5) * 8)));
    woodCtx.fillStyle = `rgb(${r},${g},${b})`;
    woodCtx.fillRect(0, y, 512, 1);
    const bv = Math.floor(124 + streak * 2);
    woodBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    woodBCtx.fillRect(0, y, 512, 1);
  }
  // Plank seams
  for (let py = 0; py < 512; py += 64) {
    woodCtx.fillStyle = 'rgba(42,26,14,0.42)';
    woodCtx.fillRect(0, py, 512, 2);
    woodBCtx.fillStyle = '#303030';
    woodBCtx.fillRect(0, py, 512, 2);
  }
  const woodMap = reg(finalizeTex(woodC, 2, 2, true));
  const woodBump = reg(finalizeTex(woodBC, 2, 2, false));

  // 10. Asphalt Micro-Gloss Roughness Map (subtle worn tire tracks & mineral sparkle)
  const [arC, arCtx] = makeCanvas(512);
  arCtx.fillStyle = '#D8D8D8';
  arCtx.fillRect(0, 0, 512, 512);
  // Subtle smoother tire tracks
  arCtx.fillStyle = 'rgba(176,176,176,0.45)';
  arCtx.fillRect(110, 0, 68, 512);
  arCtx.fillRect(334, 0, 68, 512);
  for (let i = 0; i < 6500; i++) {
    const v = 185 + Math.floor(rand() * 58);
    arCtx.fillStyle = `rgb(${v},${v},${v})`;
    arCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const asphaltRough = reg(finalizeTex(arC, 4, 4, false));

  // 11. Brushed Steel Roughness Map (crisp directional metallic sheen)
  const [mrC, mrCtx] = makeCanvas(512);
  mrCtx.fillStyle = '#686868';
  mrCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const v = 66 + Math.floor(rand() * 72);
    mrCtx.fillStyle = `rgb(${v},${v},${v})`;
    mrCtx.fillRect(0, y, 512, 2);
  }
  const metalRough = reg(finalizeTex(mrC, 1, 1, false));

  // =========================================================================
  // PHOTO-EXACT 1:1 PBR TEXTURES MATCHING REAL EP.KZ PROJECT RENDERS
  // =========================================================================

  // 12. Bright Silvery-Gray Trapezoidal Corrugated Roof (EP-01 proj-06/01.jpg — high-contrast ribs + normalMap!)
  const [csC, csCtx] = makeCanvas(1024);
  const [csBC, csBCtx] = makeCanvas(1024);
  for (let x = 0; x < 1024; x++) {
    const phase = (x % 24) / 24;
    const rib = phase < 0.22 ? phase / 0.22 : phase < 0.52 ? 1 : phase < 0.76 ? 1 - (phase - 0.52) / 0.24 : 0;
    const val = Math.floor(98 + rib * 134);
    csCtx.fillStyle = `rgb(${val},${val + 4},${val + 8})`;
    csCtx.fillRect(x, 0, 1, 1024);
    const bVal = Math.floor(18 + rib * 224);
    csBCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    csBCtx.fillRect(x, 0, 1, 1024);
  }
  csCtx.fillStyle = 'rgba(40,48,56,0.34)';
  for (let sy = 256; sy < 1024; sy += 256) csCtx.fillRect(0, sy, 1024, 4);
  const corrugatedSilverMap = reg(finalizeTex(csC, 6, 3, true));
  const corrugatedSilverBump = reg(finalizeTex(csBC, 6, 3, false));
  const corrugatedSilverNormal = reg(heightCanvasToNormalTexture(csBC, 6, 3, 4.0));

  // 13. Dark Charcoal-Black Horizontal Metal Cladding Slats (EP-03 proj-04/01.jpg)
  const [dhC, dhCtx] = makeCanvas(1024);
  const [dhBC, dhBCtx] = makeCanvas(1024);
  dhCtx.fillStyle = '#25292E';
  dhCtx.fillRect(0, 0, 1024, 1024);
  dhBCtx.fillStyle = '#808080';
  dhBCtx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 16) {
    dhCtx.fillStyle = '#31363C';
    dhCtx.fillRect(0, y, 1024, 11);
    dhCtx.fillStyle = '#171A1D';
    dhCtx.fillRect(0, y + 11, 1024, 5);
    dhBCtx.fillStyle = '#E0E0E0';
    dhBCtx.fillRect(0, y, 1024, 10);
    dhBCtx.fillStyle = '#202020';
    dhBCtx.fillRect(0, y + 10, 1024, 6);
  }
  const darkHorizontalSlatMap = reg(finalizeTex(dhC, 2, 2, true));
  const darkHorizontalSlatBump = reg(finalizeTex(dhBC, 2, 2, false));

  // 14. Vertical Weathered Grayish-Warm Oak Timber Planks (EP-03 proj-04/02.jpg)
  const [woC, woCtx] = makeCanvas(1024);
  const [woBC, woBCtx] = makeCanvas(1024);
  woCtx.fillStyle = '#9D8E78';
  woCtx.fillRect(0, 0, 1024, 1024);
  woBCtx.fillStyle = '#888888';
  woBCtx.fillRect(0, 0, 1024, 1024);
  const plankCount = 8;
  const plankW = 1024 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const px = p * plankW;
    const baseShift = (rand() - 0.5) * 26;
    for (let x = 0; x < plankW; x++) {
      const gx = px + x;
      const grain =
        Math.sin(x * 0.42 + p * 2.1) * 7 +
        Math.cos(x * 1.15 + p * 4.7) * 4 +
        (rand() - 0.5) * 7;
      const r = Math.min(220, Math.max(85, Math.floor(164 + baseShift + grain)));
      const g = Math.min(206, Math.max(75, Math.floor(146 + baseShift * 0.9 + grain * 0.9)));
      const b = Math.min(182, Math.max(60, Math.floor(121 + baseShift * 0.78 + grain * 0.78)));
      woCtx.fillStyle = `rgb(${r},${g},${b})`;
      woCtx.fillRect(gx, 0, 1, 1024);
      const bv = Math.floor(128 + grain * 3.5);
      woBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      woBCtx.fillRect(gx, 0, 1, 1024);
    }
    // Natural weathered plank end-joint & subtle knots
    const jointY = Math.floor((0.2 + rand() * 0.6) * 1024);
    woCtx.fillStyle = 'rgba(55,46,36,0.4)';
    woCtx.fillRect(px, jointY, plankW, 3);
    woCtx.fillStyle = 'rgba(42,35,28,0.48)';
    woCtx.fillRect(px, 0, 3, 1024);
    woBCtx.fillStyle = '#262626';
    woBCtx.fillRect(px, 0, 3, 1024);
    // Subtle dark wood knot
    const kx = px + 24 + rand() * (plankW - 48);
    const ky = 100 + rand() * 824;
    woCtx.fillStyle = 'rgba(72,60,46,0.34)';
    woCtx.beginPath();
    woCtx.ellipse(kx, ky, 5 + rand() * 5, 16 + rand() * 14, 0, 0, Math.PI * 2);
    woCtx.fill();
  }
  const weatheredOakMap = reg(finalizeTex(woC, 1, 1, true));
  const weatheredOakBump = reg(finalizeTex(woBC, 1, 1, false));

  // 15. Smooth Architectural Light-Gray Ashlar Stone Slabs (EP-03 proj-04/01.jpg)
  const [alC, alCtx] = makeCanvas(1024);
  const [alBC, alBCtx] = makeCanvas(1024);
  alCtx.fillStyle = '#E2E1DD';
  alCtx.fillRect(0, 0, 1024, 1024);
  alBCtx.fillStyle = '#909090';
  alBCtx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8000; i++) {
    const d = 212 + Math.floor(rand() * 26);
    alCtx.fillStyle = `rgba(${d + 1},${d},${d - 3},0.3)`;
    alCtx.fillRect(rand() * 1024, rand() * 1024, 4, 2);
  }
  alCtx.strokeStyle = 'rgba(110,112,115,0.42)';
  alCtx.lineWidth = 4;
  alBCtx.strokeStyle = '#2A2A2A';
  alBCtx.lineWidth = 5;
  for (let y = 0; y <= 1024; y += 128) {
    alCtx.beginPath();
    alCtx.moveTo(0, y);
    alCtx.lineTo(1024, y);
    alCtx.stroke();
    alBCtx.beginPath();
    alBCtx.moveTo(0, y);
    alBCtx.lineTo(1024, y);
    alBCtx.stroke();
  }
  for (let x = 0; x <= 1024; x += 256) {
    alCtx.beginPath();
    alCtx.moveTo(x, 0);
    alCtx.lineTo(x, 1024);
    alCtx.stroke();
    alBCtx.beginPath();
    alBCtx.moveTo(x, 0);
    alBCtx.lineTo(x, 1024);
    alBCtx.stroke();
  }
  const ashlarLightMap = reg(finalizeTex(alC, 1, 1, true));
  const ashlarLightBump = reg(finalizeTex(alBC, 1, 1, false));

  // 16. Perforated Geometric Kazakh Star Mashrabiya Screen (EP-03 proj-04/01.jpg)
  const [msC, msCtx] = makeCanvas(512);
  const [msAC, msACtx] = makeCanvas(512);
  msCtx.fillStyle = '#B8BEC4';
  msCtx.fillRect(0, 0, 512, 512);
  msACtx.fillStyle = '#000000';
  msACtx.fillRect(0, 0, 512, 512);
  msACtx.strokeStyle = '#FFFFFF';
  msACtx.lineCap = 'round';
  const cell = 64;
  for (let gy = 0; gy < 512; gy += cell) {
    for (let gx = 0; gx < 512; gx += cell) {
      const cx = gx + cell / 2;
      const cy = gy + cell / 2;
      msACtx.lineWidth = 4.5;
      // Outer diamond & diagonal star cross lattice
      msACtx.beginPath();
      msACtx.moveTo(gx, cy);
      msACtx.lineTo(cx, gy);
      msACtx.lineTo(gx + cell, cy);
      msACtx.lineTo(cx, gy + cell);
      msACtx.closePath();
      msACtx.stroke();
      // Inner 8-point Kazakh star lines
      msACtx.lineWidth = 3.5;
      msACtx.beginPath();
      msACtx.moveTo(gx, gy);
      msACtx.lineTo(gx + cell, gy + cell);
      msACtx.moveTo(gx + cell, gy);
      msACtx.lineTo(gx, gy + cell);
      msACtx.moveTo(gx, cy);
      msACtx.lineTo(gx + cell, cy);
      msACtx.moveTo(cx, gy);
      msACtx.lineTo(cx, gy + cell);
      msACtx.stroke();
      msACtx.strokeRect(gx + 10, gy + 10, cell - 20, cell - 20);
    }
  }
  const mashrabiyaMap = reg(finalizeTex(msC, 3, 4, true));
  const mashrabiyaAlpha = reg(finalizeTex(msAC, 3, 4, false));

  // 17. EP-03 Portal Frieze Header with Gold Emblem & Crisp KZ/RU Text (proj-04/01.jpg)
  const frC = document.createElement('canvas');
  frC.width = 1024;
  frC.height = 256;
  const frCtx = frC.getContext('2d')!;
  frCtx.fillStyle = '#DBD9D4';
  frCtx.fillRect(0, 0, 1024, 256);
  // Subtle ashlar stone grain + seam
  for (let i = 0; i < 3200; i++) {
    const d = 204 + Math.floor(rand() * 24);
    frCtx.fillStyle = `rgba(${d},${d - 1},${d - 4},0.28)`;
    frCtx.fillRect(rand() * 1024, rand() * 256, 4, 2);
  }
  frCtx.strokeStyle = 'rgba(92,94,96,0.42)';
  frCtx.lineWidth = 3;
  frCtx.beginPath();
  frCtx.moveTo(0, 128);
  frCtx.lineTo(1024, 128);
  frCtx.stroke();
  // Central Gold-Bronze Emblem Disc with subtle drop shadow
  frCtx.fillStyle = 'rgba(40,30,14,0.28)';
  frCtx.beginPath();
  frCtx.arc(514, 132, 40, 0, Math.PI * 2);
  frCtx.fill();
  frCtx.fillStyle = '#B88628';
  frCtx.beginPath();
  frCtx.arc(512, 128, 40, 0, Math.PI * 2);
  frCtx.fill();
  frCtx.strokeStyle = '#7C5714';
  frCtx.lineWidth = 4;
  frCtx.stroke();
  frCtx.strokeStyle = '#FBE8AA';
  frCtx.lineWidth = 3;
  frCtx.beginPath();
  frCtx.arc(512, 128, 25, 0, Math.PI * 2);
  frCtx.stroke();
  frCtx.fillStyle = '#FBE8AA';
  frCtx.beginPath();
  frCtx.arc(512, 128, 8, 0, Math.PI * 2);
  frCtx.fill();
  // Crisp high-contrast bronze-brown bilingual inscription left (KZ) & right (RU)
  frCtx.fillStyle = '#6E521C';
  frCtx.font = 'bold 22px "Noto Sans", "Golos Text", sans-serif';
  frCtx.textAlign = 'right';
  frCtx.fillText('ШЫМКЕНТ ҚАЛАСЫ ПОЛИЦИЯ', 450, 108);
  frCtx.fillText('БАСҚАРМАСЫНЫҢ ЖЕДЕЛ', 450, 135);
  frCtx.fillText('БАСҚАРУ ОРТАЛЫҒЫ', 450, 162);
  frCtx.textAlign = 'left';
  frCtx.fillText('ЦЕНТР ОПЕРАТИВНОГО УПРАВЛЕНИЯ', 574, 108);
  frCtx.fillText('ДЕПАРТАМЕНТА ПОЛИЦИИ', 574, 135);
  frCtx.fillText('ГОРОДА ШЫМКЕНТ', 574, 162);
  const couPortalFriezeMap = reg(finalizeTex(frC, 1, 1, true));
  couPortalFriezeMap.wrapS = THREE.ClampToEdgeWrapping;
  couPortalFriezeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 18. Dark Corrugated Generator Container with White FESCO Stencil (EP-01 proj-06/01.jpg)
  const fcC = document.createElement('canvas');
  fcC.width = 512;
  fcC.height = 256;
  const fcCtx = fcC.getContext('2d')!;
  fcCtx.fillStyle = '#2B2E31';
  fcCtx.fillRect(0, 0, 512, 256);
  for (let x = 24; x < 488; x += 12) {
    fcCtx.fillStyle = '#383C40';
    fcCtx.fillRect(x, 16, 7, 224);
    fcCtx.fillStyle = '#1D2022';
    fcCtx.fillRect(x + 7, 16, 5, 224);
  }
  // Crisp white corner frame
  fcCtx.strokeStyle = '#F0F2F4';
  fcCtx.lineWidth = 14;
  fcCtx.strokeRect(7, 7, 498, 242);
  // Crisp white FESCO industrial stencil
  fcCtx.fillStyle = '#FFFFFF';
  fcCtx.font = '900 italic 86px sans-serif';
  fcCtx.textAlign = 'center';
  fcCtx.textBaseline = 'middle';
  fcCtx.fillText('FESCO', 256, 132);
  const fescoContainerMap = reg(finalizeTex(fcC, 1, 1, true));
  fescoContainerMap.wrapS = THREE.ClampToEdgeWrapping;
  fescoContainerMap.wrapT = THREE.ClampToEdgeWrapping;

  // 19. Warm Cream-Beige Beach Sand Paving (EP-05 proj-07/01.jpg)
  const [bsC, bsCtx] = makeCanvas(512);
  const [bsBC, bsBCtx] = makeCanvas(512);
  bsCtx.fillStyle = '#E8DFCF';
  bsCtx.fillRect(0, 0, 512, 512);
  bsBCtx.fillStyle = '#808080';
  bsBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const d = 212 + Math.floor(rand() * 32);
    bsCtx.fillStyle = `rgba(${d + 8},${d},${d - 18},0.45)`;
    bsCtx.fillRect(rand() * 512, rand() * 512, 2.5, 2.5);
    const bv = 100 + Math.floor(rand() * 56);
    bsBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bsBCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const beachSandMap = reg(finalizeTex(bsC, 3, 3, true));
  const beachSandBump = reg(finalizeTex(bsBC, 3, 3, false));

  // 20. Radial Straw/Reed Thatch Roof (EP-05 Gazebo proj-07/01.jpg)
  const [thC, thCtx] = makeCanvas(512);
  const [thBC, thBCtx] = makeCanvas(512);
  thCtx.fillStyle = '#B89470';
  thCtx.fillRect(0, 0, 512, 512);
  thBCtx.fillStyle = '#808080';
  thBCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 2) {
    const v = Math.floor((rand() - 0.5) * 32);
    thCtx.fillStyle = `rgb(${182 + v},${148 + v},${112 + v})`;
    thCtx.fillRect(x, 0, 2, 512);
    const bv = 110 + v * 2;
    thBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    thBCtx.fillRect(x, 0, 2, 512);
  }
  for (let y = 0; y < 512; y += 64) {
    thCtx.fillStyle = 'rgba(72,48,26,0.28)';
    thCtx.fillRect(0, y, 512, 4);
  }
  const thatchRoofMap = reg(finalizeTex(thC, 4, 2, true));
  const thatchRoofBump = reg(finalizeTex(thBC, 4, 2, false));

  // 21. Luminous Turquoise-Emerald Lagoon Water Caustics (EP-05 proj-07/02.jpg)
  const [lwC, lwCtx] = makeCanvas(512);
  lwCtx.fillStyle = '#0D9FB2';
  lwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const r = 10 + rand() * 28;
    const grad = lwCtx.createRadialGradient(cx, cy, 1, cx, cy, r);
    grad.addColorStop(0, i % 3 === 0 ? 'rgba(85,232,238,0.22)' : 'rgba(10,126,142,0.22)');
    grad.addColorStop(1, 'rgba(13,159,178,0)');
    lwCtx.fillStyle = grad;
    lwCtx.beginPath();
    lwCtx.arc(cx, cy, r, 0, Math.PI * 2);
    lwCtx.fill();
  }
  const lagoonWaterMap = reg(finalizeTex(lwC, 2, 2, true));

  // Generate genuine Sobel tangent-space Normal Maps from our height canvases
  const asphaltNormal = reg(heightCanvasToNormalTexture(asphBC, 12, 12, 2.4));
  const gravelNormal = reg(heightCanvasToNormalTexture(gravBC, 6, 4, 3.0));
  const darkHorizontalSlatNormal = reg(heightCanvasToNormalTexture(dhBC, 2, 2, 3.5));
  const weatheredOakNormal = reg(heightCanvasToNormalTexture(woBC, 1, 1, 2.6));
  const ashlarLightNormal = reg(heightCanvasToNormalTexture(alBC, 1, 1, 3.2));
  const beachSandNormal = reg(heightCanvasToNormalTexture(bsBC, 3, 3, 2.0));
  const thatchRoofNormal = reg(heightCanvasToNormalTexture(thBC, 4, 2, 3.2));

  // 22. Feathered Palm Frond Color + Alpha Map (28 pairs of tapered leaflets)
  const [pfC, pfCtx] = makeCanvas(512);
  const [pfAC, pfACtx] = makeCanvas(512);
  pfCtx.fillStyle = '#4B7435';
  pfCtx.fillRect(0, 0, 512, 512);
  pfACtx.fillStyle = '#000000';
  pfACtx.fillRect(0, 0, 512, 512);

  // Central rachis stem
  pfCtx.strokeStyle = '#6D8C47';
  pfCtx.lineWidth = 8;
  pfCtx.beginPath();
  pfCtx.moveTo(256, 505);
  pfCtx.lineTo(256, 18);
  pfCtx.stroke();
  pfACtx.strokeStyle = '#FFFFFF';
  pfACtx.lineWidth = 9;
  pfACtx.beginPath();
  pfACtx.moveTo(256, 505);
  pfACtx.lineTo(256, 18);
  pfACtx.stroke();

  const leafletPairs = 28;
  for (let i = 0; i < leafletPairs; i++) {
    const t = i / (leafletPairs - 1); // 0 base -> 1 tip
    const y = 478 - t * 442;
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const len = 36 + envelope * 208;
    const droop = 14 + (1 - t) * 44;
    const lw = 8 + envelope * 6;
    const gShade = Math.floor(110 + (rand() - 0.5) * 32 + t * 24);
    const rShade = Math.floor(gShade * 0.68);
    const bShade = Math.floor(gShade * 0.44);

    [-1, 1].forEach((side) => {
      pfCtx.fillStyle = `rgb(${rShade},${gShade},${bShade})`;
      pfCtx.beginPath();
      pfCtx.moveTo(256, y + lw * 0.45);
      pfCtx.quadraticCurveTo(256 + side * len * 0.55, y - droop * 0.45, 256 + side * len, y + droop);
      pfCtx.quadraticCurveTo(256 + side * len * 0.5, y - droop * 0.15 + lw, 256, y - lw * 0.45);
      pfCtx.closePath();
      pfCtx.fill();

      pfACtx.fillStyle = '#FFFFFF';
      pfACtx.beginPath();
      pfACtx.moveTo(256, y + lw * 0.45);
      pfACtx.quadraticCurveTo(256 + side * len * 0.55, y - droop * 0.45, 256 + side * len, y + droop);
      pfACtx.quadraticCurveTo(256 + side * len * 0.5, y - droop * 0.15 + lw, 256, y - lw * 0.45);
      pfACtx.closePath();
      pfACtx.fill();
    });
  }
  const palmFrondMap = reg(finalizeTex(pfC, 1, 1, true));
  palmFrondMap.wrapS = THREE.ClampToEdgeWrapping;
  palmFrondMap.wrapT = THREE.ClampToEdgeWrapping;
  const palmFrondAlpha = reg(finalizeTex(pfAC, 1, 1, false));
  palmFrondAlpha.wrapS = THREE.ClampToEdgeWrapping;
  palmFrondAlpha.wrapT = THREE.ClampToEdgeWrapping;

  // 23. Dappled Botanical Leaf-Cluster Texture + Bump for Organic Deciduous Trees
  const [flC, flCtx] = makeCanvas(512);
  const [flBC, flBCtx] = makeCanvas(512);
  flCtx.fillStyle = '#3F5D34';
  flCtx.fillRect(0, 0, 512, 512);
  flBCtx.fillStyle = '#555555';
  flBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const lx = rand() * 512;
    const ly = rand() * 512;
    const lr = 4 + rand() * 10;
    const g = 88 + Math.floor(rand() * 68);
    const r = Math.floor(g * (0.65 + rand() * 0.16));
    const b = Math.floor(g * (0.45 + rand() * 0.12));
    flCtx.fillStyle = `rgba(${r},${g},${b},0.85)`;
    flCtx.beginPath();
    flCtx.ellipse(lx, ly, lr, lr * 0.62, rand() * Math.PI, 0, Math.PI * 2);
    flCtx.fill();

    const bv = 80 + Math.floor(rand() * 145);
    flBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.75)`;
    flBCtx.beginPath();
    flBCtx.ellipse(lx, ly, lr, lr * 0.62, rand() * Math.PI, 0, Math.PI * 2);
    flBCtx.fill();
  }
  const foliageLeafMap = reg(finalizeTex(flC, 2, 2, true));
  const foliageLeafBump = reg(finalizeTex(flBC, 2, 2, false));

  // 24. High-Detail Textured Steppe Olive Grass (EP-01 ground plane — zero flat color!)
  const [sgC, sgCtx] = makeCanvas(512);
  const [sgBC, sgBCtx] = makeCanvas(512);
  sgCtx.fillStyle = '#485732';
  sgCtx.fillRect(0, 0, 512, 512);
  sgBCtx.fillStyle = '#787878';
  sgBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const g = 74 + Math.floor(rand() * 44);
    const dry = rand() > 0.78 ? 16 : 0;
    sgCtx.fillStyle = `rgba(${Math.floor(g * 0.8) + dry},${g + Math.floor(dry * 0.4)},${Math.floor(g * 0.52)},0.58)`;
    sgCtx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 4);
    const bv = 70 + Math.floor(rand() * 115);
    sgBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    sgBCtx.fillRect(x, y, 2, 3);
  }
  const steppeGrassMap = reg(finalizeTex(sgC, 22, 22, true));
  const steppeGrassNormal = reg(heightCanvasToNormalTexture(sgBC, 22, 22, 1.8));

  // 25. High-Detail Sunlit Resort Turf Grass (EP-05 & EP-03 lawn borders)
  const [rgC, rgCtx] = makeCanvas(512);
  rgCtx.fillStyle = '#5E8244';
  rgCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const g = 110 + Math.floor(rand() * 54);
    rgCtx.fillStyle = `rgba(${Math.floor(g * 0.72)},${g},${Math.floor(g * 0.5)},0.55)`;
    rgCtx.fillRect(x, y, 2 + rand() * 2.5, 2 + rand() * 3.5);
  }
  const resortGrassMap = reg(finalizeTex(rgC, 22, 22, true));

  const pack: Record<string, THREE.CanvasTexture> = {
    asphaltMap,
    asphaltBump,
    asphaltNormal,
    asphaltRough,
    corrugatedMap,
    corrugatedBump,
    corrugatedSilverMap,
    corrugatedSilverBump,
    corrugatedSilverNormal,
    darkHorizontalSlatMap,
    darkHorizontalSlatBump,
    darkHorizontalSlatNormal,
    weatheredOakMap,
    weatheredOakBump,
    weatheredOakNormal,
    ashlarLightMap,
    ashlarLightBump,
    ashlarLightNormal,
    mashrabiyaMap,
    mashrabiyaAlpha,
    couPortalFriezeMap,
    fescoContainerMap,
    beachSandMap,
    beachSandBump,
    beachSandNormal,
    thatchRoofMap,
    thatchRoofBump,
    thatchRoofNormal,
    lagoonWaterMap,
    palmFrondMap,
    palmFrondAlpha,
    foliageLeafMap,
    foliageLeafBump,
    steppeGrassMap,
    steppeGrassNormal,
    resortGrassMap,
    concreteMap,
    concreteBump,
    travertineMap,
    travertineBump,
    woodMap,
    woodBump,
    gravelMap,
    gravelBump,
    gravelNormal,
    grassMap,
    metalMap,
    metalBump,
    metalRough,
    waterBump,
  };
  cachedFullPack = {};
  Object.entries(pack).forEach(([k, tex]) => {
    cachedFullPack![k] = {
      canvas: tex.image as HTMLCanvasElement,
      repeatX: tex.repeat.x,
      repeatY: tex.repeat.y,
      isColor: tex.colorSpace === THREE.SRGBColorSpace,
    };
  });

  return {
    ...(pack as unknown as Omit<ArchTexturePack, 'dispose'>),
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}

export type SkyGradePreset = 'daylight' | 'golden' | 'editorial';

export interface SkyDomeHandle {
  mesh: THREE.Mesh;
  updateSun: (
    hour: number,
    grade?: SkyGradePreset,
    sunDir?: THREE.Vector3,
    isStudioDiorama?: boolean,
  ) => void;
  updateTime: (elapsed: number) => void;
  dispose: () => void;
}

/**
 * Generates a smooth 128x128 radial warm gradient texture used for soft
 * ground streetlamp light pools and vehicle headlight spill without shader cost.
 */
export function createLightPoolTexture(innerHex = '#FFD892'): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5,
  );
  const col = new THREE.Color(innerHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  grad.addColorStop(0.0, `rgba(${r},${g},${b},0.9)`);
  grad.addColorStop(0.38, `rgba(${r},${g},${b},0.46)`);
  grad.addColorStop(0.75, `rgba(${r},${g},${b},0.12)`);
  grad.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dynamic atmospheric Sky Dome with dawn/day/sunset/night (06:00–23:30),
 * optional ultra-clean studio diorama daylight backdrop, solar/moon disc glow,
 * and drifting procedural clouds.
 */
export function createSkyDome(): SkyDomeHandle {
  const uniforms = {
    topColor: { value: new THREE.Color('#7EB0C9') },
    horizonColor: { value: new THREE.Color('#E8F0F2') },
    groundColor: { value: new THREE.Color('#DCE4E7') },
    cloudColor: { value: new THREE.Color('#FFFFFF') },
    sunColor: { value: new THREE.Color('#FFF4D6') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
    uCloudStrength: { value: 0.34 },
    uSunGlowStrength: { value: 1.0 },
    uTime: { value: 0 },
  };

  const geo = new THREE.SphereGeometry(125, 32, 20);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      uniform vec3 cloudColor;
      uniform vec3 sunColor;
      uniform vec3 uSunDir;
      uniform float uCloudStrength;
      uniform float uSunGlowStrength;
      uniform float uTime;
      varying vec3 vWorldPos;

      float cloudNoise(vec2 p) {
        float n = 0.0;
        n += 0.52 * sin(p.x * 1.1 + sin(p.y * 0.9));
        n += 0.28 * cos(p.y * 1.9 - cos(p.x * 1.4));
        n += 0.14 * sin((p.x + p.y) * 2.8 + uTime * 0.04);
        n += 0.08 * cos((p.x * 2.3 - p.y * 1.7) * 2.2);
        return n * 0.5 + 0.5;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(h, 0.65))
          : mix(horizonColor, groundColor, pow(-h, 0.5));

        if (h > 0.02 && uCloudStrength > 0.005) {
          vec2 uv = dir.xz / max(h + 0.28, 0.3);
          uv += vec2(uTime * 0.014, uTime * 0.006);
          float c = cloudNoise(uv * 1.65);
          float cloudMask = smoothstep(0.56, 0.84, c) * smoothstep(0.04, 0.24, h) * (1.0 - smoothstep(0.75, 0.98, h));
          col = mix(col, cloudColor, cloudMask * uCloudStrength);
        }

        // Solar / moon disc & soft atmospheric Mie glow
        if (uSunGlowStrength > 0.01) {
          float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
          col += sunColor * pow(sunAmt, 14.0) * 0.18 * uSunGlowStrength;
          col += sunColor * smoothstep(0.996, 0.9992, sunAmt) * 0.65 * uSunGlowStrength;
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);

  const dawnTop = new THREE.Color('#4B6785');
  const dawnHorizon = new THREE.Color('#F0CDB0');
  const dawnGround = new THREE.Color('#D3C7C2');

  const dayTop = new THREE.Color('#7EB0C9');
  const dayHorizon = new THREE.Color('#E8F0F2');
  const dayGround = new THREE.Color('#DCE4E7');

  const studioDayTop = new THREE.Color('#DFE5E9');
  const studioDayHorizon = new THREE.Color('#EFF2F4');
  const studioDayGround = new THREE.Color('#E3E8EC');

  const sunsetTop = new THREE.Color('#344C6B');
  const sunsetHorizon = new THREE.Color('#EDA96C');
  const sunsetGround = new THREE.Color('#574D52');

  const nightTop = new THREE.Color('#182B47');
  const nightHorizon = new THREE.Color('#2E496E');
  const nightGround = new THREE.Color('#1A293D');

  const warmTopTint = new THREE.Color('#C2A382');
  const warmHorizTint = new THREE.Color('#F6D8B4');
  const studioTopTint = new THREE.Color('#C7D7DF');
  const studioHorizTint = new THREE.Color('#EFF3F5');
  const ivoryCloud = new THREE.Color('#FFFFFF');
  const sunsetCloud = new THREE.Color('#FFE0B8');
  const nightCloud = new THREE.Color('#273952');

  const updateSun = (
    hour: number,
    grade: SkyGradePreset = 'daylight',
    sunDir?: THREE.Vector3,
    isStudioDiorama = false,
  ) => {
    const activeDayTop = isStudioDiorama && grade !== 'golden' ? studioDayTop : dayTop;
    const activeDayHorizon = isStudioDiorama && grade !== 'golden' ? studioDayHorizon : dayHorizon;
    const activeDayGround = isStudioDiorama && grade !== 'golden' ? studioDayGround : dayGround;

    let nightAmt = 0;

    if (hour < 6.0) {
      nightAmt = 1;
      uniforms.topColor.value.copy(nightTop);
      uniforms.horizonColor.value.copy(nightHorizon);
      uniforms.groundColor.value.copy(nightGround);
      uniforms.cloudColor.value.copy(nightCloud);
    } else if (hour < 8.5) {
      // 06:00 -> 08:30: Night/Dawn -> Day
      if (hour < 7.0) {
        const k = hour - 6.0;
        nightAmt = 1 - k * 0.65;
        uniforms.topColor.value.copy(nightTop).lerp(dawnTop, k);
        uniforms.horizonColor.value.copy(nightHorizon).lerp(dawnHorizon, k);
        uniforms.groundColor.value.copy(nightGround).lerp(dawnGround, k);
        uniforms.cloudColor.value.copy(nightCloud).lerp(sunsetCloud, k);
      } else {
        const k = (hour - 7.0) / 1.5;
        nightAmt = Math.max(0, 0.35 * (1 - k));
        uniforms.topColor.value.copy(dawnTop).lerp(activeDayTop, k);
        uniforms.horizonColor.value.copy(dawnHorizon).lerp(activeDayHorizon, k);
        uniforms.groundColor.value.copy(dawnGround).lerp(activeDayGround, k);
        uniforms.cloudColor.value.copy(sunsetCloud).lerp(ivoryCloud, k);
      }
    } else if (hour <= 16.5) {
      // 08:30 -> 16:30: Crisp Daylight (or clean studio diorama backdrop)
      nightAmt = 0;
      uniforms.topColor.value.copy(activeDayTop);
      uniforms.horizonColor.value.copy(activeDayHorizon);
      uniforms.groundColor.value.copy(activeDayGround);
      uniforms.cloudColor.value.copy(ivoryCloud);
    } else if (hour <= 19.5) {
      // 16:30 -> 19:30: Day -> Warm Golden Sunset
      const k = (hour - 16.5) / 3.0;
      nightAmt = k * 0.38;
      uniforms.topColor.value.copy(activeDayTop).lerp(sunsetTop, k);
      uniforms.horizonColor.value.copy(activeDayHorizon).lerp(sunsetHorizon, k);
      uniforms.groundColor.value.copy(activeDayGround).lerp(sunsetGround, k);
      uniforms.cloudColor.value.copy(ivoryCloud).lerp(sunsetCloud, k);
    } else if (hour <= 20.8) {
      // 19:30 -> 20:48: Sunset -> Crisp Architectural Night
      const k = (hour - 19.5) / 1.3;
      nightAmt = 0.38 + k * 0.62;
      uniforms.topColor.value.copy(sunsetTop).lerp(nightTop, k);
      uniforms.horizonColor.value.copy(sunsetHorizon).lerp(nightHorizon, k);
      uniforms.groundColor.value.copy(sunsetGround).lerp(nightGround, k);
      uniforms.cloudColor.value.copy(sunsetCloud).lerp(nightCloud, k);
    } else {
      // 20:48 -> 23:30: Deep crisp architectural night
      nightAmt = 1;
      uniforms.topColor.value.copy(nightTop);
      uniforms.horizonColor.value.copy(nightHorizon);
      uniforms.groundColor.value.copy(nightGround);
      uniforms.cloudColor.value.copy(nightCloud);
    }

    if (nightAmt < 0.7) {
      const tintScale = 1 - nightAmt;
      if (grade === 'golden') {
        uniforms.topColor.value.lerp(warmTopTint, 0.22 * tintScale);
        uniforms.horizonColor.value.lerp(warmHorizTint, 0.32 * tintScale);
        uniforms.cloudColor.value.lerp(sunsetCloud, 0.55 * tintScale);
        uniforms.sunColor.value.set('#FFD89E');
      } else if (grade === 'editorial' && !isStudioDiorama) {
        uniforms.topColor.value.lerp(studioTopTint, 0.45 * tintScale);
        uniforms.horizonColor.value.lerp(studioHorizTint, 0.55 * tintScale);
        uniforms.cloudColor.value.copy(ivoryCloud);
        uniforms.sunColor.value.set('#F4FAFC');
      } else {
        uniforms.sunColor.value.set('#FFF4D6');
      }
    } else {
      // Dim cool moonlight glow at night
      uniforms.sunColor.value.set('#8EB4DC');
    }

    // Suppress clouds in clean studio diorama daylight or at night so silhouettes stay razor-sharp
    if (isStudioDiorama && grade !== 'golden') {
      uniforms.uCloudStrength.value = 0.0;
      uniforms.uSunGlowStrength.value = nightAmt > 0.6 ? 0.35 : 0.1;
    } else {
      uniforms.uCloudStrength.value = Math.max(0, (1 - nightAmt * 1.15) * 0.34);
      uniforms.uSunGlowStrength.value = 1.0 - nightAmt * 0.55;
    }

    if (sunDir) {
      uniforms.uSunDir.value.copy(sunDir).normalize();
    }
  };

  const updateTime = (elapsed: number) => {
    uniforms.uTime.value = elapsed;
  };

  updateSun(11.5, 'daylight');

  return {
    mesh,
    updateSun,
    updateTime,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
