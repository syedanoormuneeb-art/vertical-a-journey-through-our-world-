import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowDown, ArrowLeft, Layers, Waves } from 'lucide-react';
import {
  SKY_LAYERS,
  SKY_OBJECTS,
  type SkyLayerId,
  type SkyObject,
} from '../data/skyData';
import { BIRD_SPECIES, type BirdSpecies } from '../data/birdsData';
import {
  clamp,
  computeAnchoredValue,
  invertAnchoredScrollY,
  type ScrollAnchor,
} from '../utils/scrollAnchors';
import { SkyEnvironmentCanvas } from '../components/sky/SkyEnvironmentCanvas';
import { SkyHero } from '../components/sky/SkyHero';
import { AltitudeMeter } from '../components/sky/AltitudeMeter';
import { SkyLayerSection } from '../components/sky/SkyLayerSection';
import { SkyObjectShowcase } from '../components/sky/SkyObjectShowcase';
import { SkyObjectModal } from '../components/sky/SkyObjectModal';
import { BirdExplorerModal } from '../components/sky/BirdExplorerModal';
import { Footer } from '../components/Footer';

interface SkyPageProps {
  webglAvailable: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function SkyPage({
  webglAvailable,
  isSoftwareGl,
  isMobile,
  reducedMotion,
}: SkyPageProps) {
  const layerRefs = useRef<Record<SkyLayerId, HTMLElement | null>>({
    troposphere: null,
    stratosphere: null,
    mesosphere: null,
    thermosphere: null,
    'edge-of-space': null,
  });
  const karmanEndRef = useRef<HTMLDivElement | null>(null);

  const altitudeRef = useRef(0);
  const targetAltRef = useRef(0);
  const isDraggingMeterRef = useRef(false);
  const [altitudeState, setAltitudeState] = useState(0);
  const [activeObjectIndex, setActiveObjectIndex] = useState<number | null>(
    null
  );
  const [activeBirdIndex, setActiveBirdIndex] = useState<number | null>(null);

  const objectMap = useMemo(() => {
    const map = new Map<string, SkyObject>();
    SKY_OBJECTS.forEach((o) => map.set(o.id, o));
    return map;
  }, []);

  const creaturesByLayer = useMemo(() => {
    const grouped: Record<SkyLayerId, BirdSpecies[]> = {
      troposphere: [],
      stratosphere: [],
      mesosphere: [],
      thermosphere: [],
      'edge-of-space': [],
    };
    BIRD_SPECIES.forEach((species) => {
      grouped[species.layerId].push(species);
    });
    return grouped;
  }, []);

  const getSkyAnchors = useCallback((): ScrollAnchor[] | null => {
    const getTop = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top + window.scrollY : null;

    const yTrop = getTop(layerRefs.current.troposphere);
    const yStrat = getTop(layerRefs.current.stratosphere);
    const yMeso = getTop(layerRefs.current.mesosphere);
    const yTherm = getTop(layerRefs.current.thermosphere);
    const yEdge = getTop(layerRefs.current['edge-of-space']);
    const yEnd = getTop(karmanEndRef.current);

    if (
      yTrop === null ||
      yStrat === null ||
      yMeso === null ||
      yTherm === null ||
      yEdge === null ||
      yEnd === null
    ) {
      return null;
    }

    return [
      { y: yTrop, value: 0 },
      { y: yStrat, value: 12 },
      { y: yMeso, value: 50 },
      { y: yTherm, value: 85 },
      { y: yEdge, value: 98 },
      { y: yEnd, value: 100 },
    ];
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Monotonic piecewise linear mapping from layer tops -> 0..100 km
  useEffect(() => {
    const computeTargetAltitude = () => {
      if (isDraggingMeterRef.current) return;
      const anchors = getSkyAnchors();
      if (!anchors) return;
      const probeY = window.scrollY + window.innerHeight * 0.42;
      targetAltRef.current = computeAnchoredValue(probeY, anchors);
    };

    computeTargetAltitude();

    let rafId = 0;
    const smoothLoop = () => {
      if (!isDraggingMeterRef.current) {
        const current = altitudeRef.current;
        const target = targetAltRef.current;
        const diff = target - current;

        if (Math.abs(diff) > 0.02) {
          const next = reducedMotion ? target : current + diff * 0.14;
          altitudeRef.current = next;
          setAltitudeState(next);
        } else if (current !== target) {
          altitudeRef.current = target;
          setAltitudeState(target);
        }
      }
      rafId = requestAnimationFrame(smoothLoop);
    };

    const onScrollOrResize = () => computeTargetAltitude();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    rafId = requestAnimationFrame(smoothLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [getSkyAnchors, reducedMotion]);

  const handleScrubAltitude = useCallback(
    (nextKm: number, isDragging: boolean) => {
      const clamped = clamp(nextKm, 0, 100);
      isDraggingMeterRef.current = isDragging;
      targetAltRef.current = clamped;
      altitudeRef.current = clamped;
      setAltitudeState(clamped);

      const anchors = getSkyAnchors();
      if (anchors) {
        const targetScrollY = invertAnchoredScrollY(
          clamped,
          window.innerHeight,
          anchors
        );
        window.scrollTo({
          top: targetScrollY,
          behavior: 'instant' as ScrollBehavior,
        });
      }
    },
    [getSkyAnchors]
  );

  const activeLayer = useMemo(() => {
    for (let i = SKY_LAYERS.length - 1; i >= 0; i--) {
      if (altitudeState >= SKY_LAYERS[i].minKm) {
        return SKY_LAYERS[i];
      }
    }
    return SKY_LAYERS[0];
  }, [altitudeState]);

  const scrollToLayer = useCallback(
    (layerId: SkyLayerId) => {
      const target = layerRefs.current[layerId];
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion]
  );

  const handleOpenObject = useCallback((obj: SkyObject) => {
    const idx = SKY_OBJECTS.findIndex((o) => o.id === obj.id);
    if (idx !== -1) {
      setActiveObjectIndex(idx);
    }
  }, []);

  const handlePrevObject = useCallback(() => {
    setActiveObjectIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + SKY_OBJECTS.length) % SKY_OBJECTS.length;
    });
  }, []);

  const handleNextObject = useCallback(() => {
    setActiveObjectIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % SKY_OBJECTS.length;
    });
  }, []);

