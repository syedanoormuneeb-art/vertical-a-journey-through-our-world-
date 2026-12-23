import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { EarthTextureBundle } from './earthTextures';
import { EARTH_RADIUS, EarthGlobe } from './EarthGlobe';
import { HOTSPOTS, Hotspots, type HotspotConfig } from './Hotspots';
import { FloatingObjects } from './FloatingObjects';
import { ClickBurstManager, type BurstRequest } from './ClickBurstEffect';
import { SUN_DIRECTION } from './geoUtils';

interface EarthSceneProps {
  textures: EarthTextureBundle;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onNavigateDestination: (route: string) => void;
  onHoverHotspot?: (hotspot: HotspotConfig | null) => void;
  onSceneReady: () => void;
  onContextLost: () => void;
}

const BURST_COLORS = ['#00E5FF', '#7C3AED', '#FF6B6B', '#E6F1FF'];

function AtmosphericDust({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = EARTH_RADIUS + 0.8 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.012;
    pointsRef.current.rotation.x = Math.sin(t * 0.07) * 0.025;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#93C5FD"
        size={0.024}
        transparent
        opacity={0.38}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

interface SceneRigProps {
  textures: EarthTextureBundle;
  isMobile: boolean;
  reducedMotion: boolean;
  hoveredId: HotspotConfig['id'] | null;
  labelRefs: MutableRefObject<Record<HotspotConfig['id'], HTMLButtonElement | null>>;
  onNavigateDestination: (route: string) => void;
  onHoverHotspot?: (hotspot: HotspotConfig | null) => void;
  onSceneReady: () => void;
  burstRequests: BurstRequest[];
  onBurstFinished: (id: number) => void;
}

function SceneRig({
  textures,
  isMobile,
  reducedMotion,
  hoveredId,
  labelRefs,
  onNavigateDestination,
  onHoverHotspot,
  onSceneReady,
  burstRequests,
  onBurstFinished,
}: SceneRigProps) {
  const { gl, scene, camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const parallaxGroupRef = useRef<THREE.Group>(null);
  const pointerNdc = useRef({ x: 0, y: 0 });
  const isInteractingRef = useRef(false);
  const isHoveringHotspotRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(!reducedMotion);

  const flightRef = useRef<{
    active: boolean;
    targetCamPos: THREE.Vector3;
    route: string;
    elapsed: number;
  } | null>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    onSceneReady();

    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene, onSceneReady]);

  // Position Earth prominently right-of-center on desktop so it fills 55-70% of the hero frame
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (size.width >= 1024) {
      cam.setViewOffset(
        size.width,
        size.height,
        -size.width * 0.16,
        0,
        size.width,
        size.height
      );
    } else {
      cam.setViewOffset(
        size.width,
        size.height,
        0,
        -size.height * 0.12,
        size.width,
        size.height
      );
    }
    cam.updateProjectionMatrix();

    return () => {
      cam.clearViewOffset();
    };
  }, [camera, size.width, size.height]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerNdc.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const handleControlsStart = useCallback(() => {
    isInteractingRef.current = true;
    flightRef.current = null;
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setAutoRotateEnabled(false);
  }, []);

  const handleControlsEnd = useCallback(() => {
    isInteractingRef.current = false;
    if (reducedMotion) return;
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      if (!isInteractingRef.current && !isHoveringHotspotRef.current) {
        setAutoRotateEnabled(true);
      }
    }, 2000);
  }, [reducedMotion]);

  const handleHotspotHover = useCallback(
    (spot: HotspotConfig | null) => {
      const hovered = Boolean(spot);
      isHoveringHotspotRef.current = hovered;
      onHoverHotspot?.(spot);
      if (hovered) {
        setAutoRotateEnabled(false);
      } else if (!isInteractingRef.current && !reducedMotion) {
        setAutoRotateEnabled(true);
      }
    },
    [onHoverHotspot, reducedMotion]
  );

  const handleSelectHotspot = useCallback(
    (worldPos: THREE.Vector3, route: string) => {
      if (reducedMotion) {
        onNavigateDestination(route);
        return;
      }
      const dir = worldPos.clone().normalize();
      const targetCamPos = dir.multiplyScalar(3.95);
      flightRef.current = {
        active: true,
        targetCamPos,
        route,
        elapsed: 0,
      };
      setAutoRotateEnabled(false);
    },
    [onNavigateDestination, reducedMotion]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!reducedMotion && parallaxGroupRef.current) {
      const targetRx = -pointerNdc.current.y * 0.04;
      const targetRy = pointerNdc.current.x * 0.05;
      parallaxGroupRef.current.rotation.x = THREE.MathUtils.damp(
        parallaxGroupRef.current.rotation.x,
        targetRx,
        3.5,
        dt
      );
      parallaxGroupRef.current.rotation.y = THREE.MathUtils.damp(
        parallaxGroupRef.current.rotation.y,
        targetRy,
        3.5,
        dt
      );
    }

    const flight = flightRef.current;
    if (flight && flight.active) {
      flight.elapsed += dt;
      camera.position.lerp(flight.targetCamPos, 1 - Math.exp(-5.5 * dt));
      if (controlsRef.current) {
        controlsRef.current.update();
      }
      if (
        flight.elapsed >= 0.55 ||
        camera.position.distanceTo(flight.targetCamPos) < 0.24
      ) {
        const dest = flight.route;
        flight.active = false;
        flightRef.current = null;
        onNavigateDestination(dest);
      }
    }
  });

  const dustCount = isMobile ? 90 : 210;

  return (
    <>
      <color attach="background" args={['#030712']} />

      {/* Natural Sunlit Planetarium Lighting */}
      <hemisphereLight args={['#7DD3FC', '#050B18', 0.36]} />
      <directionalLight
        position={[
          SUN_DIRECTION.x * 14,
          SUN_DIRECTION.y * 14,
          SUN_DIRECTION.z * 14,
        ]}
        intensity={2.9}
        color="#FFF9F2"
      />
      <directionalLight
        position={[-8, -3, -6]}
        intensity={0.35}
        color="#1D4ED8"
      />

      <Stars
        radius={70}
        depth={45}
        count={isMobile ? 1400 : 3400}
        factor={3.1}
        saturation={0.2}
        fade
        speed={reducedMotion ? 0 : 0.35}
      />

      <group ref={parallaxGroupRef}>
        <AtmosphericDust count={dustCount} reducedMotion={reducedMotion} />

        <EarthGlobe textures={textures} reducedMotion={reducedMotion}>
          <Hotspots
            reducedMotion={reducedMotion}
            hoveredId={hoveredId}
            labelRefs={labelRefs}
            onSelect={handleSelectHotspot}
            onHoverChange={handleHotspotHover}
          />
        </EarthGlobe>

        <FloatingObjects reducedMotion={reducedMotion} planetRadius={EARTH_RADIUS} />
      </group>

      <ClickBurstManager
        requests={burstRequests}
        onBurstFinished={onBurstFinished}
        reducedMotion={reducedMotion}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom
        enableDamping={!reducedMotion}
        dampingFactor={0.055}
        minDistance={3.65}
        maxDistance={8.4}
        rotateSpeed={0.58}
        zoomSpeed={0.75}
        autoRotate={autoRotateEnabled}
        autoRotateSpeed={0.36}
        onStart={handleControlsStart}
        onEnd={handleControlsEnd}
      />
    </>
  );
}

