import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUp, Compass } from 'lucide-react';
import {
  OCEAN_CREATURES,
  OCEAN_ZONES,
  type OceanCreature,
  type OceanZoneId,
} from '../data/oceanData';
import {
  clamp,
  computeAnchoredValue,
  invertAnchoredScrollY,
  type ScrollAnchor,
} from '../utils/scrollAnchors';
import { OceanEnvironmentCanvas } from '../components/ocean/OceanEnvironmentCanvas';
import { OceanHero } from '../components/ocean/OceanHero';
import { DepthMeter } from '../components/ocean/DepthMeter';
import { OceanZoneSection } from '../components/ocean/OceanZoneSection';
import { CreatureGallery } from '../components/ocean/CreatureGallery';
import { CreatureExplorerModal } from '../components/ocean/CreatureExplorerModal';
import { DepthSimulator } from '../components/ocean/DepthSimulator';
import { Footer } from '../components/Footer';

interface OceanPageProps {
  webglAvailable: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function OceanPage({
  isMobile,
  reducedMotion,
}: OceanPageProps) {
  const zoneRefs = useRef<Record<OceanZoneId, HTMLElement | null>>({
    sunlight: null,
    twilight: null,
    midnight: null,
    abyss: null,
    trenches: null,
  });
  const trenchesEndRef = useRef<HTMLDivElement | null>(null);

  const depthRef = useRef(0);
  const targetDepthRef = useRef(0);
  const isDraggingMeterRef = useRef(false);
  const [depthState, setDepthState] = useState(0);
  const [activeCreatureIndex, setActiveCreatureIndex] = useState<number | null>(
    null
  );

  const creatureMap = useMemo(() => {
    const map = new Map<string, OceanCreature>();
    OCEAN_CREATURES.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const getOceanAnchors = useCallback((): ScrollAnchor[] | null => {
    const getTop = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top + window.scrollY : null;

    const ySun = getTop(zoneRefs.current.sunlight);
    const yTwi = getTop(zoneRefs.current.twilight);
    const yMid = getTop(zoneRefs.current.midnight);
    const yAby = getTop(zoneRefs.current.abyss);
    const yTre = getTop(zoneRefs.current.trenches);
    const yEnd = getTop(trenchesEndRef.current);

    if (
      ySun === null ||
      yTwi === null ||
      yMid === null ||
      yAby === null ||
      yTre === null ||
      yEnd === null
    ) {
      return null;
    }

    return [
      { y: ySun, value: 0 },
      { y: yTwi, value: 200 },
      { y: yMid, value: 1000 },
      { y: yAby, value: 4000 },
      { y: yTre, value: 6000 },
      { y: yEnd, value: 10000 },
    ];
  }, []);

  // Scroll to top when entering /ocean
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Monotonic piecewise linear mapping from section tops -> 0..10,000 m
  useEffect(() => {
    const computeTargetDepth = () => {
      if (isDraggingMeterRef.current) return;
      const anchors = getOceanAnchors();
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

        if (Math.abs(diff) > 0.4) {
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
  }, [getOceanAnchors, reducedMotion]);

  const handleScrubDepth = useCallback(
    (nextDepth: number, isDragging: boolean) => {
      const clamped = clamp(nextDepth, 0, 10000);
      isDraggingMeterRef.current = isDragging;
      targetDepthRef.current = clamped;
      depthRef.current = clamped;
      setDepthState(clamped);

      const anchors = getOceanAnchors();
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
    [getOceanAnchors]
  );

  const activeZone = useMemo(() => {
    for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
      if (depthState >= OCEAN_ZONES[i].minDepth) {
        return OCEAN_ZONES[i];
      }
    }
    return OCEAN_ZONES[0];
  }, [depthState]);

  const scrollToZone = useCallback(
    (zoneId: OceanZoneId) => {
      const target = zoneRefs.current[zoneId];
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion]
  );

  const handleOpenCreature = useCallback((creature: OceanCreature) => {
    const idx = OCEAN_CREATURES.findIndex((c) => c.id === creature.id);
    if (idx !== -1) {
      setActiveCreatureIndex(idx);
    }
  }, []);

  const handlePrevCreature = useCallback(() => {
    setActiveCreatureIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + OCEAN_CREATURES.length) % OCEAN_CREATURES.length;
    });
  }, []);

  const handleNextCreature = useCallback(() => {
    setActiveCreatureIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % OCEAN_CREATURES.length;
    });
  }, []);

