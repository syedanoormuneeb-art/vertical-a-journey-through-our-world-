import * as THREE from 'three';
import type { CoreLayerId } from '../../data/coreData';
import { assetPath } from '../../utils/assetPath';
import { fbm3D, ridged3D } from '../noise3d';

export interface LayerMeshEntry {
  id: CoreLayerId;
  group: THREE.Group;
  hitMeshes: THREE.Mesh[];
  materials: THREE.MeshStandardMaterial[];
  baseEmissive: number;
  highlightEmissive: number;
  baseColor: THREE.Color;
  directionOut: THREE.Vector3;
}

export interface EarthCutawayHandle {
  root: THREE.Group;
  interactiveMeshes: THREE.Mesh[];
  innerLight: THREE.PointLight;
  update: (
    t: number,
    dt: number,
    selectedId: CoreLayerId,
    hoveredId: CoreLayerId | null,
    exploded: boolean
  ) => void;
  dispose: () => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Remaps SphereGeometry UVs on a 270-degree cutaway shell so equirectangular NASA Earth textures
 * preserve authentic planetary proportions instead of compressing 360° into 270°.
 */
function remapPartialSphereUV(
  geometry: THREE.SphereGeometry,
  phiStart: number,
  phiLength: number
) {
  const uv = geometry.attributes.uv;
  const uStart = phiStart / (Math.PI * 2);
  const uSpan = phiLength / (Math.PI * 2);
  for (let i = 0; i < uv.count; i++) {
    const rawU = uv.getX(i);
    uv.setX(i, (uStart + rawU * uSpan) % 1);
  }
  uv.needsUpdate = true;
}

/**
 * Generates seamless geological sphere surface textures + radial cross-section wall textures
 * with layered mineral veins, convective plumes, magma fissures, and liquid metal eddies.
 */
function createShellTextures(
  kind: 'crust' | 'upper-mantle' | 'lower-mantle' | 'outer-core' | 'inner-core',
  rInner: number,
  rOuter: number,
  size = 384
): {
  surfaceMap: THREE.CanvasTexture;
  surfaceBump: THREE.CanvasTexture;
  surfaceEmissive: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  wallEmissive: THREE.CanvasTexture;
} {
  const makeCanvases = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const b = document.createElement('canvas');
    b.width = w;
    b.height = h;
    const e = document.createElement('canvas');
    e.width = w;
    e.height = h;
    return {
      c,
      b,
      e,
      cCtx: c.getContext('2d')!,
      bCtx: b.getContext('2d')!,
      eCtx: e.getContext('2d')!,
    };
  };

  // 1. Spherical outer shell surface
  const surf = makeCanvases(size, size);
  const sC = surf.cCtx.createImageData(size, size);
  const sB = surf.bCtx.createImageData(size, size);
  const sE = surf.eCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const theta = u * Math.PI * 2;
      const sx = Math.cos(theta) * sinPhi;
      const sy = cosPhi;
      const sz = Math.sin(theta) * sinPhi;
      const idx = (y * size + x) * 4;

      let r = 60;
      let g = 40;
      let b = 30;
      let er = 0;
      let eg = 0;
      let eb = 0;
      let bump = 128;