export default function EarthScene({
  textures,
  isSoftwareGl,
  isMobile,
  reducedMotion,
  onNavigateDestination,
  onHoverHotspot,
  onSceneReady,
  onContextLost,
}: EarthSceneProps) {
  const [burstRequests, setBurstRequests] = useState<BurstRequest[]>([]);
  const [hoveredSpotId, setHoveredSpotId] = useState<HotspotConfig['id'] | null>(null);
  const burstIdRef = useRef(1);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<HotspotConfig['id'], HTMLButtonElement | null>>({
    ocean: null,
    sky: null,
    core: null,
  });

  const handleBurstFinished = useCallback((id: number) => {
    setBurstRequests((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleHoverChange = useCallback(
    (spot: HotspotConfig | null) => {
      setHoveredSpotId(spot?.id ?? null);
      onHoverHotspot?.(spot);
    },
    [onHoverHotspot]
  );

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerMissed = useCallback((e: MouseEvent) => {
    const down = pointerDownPosRef.current;
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist > 6) return;
    }
    const cam = cameraRef.current;
    const container = containerRef.current;
    if (!cam || !container) return;

    const rect = container.getBoundingClientRect();
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), cam);

    const camForward = new THREE.Vector3();
    cam.getWorldDirection(camForward);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      camForward.clone().negate(),
      new THREE.Vector3(0, 0, 0)
    );
    const hitPoint = new THREE.Vector3();
    const intersected = raycaster.ray.intersectPlane(plane, hitPoint);
    if (!intersected) return;

    const id = burstIdRef.current++;
    const color = BURST_COLORS[id % BURST_COLORS.length];

    setBurstRequests((prev) => [
      ...prev.slice(-6),
      {
        id,
        point: hitPoint,
        normal: camForward.clone().negate(),
        color,
      },
    ]);
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      className="relative w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{
          position: [0.3, 0.45, isMobile ? 6.6 : 5.25],
          fov: 42,
          near: 0.1,
          far: 180,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ camera, gl }) => {
          cameraRef.current = camera;
          gl.domElement.addEventListener(
            'webglcontextlost',
            (ev) => {
              ev.preventDefault();
              onContextLost();
            },
            false
          );
        }}
        onPointerMissed={handlePointerMissed}
      >
        <SceneRig
          textures={textures}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          hoveredId={hoveredSpotId}
          labelRefs={labelRefs}
          onNavigateDestination={onNavigateDestination}
          onHoverHotspot={handleHoverChange}
          onSceneReady={onSceneReady}
          burstRequests={burstRequests}
          onBurstFinished={handleBurstFinished}
        />
      </Canvas>

      {/* Screen-Projected Beacon Labels (single React root, zero synchronous nested root unmount) */}
      <div
        aria-hidden={false}
        className="pointer-events-none absolute inset-0 overflow-hidden z-10"
      >
        {HOTSPOTS.map((spot) => {
          const isHovered = hoveredSpotId === spot.id;
          return (
            <button
              key={spot.id}
              ref={(el) => {
                labelRefs.current[spot.id] = el;
              }}
              type="button"
              onMouseEnter={() => handleHoverChange(spot)}
              onMouseLeave={() => handleHoverChange(null)}
              onClick={() => onNavigateDestination(spot.route)}
              style={{ opacity: 0, left: 0, top: 0, pointerEvents: 'none' }}
              className={`absolute select-none whitespace-nowrap rounded-lg px-3 py-1.5 text-left transition-[opacity,box-shadow,background-color,border-color] duration-200 cursor-pointer ${
                isHovered
                  ? 'glass-surface shadow-2xl'
                  : 'bg-[#030712]/78 border border-white/15'
              }`}
            >
              <div className={`transition-transform duration-200 ${isHovered ? 'scale-[1.03]' : ''}`}>
                <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: spot.color,
                    boxShadow: `0 0 8px ${spot.color}`,
                  }}
                />
                <span
                  className="font-mono-tech text-[10px] tracking-[0.2em] uppercase font-medium"
                  style={{ color: spot.color }}
                >
                  {spot.title}
                </span>
              </div>
              {isHovered && (
                <div className="mt-1 flex items-center justify-between gap-4 border-t border-white/10 pt-1">
                  <span className="font-display text-xs font-semibold tracking-[0.14em] text-[#E6F1FF]">
                    {spot.action} →
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#E6F1FF]/55">
                    {spot.metric}
                  </span>
                </div>
              )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
