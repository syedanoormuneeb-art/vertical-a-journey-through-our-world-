import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUp, Compass, Waves } from 'lucide-react';
import { CORE_LAYERS, type CoreLayerId } from '../data/coreData';
import {
  WILDLIFE_SPECIES,
  type WildlifeSpecies,
} from '../data/wildlifeData';
import {
  UNDERGROUND_ORGANISMS,
  UNDERGROUND_ZONES,
  type UndergroundOrganism,
  type UndergroundZoneId,
} from '../data/undergroundLifeData';
import {
  clamp,
  computeAnchoredValue,
  invertAnchoredScrollY,
  type ScrollAnchor,
} from '../utils/scrollAnchors';
import { CoreEnvironmentCanvas } from '../components/core/CoreEnvironmentCanvas';
import { CoreDepthMeter } from '../components/core/CoreDepthMeter';
import { CoreHero } from '../components/core/CoreHero';
import { CoreSurfaceBiosphereSection } from '../components/core/CoreSurfaceBiosphereSection';
import { CoreUndergroundZoneSection } from '../components/core/CoreUndergroundZoneSection';
import { CoreLayerSection } from '../components/core/CoreLayerSection';
import { EarthCutawayExplorer } from '../components/core/EarthCutawayExplorer';
import { WildlifeExplorerModal } from '../components/core/WildlifeExplorerModal';
import { UndergroundLifeModal } from '../components/core/UndergroundLifeModal';
import { Footer } from '../components/Footer';