      if (kind === 'crust') {
        const cont = fbm3D(sx * 2.4 + 1.2, sy * 2.4 - 0.6, sz * 2.4 + 0.3, 4);
        const ridge = ridged3D(sx * 7.2, sy * 7.2, sz * 7.2, 3);
        const micro = fbm3D(sx * 16.0, sy * 16.0, sz * 16.0, 2);
        const isLand = cont > -0.02;
        const fault =
          Math.max(0, 1 - Math.abs(cont + 0.02) * 28) * clamp01(ridge * 1.1);

        if (isLand) {
          const rock = clamp01(ridge * 0.8 + micro * 0.25);
          r = mix(56, 128, rock);
          g = mix(52, 92, rock);
          b = mix(42, 68, rock);
          bump = clamp01(0.55 + rock * 0.45) * 255;
        } else {
          const oceanTex = clamp01(micro * 0.35 + 0.5);
          r = mix(10, 22, oceanTex);
          g = mix(24, 52, oceanTex);
          b = mix(44, 88, oceanTex);
          bump = 90 + oceanTex * 20;
        }
        er = fault * 240;
        eg = fault * 88;
        eb = fault * 14;
      } else if (kind === 'upper-mantle') {
        const swirl = fbm3D(sx * 4.2 + 4.1, sy * 4.2, sz * 4.2 - 2.3, 4);
        const veins = ridged3D(sx * 7.8, sy * 7.8 + 1.3, sz * 7.8, 3);
        const grain = fbm3D(sx * 18.0, sy * 18.0, sz * 18.0, 2);
        const t = clamp01(swirl * 0.65 + 0.5 + grain * 0.14);
        const heat = clamp01(Math.pow(veins, 2.1) * 1.35);

        // Realistic peridotite olive-bronze cooling into glowing orange melt seams
        r = mix(62, 198, t);
        g = mix(46, 86, t);
        b = mix(22, 24, t);
        bump = 105 + veins * 125;

        er = heat * 245;
        eg = heat * 96;
        eb = heat * 16;
      } else if (kind === 'lower-mantle') {
        const cell = fbm3D(sx * 4.6 - 1.5, sy * 4.6 + 2.4, sz * 4.6, 4);
        const band = ridged3D(sx * 6.0, sy * 9.0, sz * 6.0, 3);
        const fine = fbm3D(sx * 16.0, sy * 16.0, sz * 16.0, 2);
        const t = clamp01(cell * 0.6 + 0.52 + fine * 0.12);
        const heat = clamp01(Math.pow(band, 1.5) * 0.92);

        r = mix(118, 228, t);
        g = mix(28, 82, t);
        b = mix(16, 20, t);
        bump = 96 + band * 124;

        er = heat * 245;
        eg = heat * 78;
        eb = heat * 14;
      } else if (kind === 'outer-core') {
        const flow = fbm3D(sx * 5.2 + 2.7, sy * 3.4, sz * 5.2 - 1.8, 4);
        const eddy = ridged3D(
          sx * 8.6 + flow * 1.35,
          sy * 5.6,
          sz * 8.6 - flow * 1.35,
          3
        );
        const bright = clamp01(eddy * 0.85 + flow * 0.35 + 0.22);

        r = mix(196, 255, bright);
        g = mix(84, 212, bright);
        b = mix(8, 72, bright * bright);
        bump = 115 + eddy * 95;

        er = mix(180, 255, bright);
        eg = mix(68, 194, bright);
        eb = mix(10, 62, bright);
      } else {
        const crystal = ridged3D(sx * 5.5, sy * 12.5, sz * 5.5, 3);
        const grain = fbm3D(sx * 14.0, sy * 14.0, sz * 14.0, 2);
        const t = clamp01(crystal * 0.68 + grain * 0.28 + 0.32);

        r = 255;
        g = mix(218, 252, t);
        b = mix(122, 232, t);
        bump = 120 + crystal * 92;

        er = 255;
        eg = mix(210, 248, t);
        eb = mix(112, 225, t);
      }

      sC.data[idx] = Math.round(clamp01(r / 255) * 255);
      sC.data[idx + 1] = Math.round(clamp01(g / 255) * 255);
      sC.data[idx + 2] = Math.round(clamp01(b / 255) * 255);
      sC.data[idx + 3] = 255;

      const bVal = Math.round(clamp01(bump / 255) * 255);
      sB.data[idx] = bVal;
      sB.data[idx + 1] = bVal;
      sB.data[idx + 2] = bVal;
      sB.data[idx + 3] = 255;

