import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AnimatePresence, motion } from 'motion/react';
import { Expand, RotateCcw } from 'lucide-react';
import { CORE_LAYERS, type CoreLayerId } from '../../data/coreData';
import {
  createProceduralEarthCutaway,
  type EarthCutawayHandle,
} from '../../three/core/proceduralEarthCutaway';
import { assetPath } from '../../utils/assetPath';

interface EarthCutawayExplorerProps {
  selectedLayerId: CoreLayerId;
  onSelectLayer: (id: CoreLayerId) => void;
  webglAvailable: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(5.35, 2.75, 5.45);

export function EarthCutawayExplorer({
  selectedLayerId,
  onSelectLayer,
  webglAvailable,
  isSoftwareGl,
  isMobile,
  reducedMotion,
}: EarthCutawayExplorerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<CoreLayerId>(selectedLayerId);
  const hoveredRef = useRef<CoreLayerId | null>(null);
  const explodedRef = useRef(false);
  const resetCamFlagRef = useRef(false);

  const [hoveredId, setHoveredId] = useState<CoreLayerId | null>(null);
  const [exploded, setExploded] = useState(false);

  selectedRef.current = selectedLayerId;
  hoveredRef.current = hoveredId;
  explodedRef.current = exploded;

  const activeLayer = useMemo(
    () => CORE_LAYERS.find((l) => l.id === selectedLayerId) ?? CORE_LAYERS[0],
    [selectedLayerId]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglAvailable) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 540;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.copy(DEFAULT_CAMERA_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight('#D8E6FF', '#2C140A', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFEAD5', 2.0);
    keyLight.position.set(7.5, 6.2, 7.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#F97316', 1.2);
    rimLight.position.set(-7.0, -3.5, -6.0);
    scene.add(rimLight);

    const cutaway: EarthCutawayHandle = createProceduralEarthCutaway(!isMobile);
    scene.add(cutaway.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 11.8;
    controls.autoRotate = !reducedMotion && !isSoftwareGl;
    controls.autoRotateSpeed = 0.35;

    let userInteracting = false;
    const onControlStart = () => {
      userInteracting = true;
      controls.autoRotate = false;
      resetCamFlagRef.current = false;
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(cutaway.interactiveMeshes, false);
      const hitLayer = (hits[0]?.object.userData.layerId as CoreLayerId | undefined) ?? null;

      if (hitLayer !== hoveredRef.current) {
        setHoveredId(hitLayer);
      }
      renderer.domElement.style.cursor = hitLayer ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;

      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(cutaway.interactiveMeshes, false);
      const hitLayer = hits[0]?.object.userData.layerId as CoreLayerId | undefined;
      if (hitLayer) {
        onSelectLayer(hitLayer);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (resetCamFlagRef.current && !userInteracting) {
        camera.position.lerp(DEFAULT_CAMERA_POS, Math.min(1, dt * 5));
        controls.target.set(0, 0, 0);
        if (camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.03) {
          camera.position.copy(DEFAULT_CAMERA_POS);
          resetCamFlagRef.current = false;
        }
      }

      cutaway.update(
        t,
        dt,
        selectedRef.current,
        hoveredRef.current,
        explodedRef.current
      );

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      cutaway.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable, isSoftwareGl, isMobile, reducedMotion, onSelectLayer]);

  const handleResetView = () => {
    resetCamFlagRef.current = true;
    setExploded(false);
  };

  return (
    <section
      id="earth-cutaway"
      aria-labelledby="earth-cutaway-heading"
      className="relative py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <div className="max-w-2xl mb-10">
          <p className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#F59E0B]">
            Interactive Planetary Cross-Section
          </p>
          <h2
            id="earth-cutaway-heading"
            className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]"
          >
            INSIDE PLANET EARTH
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#E6F1FF]/74 leading-relaxed">
            Orbit freely and click any shell directly to isolate Earth’s five layers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive 3D Cutaway Viewport */}
          <div className="lg:col-span-7 relative min-h-[440px] sm:min-h-[560px] rounded-3xl border border-white/12 bg-[#070506]/90 overflow-hidden shadow-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${activeLayer.glowColor} 0%, transparent 66%)`,
                opacity: 0.35,
              }}
            />

            {webglAvailable ? (
              <div
                ref={mountRef}
                data-cursor="inspect"
                className="relative z-10 w-full h-[440px] sm:h-[560px]"
                aria-label="Interactive 3D Earth Cutaway Canvas"
              />
            ) : (
              <div className="relative z-10 w-full h-[440px] sm:h-[560px] flex flex-col items-center justify-center p-8 text-center">
                <img
                  src={assetPath('assets/earth/earth_fallback.jpg')}
                  alt="Planet Earth interior reference"
                  className="w-60 h-60 rounded-full object-cover opacity-80 shadow-[0_0_50px_rgba(245,158,11,0.35)]"
                />
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {CORE_LAYERS.map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => onSelectLayer(layer.id)}
                      className="rounded-lg border border-white/15 px-3 py-1.5 font-mono-tech text-[11px] uppercase cursor-pointer"
                      style={{
                        borderColor:
                          layer.id === selectedLayerId ? layer.accentColor : undefined,
                        color:
                          layer.id === selectedLayerId ? layer.accentColor : '#E6F1FF',
                      }}
                    >
                      {layer.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Minimal Viewport Controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-xl border border-white/15 bg-[#090707]/90 px-3 py-2">
              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                className={`btn-interactive inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono-tech text-[11px] tracking-wider uppercase cursor-pointer whitespace-nowrap ${
                  exploded
                    ? 'bg-[#EA580C]/35 text-[#FEF08A] border border-[#F59E0B]/60'
                    : 'text-[#E6F1FF]/80 hover:text-[#E6F1FF] hover:bg-white/10'
                }`}
              >
                <Expand className="w-3.5 h-3.5" />
                <span>{exploded ? 'Assemble' : 'Separate Shells'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetView}
                className="btn-interactive group inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono-tech text-[11px] tracking-wider uppercase text-[#E6F1FF]/80 hover:text-[#E6F1FF] hover:bg-white/10 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-45" />
                <span>Reset View</span>
              </button>
            </div>
          </div>

          {/* Concise Layer Telemetry Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl glass-surface p-6 sm:p-7">
            <div>
              <div
                role="tablist"
                aria-label="Earth internal layers"
                className="flex flex-wrap gap-1.5 pb-5 border-b border-white/10"
              >
                {CORE_LAYERS.map((layer) => {
                  const isActive = layer.id === selectedLayerId;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectLayer(layer.id)}
                      className={`btn-interactive rounded-lg px-3 py-1.5 font-display text-[11px] font-semibold tracking-[0.12em] uppercase cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-[#030712] shadow-md'
                          : 'border border-white/12 bg-black/25 text-[#E6F1FF]/75 hover:border-white/30 hover:text-[#E6F1FF]'
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: layer.accentColor,
                              boxShadow: `0 0 18px ${layer.glowColor}`,
                            }
                          : undefined
                      }
                    >
                      {layer.name}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLayer.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <div
                      className="font-mono-tech text-[11px] uppercase tracking-[0.2em]"
                      style={{ color: activeLayer.accentColor }}
                    >
                      {activeLayer.depthRange}
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                      {activeLayer.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#E6F1FF]/86 leading-relaxed">
                      {activeLayer.subtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3">
                      <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E6F1FF]/55">
                        Thickness
                      </div>
                      <div className="mt-1 text-sm font-medium text-[#E6F1FF] tabular-nums">
                        {activeLayer.thickness}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3">
                      <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E6F1FF]/55">
                        Estimated Temp.
                      </div>
                      <div
                        className="mt-1 text-sm font-medium tabular-nums"
                        style={{ color: activeLayer.accentColor }}
                      >
                        {activeLayer.temperatureEst}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 sm:col-span-2">
                      <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E6F1FF]/55">
                        State &amp; Composition
                      </div>
                      <div className="mt-1 text-sm font-medium text-[#E6F1FF]">
                        {activeLayer.physicalState}
                      </div>
                      <div className="mt-0.5 text-xs text-[#E6F1FF]/65">
                        {activeLayer.composition}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/25 px-4 py-3.5">
                    <div
                      className="font-mono-tech text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: activeLayer.accentColor }}
                    >
                      Did You Know?
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#E6F1FF]/82 leading-relaxed">
                      {activeLayer.didYouKnow}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-tech text-[#E6F1FF]/55">
              <span>Drag to rotate · Scroll to zoom</span>
              <span>Click shell to focus</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