  const activeObject =
    activeObjectIndex !== null ? SKY_OBJECTS[activeObjectIndex] : null;

  const handleOpenBird = useCallback((bird: BirdSpecies) => {
    const idx = BIRD_SPECIES.findIndex((b) => b.id === bird.id);
    if (idx !== -1) {
      setActiveBirdIndex(idx);
    }
  }, []);

  const handlePrevBird = useCallback(() => {
    setActiveBirdIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + BIRD_SPECIES.length) % BIRD_SPECIES.length;
    });
  }, []);

  const handleNextBird = useCallback(() => {
    setActiveBirdIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % BIRD_SPECIES.length;
    });
  }, []);

  const activeBird =
    activeBirdIndex !== null ? BIRD_SPECIES[activeBirdIndex] : null;

  return (
    <div className="relative min-h-screen bg-[#030712] text-[#E6F1FF]">
      <SkyEnvironmentCanvas
        altitudeRef={altitudeRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      <AltitudeMeter
        altitude={altitudeState}
        activeLayerId={activeLayer.id}
        activeLayerName={activeLayer.name}
        accentColor={activeLayer.accentColor}
        onSelectLayer={scrollToLayer}
        onScrubAltitude={handleScrubAltitude}
      />

      <main className="relative z-10">
        <SkyHero
          onBeginAscent={() => scrollToLayer('troposphere')}
          onSelectObject={handleOpenObject}
          reducedMotion={reducedMotion}
        />

        {SKY_LAYERS.map((layer) => {
          const layerObjects = layer.featuredObjectIds
            .map((id) => objectMap.get(id))
            .filter((o): o is SkyObject => Boolean(o));

          return (
            <SkyLayerSection
              key={layer.id}
              layer={layer}
              objects={layerObjects}
              creatures={creaturesByLayer[layer.id]}
              selectedCreatureId={activeBird?.id ?? null}
              sectionRef={(el) => {
                layerRefs.current[layer.id] = el;
              }}
              onSelectObject={handleOpenObject}
              onSelectCreature={handleOpenBird}
              reducedMotion={reducedMotion}
            />
          );
        })}

        {/* Unified 5-Object Interactive Explorer */}
        <div ref={karmanEndRef}>
          <SkyObjectShowcase
            onSelectObject={handleOpenObject}
            selectedObjectId={activeObject?.id ?? null}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Cinematic Page Ending — Curved Earth & Atmosphere */}
        <section
          aria-label="Edge of Space Finale"
          className="relative py-32 sm:py-44 border-t border-white/10 overflow-hidden"
        >
          {/* Curved Earth Horizon Arc with Luminous Thin Blue Atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[62vw] sm:-bottom-[66vw] left-1/2 -translate-x-1/2 w-[170vw] h-[75vw] rounded-[100%]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(0, 229, 255, 0.42) 0%, rgba(14, 116, 144, 0.45) 8%, rgba(11, 31, 51, 0.85) 22%, rgba(2, 6, 18, 0.98) 50%)',
              boxShadow:
                '0 -18px 90px rgba(0, 229, 255, 0.35), 0 -4px 25px rgba(167, 139, 250, 0.25)',
              borderTop: '2px solid rgba(186, 230, 253, 0.78)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <p className="font-mono-tech text-xs tracking-[0.26em] uppercase text-[#FDE68A]">
                100.0 km · Kármán Boundary
              </p>

              <h2 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[0.06em] text-[#E6F1FF] leading-tight">
                YOU&apos;VE REACHED THE EDGE OF SPACE.
              </h2>

              <p className="mt-5 text-base sm:text-lg text-[#E6F1FF]/80 leading-relaxed">
                Below stretches a thin luminous ribbon of air sheltering every ocean, forest, and life on Earth. Above opens the infinite dark.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/ocean"
                  className="cta-luminous group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF] whitespace-nowrap"
                >
                  <Waves className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:scale-110" />
                  <span>OCEAN — GO DEEP</span>
                </Link>

                <Link
                  to="/core"
                  className="btn-interactive group inline-flex items-center gap-2.5 rounded-xl border border-[#FF6B6B]/45 bg-[#FF6B6B]/10 px-6 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF] hover:border-[#FF6B6B] whitespace-nowrap"
                >
                  <Layers className="w-4 h-4 text-[#FF6B6B] transition-transform duration-200 group-hover:scale-110" />
                  <span>CORE — DIG DOWN</span>
                </Link>

                <Link
                  to="/"
                  className="btn-secondary group inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/80 hover:text-[#E6F1FF] whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>EARTH PORTAL</span>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({
                      top: 0,
                      behavior: reducedMotion ? 'auto' : 'smooth',
                    })
                  }
                  className="btn-secondary group inline-flex items-center gap-2 rounded-xl px-4 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/70 hover:text-[#E6F1FF] cursor-pointer whitespace-nowrap"
                >
                  <ArrowDown className="w-4 h-4 rotate-180 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span>GROUND</span>
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />

      <SkyObjectModal
        skyObject={activeObject}
        currentIndex={activeObjectIndex ?? 0}
        totalCount={SKY_OBJECTS.length}
        onClose={() => setActiveObjectIndex(null)}
        onPrev={handlePrevObject}
        onNext={handleNextObject}
        webglAvailable={webglAvailable}
        isSoftwareGl={isSoftwareGl}
        reducedMotion={reducedMotion}
      />

      <BirdExplorerModal
        bird={activeBird}
        currentIndex={activeBirdIndex ?? 0}
        totalCount={BIRD_SPECIES.length}
        onClose={() => setActiveBirdIndex(null)}
        onPrev={handlePrevBird}
        onNext={handleNextBird}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