      sE.data[idx] = Math.round(clamp01(er / 255) * 255);
      sE.data[idx + 1] = Math.round(clamp01(eg / 255) * 255);
      sE.data[idx + 2] = Math.round(clamp01(eb / 255) * 255);
      sE.data[idx + 3] = 255;
    }
  }

  surf.cCtx.putImageData(sC, 0, 0);
  surf.bCtx.putImageData(sB, 0, 0);
  surf.eCtx.putImageData(sE, 0, 0);

  // 2. Polar-mapped cutaway wall texture (RingGeometry UVs lie in [-1..1] around center (0.5, 0.5))
  const wallSize = Math.min(256, size);
  const wall = makeCanvases(wallSize, wallSize);
  const wC = wall.cCtx.createImageData(wallSize, wallSize);
  const wB = wall.bCtx.createImageData(wallSize, wallSize);
  const wE = wall.eCtx.createImageData(wallSize, wallSize);

  const shellSpan = Math.max(0.05, rOuter - rInner);

  for (let y = 0; y < wallSize; y++) {
    const ny = (y / wallSize - 0.5) * 2 * rOuter;
    for (let x = 0; x < wallSize; x++) {
      const nx = (x / wallSize - 0.5) * 2 * rOuter;
      const dist = Math.hypot(nx, ny);
      const radialT = clamp01((dist - rInner) / shellSpan); // 0 = hot inner boundary, 1 = cooler outer boundary
      const angle = Math.atan2(ny, nx);
      const ax = Math.cos(angle);
      const ay = Math.sin(angle);
      const idx = (y * wallSize + x) * 4;

      const plume = fbm3D(ax * 4.5 + radialT * 2.6, ay * 4.5 - radialT * 1.4, radialT * 3.8, 4);
      const fissure = ridged3D(nx * 4.2, ny * 4.2, radialT * 4.0 + 1.1, 3);
      const fine = fbm3D(nx * 14.0, ny * 14.0, 0.7, 2);

      let r = 80;
      let g = 45;
      let b = 30;
      let er = 0;
      let eg = 0;
      let eb = 0;
      let bump = 128;

      if (kind === 'crust') {
        // Brittle granite/basalt lithosphere darkening outward with glowing Moho heat along inner edge
        const strata = clamp01(fine * 0.4 + 0.5);
        const mohoGlow = Math.pow(1 - radialT, 2.2) * (0.45 + fissure * 0.55);
        r = mix(118, 44, radialT) * (0.8 + strata * 0.4);
        g = mix(64, 34, radialT) * (0.8 + strata * 0.4);
        b = mix(38, 28, radialT) * (0.8 + strata * 0.4);
        bump = clamp01(0.45 + fissure * 0.55) * 255;
        er = mohoGlow * 235;
        eg = mohoGlow * 95;
        eb = mohoGlow * 18;
      } else if (kind === 'upper-mantle') {
        // Olive-ochre peridotite grading inward into incandescent convective magma tendrils
        const melt = clamp01((1 - radialT) * 0.65 + plume * 0.45 + Math.pow(fissure, 2.0) * 0.45);
        r = mix(82, 224, melt);
        g = mix(54, 108, melt);
        b = mix(24, 28, melt);
        bump = 95 + fissure * 135;
        const veinHeat = clamp01(Math.pow(fissure, 1.9) * (1.2 - radialT * 0.45));
        er = veinHeat * 245;
        eg = veinHeat * 102;
        eb = veinHeat * 16;
      } else if (kind === 'lower-mantle') {
        // Deep compressed crimson silicate with bright core-mantle boundary plumes at radialT -> 0
        const heatWave = clamp01((1 - radialT) * 0.72 + plume * 0.35 + fissure * 0.28);
        r = mix(112, 245, heatWave);
        g = mix(24, 96, heatWave);
        b = mix(14, 24, heatWave);
        bump = 100 + fissure * 125;
        const glow = clamp01(Math.pow(heatWave, 1.45));
        er = glow * 250;
        eg = glow * 88;
        eb = glow * 16;
      } else {
        // Outer core swirling liquid iron dynamo wall
        const vortex = clamp01(0.55 + plume * 0.45 + fissure * 0.35 + (1 - radialT) * 0.25);
        r = mix(210, 255, vortex);
        g = mix(98, 228, vortex);
        b = mix(12, 95, vortex * vortex);
        bump = 110 + fissure * 95;
        er = mix(190, 255, vortex);
        eg = mix(82, 212, vortex);
        eb = mix(12, 84, vortex);
      }

      wC.data[idx] = Math.round(clamp01(r / 255) * 255);
      wC.data[idx + 1] = Math.round(clamp01(g / 255) * 255);
      wC.data[idx + 2] = Math.round(clamp01(b / 255) * 255);
      wC.data[idx + 3] = 255;

      const bVal = Math.round(clamp01(bump / 255) * 255);
      wB.data[idx] = bVal;
      wB.data[idx + 1] = bVal;
      wB.data[idx + 2] = bVal;
      wB.data[idx + 3] = 255;

      wE.data[idx] = Math.round(clamp01(er / 255) * 255);
      wE.data[idx + 1] = Math.round(clamp01(eg / 255) * 255);
      wE.data[idx + 2] = Math.round(clamp01(eb / 255) * 255);
      wE.data[idx + 3] = 255;
    }
  }

  wall.cCtx.putImageData(wC, 0, 0);
  wall.bCtx.putImageData(wB, 0, 0);
  wall.eCtx.putImageData(wE, 0, 0);

  const makeTex = (canvas: HTMLCanvasElement, isColor: boolean, repeatWrap = true) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatWrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    surfaceMap: makeTex(surf.c, true, true),
    surfaceBump: makeTex(surf.b, false, true),
    surfaceEmissive: makeTex(surf.e, true, true),
    wallMap: makeTex(wall.c, true, false),
    wallBump: makeTex(wall.b, false, false),
    wallEmissive: makeTex(wall.e, true, false),
  };
}

