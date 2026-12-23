import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AnimatePresence, motion } from 'motion/react';
import { Box, Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { SkyObject } from '../../data/skyData';
import { buildProceduralSkyObject } from '../../three/sky/proceduralSkyObjects';
import { assetPath } from '../../utils/assetPath';

interface SkyObjectModalProps {
  skyObject: SkyObject | null;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  webglAvailable: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}

function InteractiveSkyStage({
  skyObject,
  reducedMotion,
}: {
  skyObject: SkyObject;
  reducedMotion: boolean;
}) {
  const { gl, scene } = useThree();
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const resumeTimerRef = useRef<number | null>(null);

  const handle = useMemo(
    () => buildProceduralSkyObject(skyObject.modelType, skyObject.accentColor),
    [skyObject.modelType, skyObject.accentColor]
  );

  useEffect(() => {
    return () => {
      handle.dispose();
    };
  }, [handle]);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  useFrame((state) => {
    const t = reducedMotion ? 0.6 : state.clock.getElapsedTime();
    handle.update(t, 0.3);
  });

  return (
    <>
      <hemisphereLight args={['#BAE6FD', '#030712', 0.9]} />
      <directionalLight position={[4, 5, 4]} intensity={2.2} color="#FFFBEB" />
      <directionalLight position={[-3.5, -2, -3]} intensity={0.75} color="#38BDF8" />
      <pointLight
        position={[0, 1.5, 2.5]}
        intensity={2.0}
        color={skyObject.accentColor}
        distance={10}
      />

      <Sparkles
        count={reducedMotion ? 16 : 56}
        scale={[6, 5, 5]}
        size={2.1}
        speed={reducedMotion ? 0 : 0.32}
        color={skyObject.accentColor}
        opacity={0.5}
      />

      <group scale={1.26}>
        <primitive object={handle.group} />
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom
        enableDamping={!reducedMotion}
        dampingFactor={0.055}
        minDistance={1.9}
        maxDistance={6.2}
        rotateSpeed={0.72}
        zoomSpeed={0.8}
        autoRotate={autoRotate}
        autoRotateSpeed={0.65}
        onStart={() => {
          if (resumeTimerRef.current !== null) {
            window.clearTimeout(resumeTimerRef.current);
          }
          setAutoRotate(false);
        }}
        onEnd={() => {
          if (reducedMotion) return;
          resumeTimerRef.current = window.setTimeout(() => {
            setAutoRotate(true);
          }, 1800);
        }}
      />
    </>
  );
}

export function SkyObjectModal({
  skyObject,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  webglAvailable,
  isSoftwareGl,
  reducedMotion,
}: SkyObjectModalProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');

  useEffect(() => {
    setViewMode('photo');
  }, [skyObject?.id]);

  useEffect(() => {
    if (!skyObject) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [skyObject]);

  useEffect(() => {
    if (!skyObject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [skyObject, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {skyObject && (
        <motion.div
          key="sky-object-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${skyObject.name} Explorer`}
          className="fixed inset-0 z-50 flex flex-col bg-[#030712]/97 text-[#E6F1FF] overflow-y-auto lg:overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: `radial-gradient(circle at 34% 48%, ${skyObject.accentColor}20 0%, rgba(15, 23, 42, 0.42) 38%, rgba(3, 7, 18, 0.98) 76%)`,
            }}
          />

          {/* Top Bar */}
          <div className="relative z-20 flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-4 border-b border-white/10">
            <div className="flex items-center gap-4">
              <span className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#E6F1FF]/60 tabular-nums">
                PROFILE {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(totalCount).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline text-[#E6F1FF]/30" aria-hidden="true">
                ·
              </span>
              <span
                className="hidden sm:inline font-mono-tech text-xs tracking-[0.18em] uppercase"
                style={{ color: skyObject.accentColor }}
              >
                {skyObject.layerLabel}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {webglAvailable && (
                <button
                  type="button"
                  onClick={() => setViewMode((m) => (m === 'photo' ? '3d' : 'photo'))}
                  className="btn-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono-tech text-xs tracking-[0.14em] uppercase text-[#E6F1FF]/85 cursor-pointer"
                >
                  {viewMode === 'photo' ? (
                    <>
                      <Box className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>3D Schematic</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>Photograph</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close object explorer"
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#E6F1FF]/85 hover:text-[#E6F1FF] cursor-pointer"
              >
                <span className="hidden sm:inline">CLOSE</span>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Split Viewport */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
            <div className="relative lg:col-span-8 flex items-center justify-center p-5 sm:p-8 lg:p-10 min-h-[340px] sm:min-h-[430px] overflow-hidden">
              {viewMode === '3d' && webglAvailable ? (
                <div className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing rounded-3xl overflow-hidden border border-white/10 bg-[#020612]">
                  <Canvas
                    dpr={isSoftwareGl ? 1 : [1, 2]}
                    camera={{ position: [0.35, 0.25, 3.7], fov: 40 }}
                    gl={{
                      alpha: true,
                      antialias: !isSoftwareGl,
                      powerPreference: 'high-performance',
                      toneMapping: THREE.ACESFilmicToneMapping,
                      toneMappingExposure: 1.15,
                    }}
                  >
                    <InteractiveSkyStage
                      skyObject={skyObject}
                      reducedMotion={reducedMotion}
                    />
                  </Canvas>
                </div>
              ) : (
                <div className="relative w-full h-full max-h-[68vh] rounded-3xl overflow-hidden border border-white/12 bg-[#01040A] shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
                  <img
                    src={assetPath(skyObject.image)}
                    alt={skyObject.name}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, transparent 55%, rgba(2, 6, 18, 0.6) 100%)',
                    }}
                  />
                </div>
              )}
            </div>

            {/* Object Information Panel */}
            <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 bg-[#030712]/78 px-6 sm:px-8 py-7 sm:py-9 lg:overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <div
                    className="font-mono-tech text-xs tracking-[0.22em] uppercase"
                    style={{ color: skyObject.accentColor }}
                  >
                    {skyObject.category} · {skyObject.layerLabel}
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[0.04em] text-[#E6F1FF]">
                    {skyObject.name}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10">
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Altitude
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-medium tabular-nums text-[#E6F1FF]">
                      {skyObject.altitude}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Scale
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-medium tabular-nums text-[#E6F1FF]">
                      {skyObject.dimensions}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#E6F1FF]/82 leading-relaxed">
                  {skyObject.description}
                </p>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                  <div
                    className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                    style={{ color: skyObject.accentColor }}
                  >
                    Did You Know?
                  </div>
                  <p className="mt-2 text-sm text-[#E6F1FF]/85 leading-relaxed">
                    {skyObject.fact}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onPrev}
                  className="btn-secondary group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:text-[#E6F1FF] cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>PREVIOUS</span>
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  className="btn-secondary group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:text-[#E6F1FF] cursor-pointer whitespace-nowrap"
                >
                  <span>NEXT</span>
                  <ChevronRight className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