interface CorePageProps {
  webglAvailable: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function CorePage({
  webglAvailable,
  isSoftwareGl,
  isMobile,
  reducedMotion,
}: CorePageProps) {
  const surfaceRef = useRef<HTMLElement | null>(null);
  const undergroundRefs = useRef<Record<UndergroundZoneId, HTMLElement | null>>({
    'soil-shallow-crust': null,
    'deep-crust': null,
  });
  const layerRefs = useRef<Record<CoreLayerId, HTMLElement | null>>({
    crust: null,
    'upper-mantle': null,
    'lower-mantle': null,
    'outer-core': null,
    'inner-core': null,
  });
  const cutawaySectionRef = useRef<HTMLDivElement | null>(null);

  const depthRef = useRef(0);
  const targetDepthRef = useRef(0);
  const isDraggingMeterRef = useRef(false);
  const [depthState, setDepthState] = useState(0);
  const [selectedCutawayLayer, setSelectedCutawayLayer] =
    useState<CoreLayerId>('inner-core');
  const [activeWildlifeIndex, setActiveWildlifeIndex] = useState<number | null>(
    null
  );
  const [activeOrganismIndex, setActiveOrganismIndex] = useState<number | null>(
    null
  );

  const organismsByZone = useMemo(() => {
    const grouped: Record<UndergroundZoneId, UndergroundOrganism[]> = {
      'soil-shallow-crust': [],
      'deep-crust': [],
    };
    UNDERGROUND_ORGANISMS.forEach((item) => {
      grouped[item.zoneId].push(item);
    });
    return grouped;
  }, []);

  const getCoreAnchors = useCallback((): ScrollAnchor[] | null => {
    const getTop = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top + window.scrollY : null;

    const ySurface = getTop(surfaceRef.current);
    const ySoil = getTop(undergroundRefs.current['soil-shallow-crust']);
    const yDeepCrust = getTop(undergroundRefs.current['deep-crust']);
    const yCrust = getTop(layerRefs.current.crust);
    const yUpper = getTop(layerRefs.current['upper-mantle']);
    const yLower = getTop(layerRefs.current['lower-mantle']);
    const yOuter = getTop(layerRefs.current['outer-core']);
    const yInner = getTop(layerRefs.current['inner-core']);
    const yEnd = getTop(cutawaySectionRef.current);

    if (
      ySurface === null ||
      ySoil === null ||
      yDeepCrust === null ||
      yCrust === null ||
      yUpper === null ||
      yLower === null ||
      yOuter === null ||
      yInner === null ||
      yEnd === null
    ) {
      return null;
    }

    return [
      { y: ySurface, value: 0 },
      { y: ySoil, value: 1 },
      { y: yDeepCrust, value: 5 },
      { y: yCrust, value: 18 },
      { y: yUpper, value: 70 },
      { y: yLower, value: 660 },
      { y: yOuter, value: 2890 },
      { y: yInner, value: 5150 },
      { y: yEnd, value: 6371 },
    ];
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Monotonic piecewise linear mapping from vertical surface & subsurface tops -> 0..6,371 km
  useEffect(() => {
    const computeTargetDepth = () => {
      if (isDraggingMeterRef.current) return;
      const anchors = getCoreAnchors();
      if (!anchors) return;
      const probeY = window.scrollY + window.innerHeight * 0.42;
      targetDepthRef.current = computeAnchoredValue(probeY, anchors);
    };

    computeTargetDepth();

    let rafId = 0;
    const smoothLoop = () => {
      if (!isDraggingMeterRef.current) {
        const current = depthRef.current;
        const target = targetDepthRef.current;
        const diff = target - current;

        if (Math.abs(diff) > 0.5) {
          const next = reducedMotion ? target : current + diff * 0.14;
          depthRef.current = next;
          setDepthState(next);
        } else if (current !== target) {
          depthRef.current = target;
          setDepthState(target);
        }
      }
      rafId = requestAnimationFrame(smoothLoop);
    };

    const onScrollOrResize = () => computeTargetDepth();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    rafId = requestAnimationFrame(smoothLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [getCoreAnchors, reducedMotion]);

  const handleScrubDepth = useCallback(
    (nextKm: number, isDragging: boolean) => {
      const clamped = clamp(nextKm, 0, 6371);
      isDraggingMeterRef.current = isDragging;
      targetDepthRef.current = clamped;
      depthRef.current = clamped;
      setDepthState(clamped);

      const anchors = getCoreAnchors();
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
    [getCoreAnchors]
  );

  const activeLayer = useMemo(() => {
    for (let i = CORE_LAYERS.length - 1; i >= 0; i--) {
      if (depthState >= CORE_LAYERS[i].minKm) {
        return CORE_LAYERS[i];
      }
    }
    return CORE_LAYERS[0];
  }, [depthState]);

  const activeZoneLabel = useMemo(() => {
    if (depthState < 0.8) return 'SURFACE BIOSPHERE';
    if (depthState < 5) return 'SOIL & SHALLOW CRUST';
    if (depthState < 70) return 'DEEP CRUST';
    return activeLayer.name;
  }, [depthState, activeLayer.name]);

  const scrollToLayer = useCallback(
    (layerId: CoreLayerId) => {
      const target =
        layerId === 'crust' ? surfaceRef.current : layerRefs.current[layerId];
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion]
  );

  const jumpToCutaway = useCallback(
    (layerId?: CoreLayerId) => {
      if (layerId) {
        setSelectedCutawayLayer(layerId);
      }
      cutawaySectionRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion]
  );

  const handleOpenWildlife = useCallback((species: WildlifeSpecies) => {
    const idx = WILDLIFE_SPECIES.findIndex((s) => s.id === species.id);
    if (idx !== -1) {
      setActiveWildlifeIndex(idx);
    }
  }, []);

  const handlePrevWildlife = useCallback(() => {
    setActiveWildlifeIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + WILDLIFE_SPECIES.length) % WILDLIFE_SPECIES.length;
    });
  }, []);

  const handleNextWildlife = useCallback(() => {
    setActiveWildlifeIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % WILDLIFE_SPECIES.length;
    });
  }, []);

  const activeWildlife =
    activeWildlifeIndex !== null ? WILDLIFE_SPECIES[activeWildlifeIndex] : null;

  const handleOpenOrganism = useCallback((organism: UndergroundOrganism) => {
    const idx = UNDERGROUND_ORGANISMS.findIndex((o) => o.id === organism.id);
    if (idx !== -1) {
      setActiveOrganismIndex(idx);
    }
  }, []);

  const handlePrevOrganism = useCallback(() => {
    setActiveOrganismIndex((prev) => {
      if (prev === null) return null;
      return (
        (prev - 1 + UNDERGROUND_ORGANISMS.length) %
        UNDERGROUND_ORGANISMS.length
      );
    });
  }, []);

  const handleNextOrganism = useCallback(() => {
    setActiveOrganismIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % UNDERGROUND_ORGANISMS.length;
    });
  }, []);

  const activeOrganism =
    activeOrganismIndex !== null
      ? UNDERGROUND_ORGANISMS[activeOrganismIndex]
      : null;

  return (
    <div className="relative min-h-screen bg-[#030712] text-[#E6F1FF]">
      <CoreEnvironmentCanvas
        depthRef={depthRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      <CoreDepthMeter
        depth={depthState}
        activeLayerId={activeLayer.id}
        activeLayerName={activeZoneLabel}
        accentColor={activeLayer.accentColor}
        onSelectLayer={scrollToLayer}
        onScrubDepth={handleScrubDepth}
      />

      <main className="relative z-10">
        <CoreHero
          onBeginDescent={() =>
            surfaceRef.current?.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
              block: 'start',
            })
          }
          onJumpToCutaway={() => jumpToCutaway()}
          reducedMotion={reducedMotion}
        />

        {/* 0 km — Earth's Surface Biosphere (10 Terrestrial Wildlife Icons) */}
        <CoreSurfaceBiosphereSection
          sectionRef={(el) => {
            surfaceRef.current = el;
          }}
          onSelectSpecies={handleOpenWildlife}
          selectedSpeciesId={activeWildlife?.id ?? null}
          reducedMotion={reducedMotion}
        />

        {/* 0 – ~5 km — Soil & Shallow Crust Organisms */}
        <CoreUndergroundZoneSection
          zone={UNDERGROUND_ZONES['soil-shallow-crust']}
          organisms={organismsByZone['soil-shallow-crust']}
          sectionRef={(el) => {
            undergroundRefs.current['soil-shallow-crust'] = el;
          }}
          onSelectOrganism={handleOpenOrganism}
          selectedOrganismId={activeOrganism?.id ?? null}
          reducedMotion={reducedMotion}
        />

        {/* ~0.5 – ~70 km Crust — Deep Subsurface Microorganisms, Bacteria, Archaea & Biofilms */}
        <CoreUndergroundZoneSection
          zone={UNDERGROUND_ZONES['deep-crust']}
          organisms={organismsByZone['deep-crust']}
          sectionRef={(el) => {
            undergroundRefs.current['deep-crust'] = el;
          }}
          onSelectOrganism={handleOpenOrganism}
          selectedOrganismId={activeOrganism?.id ?? null}
          reducedMotion={reducedMotion}
        />

        {/* Five Geological Interior Layers (Crust, Upper/Lower Mantle, Outer/Inner Core) */}
        {CORE_LAYERS.map((layer) => (
          <CoreLayerSection
            key={layer.id}
            layer={layer}
            sectionRef={(el) => {
              layerRefs.current[layer.id] = el;
            }}
            onInspectCutaway={(id) => jumpToCutaway(id)}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Interactive 3D Earth Cutaway Centerpiece */}
        <div ref={cutawaySectionRef}>
          <EarthCutawayExplorer
            selectedLayerId={selectedCutawayLayer}
            onSelectLayer={setSelectedCutawayLayer}
            webglAvailable={webglAvailable}
            isSoftwareGl={isSoftwareGl}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Dramatic Finale — The Centre of Earth */}
        <section
          aria-label="Centre of Earth Finale"
          className="relative py-32 sm:py-44 border-t border-white/10 overflow-hidden"
        >
          {/* Radiant Pulsing Inner Core Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 74% 52%, rgba(254, 240, 138, 0.24) 0%, rgba(245, 158, 11, 0.14) 24%, rgba(180, 83, 9, 0.08) 46%, rgba(3, 7, 18, 0.94) 76%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 max-w-2xl"
            >
              <p className="font-mono-tech text-xs tracking-[0.26em] uppercase text-[#FEF08A]">
                6,371 km · Planetary Centre
              </p>

              <h2 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[0.06em] text-[#E6F1FF] leading-tight">
                YOU&apos;VE REACHED THE CENTRE OF EARTH.
              </h2>

              <p className="mt-5 text-base sm:text-lg text-[#E6F1FF]/85 leading-relaxed">
                One planet. Five layers. An extraordinary world beneath our feet.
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
                  to="/sky"
                  className="btn-interactive group inline-flex items-center gap-2.5 rounded-xl border border-[#7C3AED]/55 bg-[#7C3AED]/15 px-6 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF] hover:border-[#A78BFA] whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-[#A78BFA] transition-transform duration-300 group-hover:rotate-45" />
                  <span>SKY — LOOK UP</span>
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
                  <ArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span>SURFACE</span>
                </button>
              </div>
            </motion.div>

            {/* Glowing White-Hot Inner Core Visual */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  animate={
                    reducedMotion
                      ? undefined
                      : { scale: [0.96, 1.06, 0.96], opacity: [0.65, 0.95, 0.65] }
                  }
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(254, 240, 138, 0.42) 0%, rgba(245, 158, 11, 0.16) 48%, transparent 72%)',
                  }}
                />
                <motion.div
                  aria-hidden="true"
                  className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full"
                  animate={
                    reducedMotion
                      ? undefined
                      : { scale: [0.985, 1.02, 0.985] }
                  }
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background:
                      'radial-gradient(circle at 38% 36%, #FFFFFF 0%, #FEF9C3 26%, #FDE047 56%, #F59E0B 82%, #B45309 100%)',
                    boxShadow:
                      '0 0 65px rgba(254, 240, 138, 0.65), 0 0 120px rgba(245, 158, 11, 0.42)',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <WildlifeExplorerModal
        species={activeWildlife}
        currentIndex={activeWildlifeIndex ?? 0}
        totalCount={WILDLIFE_SPECIES.length}
        onClose={() => setActiveWildlifeIndex(null)}
        onPrev={handlePrevWildlife}
        onNext={handleNextWildlife}
        reducedMotion={reducedMotion}
      />

      <UndergroundLifeModal
        organism={activeOrganism}
        currentIndex={activeOrganismIndex ?? 0}
        totalCount={UNDERGROUND_ORGANISMS.length}
        onClose={() => setActiveOrganismIndex(null)}
        onPrev={handlePrevOrganism}
        onNext={handleNextOrganism}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