/**
 * Builds a watertight 270-degree spherical cutaway shell (leaving +X/+Z front-right quadrant open).
 */
function buildCutawayShellGroup(
  id: CoreLayerId,
  rInner: number,
  rOuter: number,
  material: THREE.MeshStandardMaterial,
  wallMaterial: THREE.MeshStandardMaterial,
  remapEarthUV = false
): {
  group: THREE.Group;
  meshes: THREE.Mesh[];
  geometries: THREE.BufferGeometry[];
} {
  const group = new THREE.Group();
  const meshes: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const phiStart = Math.PI;
  const phiLength = Math.PI * 1.5;

  const outerGeo = new THREE.SphereGeometry(rOuter, 72, 54, phiStart, phiLength);
  if (remapEarthUV) {
    remapPartialSphereUV(outerGeo, phiStart, phiLength);
  }
  geometries.push(outerGeo);
  const outerMesh = new THREE.Mesh(outerGeo, material);
  outerMesh.userData.layerId = id;
  group.add(outerMesh);
  meshes.push(outerMesh);

  const innerGeo = new THREE.SphereGeometry(rInner, 56, 40, phiStart, phiLength);
  geometries.push(innerGeo);
  const innerMat = wallMaterial.clone();
  innerMat.side = THREE.BackSide;
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.userData.layerId = id;
  group.add(innerMesh);
  meshes.push(innerMesh);

  // Cut Face A (+X, Y, z = 0), facing +Z
  const faceAGeo = new THREE.RingGeometry(
    rInner,
    rOuter,
    72,
    2,
    -Math.PI * 0.5,
    Math.PI
  );
  geometries.push(faceAGeo);
  const faceAMesh = new THREE.Mesh(faceAGeo, wallMaterial);
  faceAMesh.userData.layerId = id;
  group.add(faceAMesh);
  meshes.push(faceAMesh);

  // Cut Face B (0, Y, +Z), facing +X
  const faceBGeo = new THREE.RingGeometry(
    rInner,
    rOuter,
    72,
    2,
    Math.PI * 0.5,
    Math.PI
  );
  geometries.push(faceBGeo);
  const faceBMesh = new THREE.Mesh(faceBGeo, wallMaterial);
  faceBMesh.rotation.y = Math.PI * 0.5;
  faceBMesh.userData.layerId = id;
  group.add(faceBMesh);
  meshes.push(faceBMesh);

  return { group, meshes, geometries };
}