  const activeCreature =
    activeCreatureIndex !== null ? OCEAN_CREATURES[activeCreatureIndex] : null;

  return (
    <div className="relative min-h-screen bg-[#030712] text-[#E6F1FF]">
      {/* Smooth Depth-Reactive Underwater Backdrop */}
      <OceanEnvironmentCanvas
        depthRef={depthRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      {/* Fixed Right-Side Vertical Depth Meter (Bidirectional Scroll & Drag) */}
      <DepthMeter
        depth={depthState}
        activeZoneId={activeZone.id}
        activeZoneName={activeZone.name}
        accentColor={activeZone.accentColor}
        onSelectZone={scrollToZone}
        onScrubDepth={handleScrubDepth}
      />

      <main className="relative z-10">
        {/* Ocean Hero */}
        <OceanHero
          onBeginDescent={() => scrollToZone('sunlight')}
          reducedMotion={reducedMotion}
        />

        {/* Five Ocean Zones */}
        {OCEAN_ZONES.map((zone) => {
          const zoneCreatures = zone.featuredCreatureIds
            .map((id) => creatureMap.get(id))
            .filter((c): c is OceanCreature => Boolean(c));

          return (
            <OceanZoneSection
              key={zone.id}
              zone={zone}
              creatures={zoneCreatures}
              sectionRef={(el) => {
                zoneRefs.current[zone.id] = el;
              }}
              onSelectCreature={handleOpenCreature}
              reducedMotion={reducedMotion}
            />
          );
        })}

        {/* Interactive 11-Creature Gallery */}
        <div ref={trenchesEndRef}>
          <CreatureGallery
            onSelectCreature={handleOpenCreature}
            selectedCreatureId={activeCreature?.id ?? null}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Interactive Submarine Depth Simulator */}
        <DepthSimulator
          onSelectCreature={handleOpenCreature}
          reducedMotion={reducedMotion}
        />

        {/* Cinematic Closing Section */}
        <section
          aria-label="Challenger Deep Closing Reflection"
          className="relative py-28 sm:py-36 border-t border-white/[0.08] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.08) 0%, rgba(1, 2, 6, 0.96) 68%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <p className="font-mono-tech text-xs tracking-[0.24em] uppercase text-[#FF6B6B]">
                10,935 m · Challenger Deep
              </p>

              <h2 className="mt-4 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                THE FLOOR OF OUR WORLD
              </h2>

              <p className="mt-5 text-base sm:text-lg text-[#E6F1FF]/78 leading-relaxed">
                Beneath ten kilometers of silent black water, Earth still pulses with geological heat and delicate, luminous life.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({
                      top: 0,
                      behavior: reducedMotion ? 'auto' : 'smooth',
                    })
                  }
                  className="cta-luminous group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 font-display text-xs font-semibold tracking-[0.18em] text-[#E6F1FF] cursor-pointer whitespace-nowrap"
                >
                  <ArrowUp className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span>ASCEND TO SURFACE</span>
                </button>

                <Link
                  to="/"
                  className="btn-secondary group inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:text-[#E6F1FF] whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>EARTH PORTAL</span>
                </Link>

                <Link
                  to="/sky"
                  className="btn-secondary group inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:border-[#7C3AED]/60 hover:text-[#E6F1FF] whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 text-[#7C3AED] transition-transform duration-300 group-hover:rotate-45" />
                  <span>NEXT: SKY</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Full-Screen Photographic Creature Explorer Modal */}
      <CreatureExplorerModal
        creature={activeCreature}
        currentIndex={activeCreatureIndex ?? 0}
        totalCount={OCEAN_CREATURES.length}
        onClose={() => setActiveCreatureIndex(null)}
        onPrev={handlePrevCreature}
        onNext={handleNextCreature}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