export function createProceduralEarthCutaway(
  highRes = true
): EarthCutawayHandle {
  const root = new THREE.Group();
  const entries: LayerMeshEntry[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const interactiveMeshes: THREE.Mesh[] = [];

  const texSize = highRes ? 384 : 224;
  let outerCoreSurfaceMap: THREE.Texture | null = null;
  let outerCoreSurfaceEmissive: THREE.Texture | null = null;

  const shellSpecs: Array<{
    id: CoreLayerId;
    kind: 'crust' | 'upper-mantle' | 'lower-mantle' | 'outer-core';
    rInner: number;
    rOuter: number;
    emissiveHex: string;
    baseEmissive: number;
    highlightEmissive: number;
    roughness: number;
    metalness: number;
    explodeOffset: number;
  }> = [
    {
      id: 'crust',
      kind: 'crust',
      rInner: 2.98,
      rOuter: 3.16,
      emissiveHex: '#EA580C',
      baseEmissive: 0.1,
      highlightEmissive: 0.62,
      roughness: 0.72,
      metalness: 0.08,
      explodeOffset: 0.44,
    },
    {
      id: 'upper-mantle',
      kind: 'upper-mantle',
      rInner: 2.46,
      rOuter: 2.975,
      emissiveHex: '#F97316',
      baseEmissive: 0.28,
      highlightEmissive: 0.98,
      roughness: 0.74,
      metalness: 0.06,
      explodeOffset: 0.29,
    },
    {
      id: 'lower-mantle',
      kind: 'lower-mantle',
      rInner: 1.72,
      rOuter: 2.455,
      emissiveHex: '#EF4444',
      baseEmissive: 0.44,
      highlightEmissive: 1.25,
      roughness: 0.64,
      metalness: 0.1,
      explodeOffset: 0.15,
    },
    {
      id: 'outer-core',
      kind: 'outer-core',
      rInner: 0.88,
      rOuter: 1.715,
      emissiveHex: '#FBBF24',
      baseEmissive: 0.78,
      highlightEmissive: 1.68,
      roughness: 0.24,
      metalness: 0.72,
      explodeOffset: 0.05,
    },
  ];

  // TextureLoader to upgrade the outer crust surface to real NASA Blue Marble imagery
  const loader = new THREE.TextureLoader();

  for (const spec of shellSpecs) {
    const tex = createShellTextures(spec.kind, spec.rInner, spec.rOuter, texSize);
    textures.push(
      tex.surfaceMap,
      tex.surfaceBump,
      tex.surfaceEmissive,
      tex.wallMap,
      tex.wallBump,
      tex.wallEmissive
    );

    if (spec.kind === 'outer-core') {
      outerCoreSurfaceMap = tex.surfaceMap;
      outerCoreSurfaceEmissive = tex.surfaceEmissive;
    }

    const outerMat = new THREE.MeshStandardMaterial({
      map: tex.surfaceMap,
      bumpMap: tex.surfaceBump,
      bumpScale: spec.kind === 'crust' ? 0.04 : 0.025,
      emissiveMap: tex.surfaceEmissive,
      emissive: new THREE.Color(spec.emissiveHex),
      emissiveIntensity: spec.baseEmissive,
      roughness: spec.roughness,
      metalness: spec.metalness,
    });

    // Upgrade Crust outer surface with real NASA Earth day + normal relief textures
    if (spec.kind === 'crust') {
      loader.load(assetPath('assets/earth/earth_day.jpg'), (earthDayTex) => {
        earthDayTex.colorSpace = THREE.SRGBColorSpace;
        earthDayTex.wrapS = THREE.RepeatWrapping;
        earthDayTex.anisotropy = 4;
        textures.push(earthDayTex);
        outerMat.map = earthDayTex;
        outerMat.emissiveIntensity = 0.04;
        outerMat.roughness = 0.62;
        outerMat.needsUpdate = true;
      });

      loader.load(assetPath('assets/earth/earth_normal.jpg'), (earthNormalTex) => {
        earthNormalTex.colorSpace = THREE.NoColorSpace;
        earthNormalTex.wrapS = THREE.RepeatWrapping;
        textures.push(earthNormalTex);
        outerMat.bumpMap = null;
        outerMat.normalMap = earthNormalTex;
        outerMat.normalScale = new THREE.Vector2(0.7, 0.7);
        outerMat.needsUpdate = true;
      });
    }

    const wallMat = new THREE.MeshStandardMaterial({
      map: tex.wallMap,
      bumpMap: tex.wallBump,
      bumpScale: 0.024,
      emissiveMap: tex.wallEmissive,
      emissive: new THREE.Color(spec.emissiveHex),
      emissiveIntensity: spec.baseEmissive * 1.15,
      roughness: Math.min(0.85, spec.roughness * 0.92),
      metalness: spec.metalness * 0.85,
    });

    const { group, meshes, geometries: shellGeos } = buildCutawayShellGroup(
      spec.id,
      spec.rInner,
      spec.rOuter,
      outerMat,
      wallMat,
      spec.kind === 'crust'
    );

    // Subtle thin blue atmospheric rim around the Crust cutaway shell
    if (spec.kind === 'crust') {
      const atmoGeo = new THREE.SphereGeometry(
        spec.rOuter + 0.05,
        56,
        40,
        Math.PI,
        Math.PI * 1.5
      );
      geometries.push(atmoGeo);
      const atmoMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#38BDF8') },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vec3 n = normalize(vNormal);
            vec3 v = normalize(vViewPos);
            float rim = pow(1.0 - max(0.0, dot(-n, v)), 3.2);
            gl_FragColor = vec4(uColor, rim * 0.52);
          }
        `,
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      materialsToDispose.push(atmoMat);
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      group.add(atmoMesh);
    }

    meshes.forEach((m) => {
      if (Array.isArray(m.material)) {
        materialsToDispose.push(...m.material);
      } else {
        materialsToDispose.push(m.material);
      }
    });

    geometries.push(...shellGeos);
    interactiveMeshes.push(...meshes);
    root.add(group);

    entries.push({
      id: spec.id,
      group,
      hitMeshes: meshes,
      materials: meshes.map((m) => m.material as THREE.MeshStandardMaterial),
      baseEmissive: spec.baseEmissive,
      highlightEmissive: spec.highlightEmissive,
      baseColor: new THREE.Color(spec.emissiveHex),
      directionOut: new THREE.Vector3(
        -spec.explodeOffset,
        spec.explodeOffset * 0.14,
        -spec.explodeOffset
      ),
    });
  }

  // Layer 5: Incandescent Crystalline Iron-Nickel Inner Core
  const innerTex = createShellTextures('inner-core', 0, 0.85, Math.min(256, texSize));
  textures.push(
    innerTex.surfaceMap,
    innerTex.surfaceBump,
    innerTex.surfaceEmissive,
    innerTex.wallMap,
    innerTex.wallBump,
    innerTex.wallEmissive
  );

  const innerCoreGroup = new THREE.Group();
  const innerGeo = new THREE.SphereGeometry(0.84, 56, 42);
  geometries.push(innerGeo);

  const innerMat = new THREE.MeshStandardMaterial({
    map: innerTex.surfaceMap,
    bumpMap: innerTex.surfaceBump,
    bumpScale: 0.018,
    emissiveMap: innerTex.surfaceEmissive,
    emissive: new THREE.Color('#FEF08A'),
    emissiveIntensity: 1.62,
    roughness: 0.18,
    metalness: 0.78,
  });
  materialsToDispose.push(innerMat);

  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.userData.layerId = 'inner-core';
  innerCoreGroup.add(innerMesh);
  interactiveMeshes.push(innerMesh);

  // Subtle translucent golden thermal corona around inner core
  const coronaGeo = new THREE.SphereGeometry(0.98, 36, 28);
  geometries.push(coronaGeo);
  const coronaMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FDE047'),
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materialsToDispose.push(coronaMat);
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  innerCoreGroup.add(coronaMesh);

  // Warm radial PointLight illuminating cutaway cavities from within
  const innerLight = new THREE.PointLight('#FFB347', 4.8, 12, 1.35);
  innerLight.position.set(0.18, 0.12, 0.18);
  innerCoreGroup.add(innerLight);

  root.add(innerCoreGroup);

  entries.push({
    id: 'inner-core',
    group: innerCoreGroup,
    hitMeshes: [innerMesh],
    materials: [innerMat],
    baseEmissive: 1.62,
    highlightEmissive: 2.38,
    baseColor: new THREE.Color('#FEF08A'),
    directionOut: new THREE.Vector3(0.2, 0.08, 0.2),
  });

  // Subtle orbiting magma & metallic ember dust around cutaway
  const sparkCount = highRes ? 150 : 80;
  const sparkPositions = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const rad = 3.45 + Math.random() * 1.7;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    sparkPositions[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    sparkPositions[i * 3 + 1] = rad * Math.cos(ph);
    sparkPositions[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  geometries.push(sparkGeo);

  const sparkMat = new THREE.PointsMaterial({
    color: '#FBBF24',
    size: 0.042,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materialsToDispose.push(sparkMat);
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  root.add(sparks);

  const _targetPos = new THREE.Vector3();

  return {
    root,
    interactiveMeshes,
    innerLight,
    update(t, dt, selectedId, hoveredId, exploded) {
      const clampedDt = Math.min(dt, 0.05);
      const pulse = Math.sin(t * 1.9) * 0.12;

      if (outerCoreSurfaceMap) outerCoreSurfaceMap.offset.x = (t * 0.015) % 1;
      if (outerCoreSurfaceEmissive) outerCoreSurfaceEmissive.offset.x = (t * 0.015) % 1;

      coronaMesh.scale.setScalar(1 + Math.sin(t * 2.1) * 0.035);
      coronaMat.opacity =
        selectedId === 'inner-core'
          ? 0.36 + Math.sin(t * 2.1) * 0.06
          : 0.2 + Math.sin(t * 2.1) * 0.04;

      innerLight.intensity =
        (selectedId === 'inner-core' ? 6.4 : 4.5) + Math.sin(t * 2.0) * 0.45;

      sparks.rotation.y = t * 0.025;

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const isSelected = entry.id === selectedId;
        const isHovered = entry.id === hoveredId;

        const sepFactor = exploded ? 1.0 : isSelected ? 0.36 : isHovered ? 0.14 : 0;
        _targetPos.copy(entry.directionOut).multiplyScalar(sepFactor);
        entry.group.position.x = THREE.MathUtils.damp(
          entry.group.position.x,
          _targetPos.x,
          6.5,
          clampedDt
        );
        entry.group.position.y = THREE.MathUtils.damp(
          entry.group.position.y,
          _targetPos.y,
          6.5,
          clampedDt
        );
        entry.group.position.z = THREE.MathUtils.damp(
          entry.group.position.z,
          _targetPos.z,
          6.5,
          clampedDt
        );

        const targetScale = isSelected ? 1.022 : isHovered ? 1.01 : 1.0;
        const nextScale = THREE.MathUtils.damp(
          entry.group.scale.x,
          targetScale,
          7,
          clampedDt
        );
        entry.group.scale.setScalar(nextScale);

        const targetEmissive = isSelected
          ? entry.highlightEmissive + pulse
          : isHovered
            ? (entry.baseEmissive + entry.highlightEmissive) * 0.55
            : entry.baseEmissive + (entry.id === 'inner-core' ? pulse : 0);

        for (let m = 0; m < entry.materials.length; m++) {
          const mat = entry.materials[m];
          mat.emissiveIntensity = THREE.MathUtils.damp(
            mat.emissiveIntensity,
            targetEmissive,
            6.5,
            clampedDt
          );
        }
      }
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      textures.forEach((tex) => tex.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}
