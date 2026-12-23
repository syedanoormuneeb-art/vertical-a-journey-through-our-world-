import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { EarthTextureBundle } from '../three/earthTextures';
import { HOTSPOTS, type HotspotConfig } from '../three/Hotspots';
import { WebGLFallback } from '../components/WebGLFallback';
import { Footer } from '../components/Footer';

const EarthScene = lazy(() => import('../three/EarthScene'));

interface HomePageProps {
  textures: EarthTextureBundle | null;
  webglAvailable: boolean;
  contextLost: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onSceneReady: () => void;
  onContextLost: () => void;
}

export function HomePage({
  textures,
  webglAvailable,
  contextLost,
  isSoftwareGl,
  isMobile,
  reducedMotion,
  onSceneReady,
  onContextLost,
}: HomePageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredSpot, setHoveredSpot] = useState<HotspotConfig | null>(null);
  const [journeysHighlighted, setJourneysHighlighted] = useState(false);

  const focusJourneyDestinations = useCallback(() => {
    const el = document.getElementById('journey-destinations');
    el?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
    setJourneysHighlighted(true);
  }, [reducedMotion]);

  useEffect(() => {
    if (!journeysHighlighted) return;
    const timer = window.setTimeout(() => setJourneysHighlighted(false), 2200);
    return () => window.clearTimeout(timer);
  }, [journeysHighlighted]);

  useEffect(() => {
    const state = location.state as { scrollToJourneys?: boolean } | null;
    if (state?.scrollToJourneys) {
      const timer = window.setTimeout(() => {
        focusJourneyDestinations();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [location.state, focusJourneyDestinations]);

  useEffect(() => {
    const onExplore = () => focusJourneyDestinations();
    window.addEventListener('vertical:explore-journeys', onExplore);
    return () => window.removeEventListener('vertical:explore-journeys', onExplore);
  }, [focusJourneyDestinations]);

  const handleNavigateDestination = useCallback(
    (route: string) => {
      navigate(route);
    },
    [navigate]
  );

  const scrollToFooter = () => {
    const el = document.getElementById('vertical-footer');
    el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const ambientColor = hoveredSpot?.color ?? '#00E5FF';

  return (
    <main className="relative bg-[#030712]">
      {/* Full-Viewport Cinematic 3D Earth Hero */}
      <section
        aria-label="Interactive 3D Earth Portal"
        className="relative w-full h-screen min-h-[660px] overflow-hidden"
      >
        {/* Dynamic Ambient Glow reactive to hovered destination */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-all duration-500"
          style={{
            background: `radial-gradient(circle at 66% 50%, ${ambientColor}26 0%, rgba(11, 31, 51, 0.28) 38%, rgba(3, 7, 18, 0) 68%)`,
          }}
        />

        {/* Photorealistic 3D Earth Stage */}
        <div className="absolute inset-0 z-0">
          {webglAvailable && !contextLost && textures ? (
            <Suspense fallback={<div className="w-full h-full bg-[#030712]" />}>
              <EarthScene
                textures={textures}
                isSoftwareGl={isSoftwareGl}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onNavigateDestination={handleNavigateDestination}
                onHoverHotspot={setHoveredSpot}
                onSceneReady={onSceneReady}
                onContextLost={onContextLost}
              />
            </Suspense>
          ) : (
            <WebGLFallback />
          )}
        </div>

        {/* Directional Left Scrim so foreground headline remains razor-sharp */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-full lg:w-[48%] pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(3, 7, 18, 0.84) 0%, rgba(3, 7, 18, 0.44) 55%, rgba(3, 7, 18, 0) 100%)',
          }}
        />

        {/* Editorial Hero Overlay */}
        <div className="relative z-20 h-full mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex flex-col justify-between pt-28 pb-7 pointer-events-none">
          <div className="my-auto max-w-xl">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="font-mono-tech text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#00E5FF]">
                A Journey Through Our World
              </p>

              <h1 className="mt-3 font-display text-[44px] sm:text-6xl lg:text-[74px] font-extrabold tracking-[0.14em] text-[#E6F1FF] leading-none">
                VERTICAL
              </h1>

              {/* Selective Italianno Cursive Accent Phrases */}
              <div className="mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="font-editorial-script text-4xl sm:text-5xl text-[#00E5FF] leading-none">
                  Go deeper.
                </span>
                <span className="font-editorial-script text-4xl sm:text-5xl text-[#A78BFA] leading-none">
                  Look higher.
                </span>
                <span className="font-editorial-script text-4xl sm:text-5xl text-[#FF6B6B] leading-none">
                  Dig down.
                </span>
              </div>

              <p className="mt-5 text-sm sm:text-base text-[#E6F1FF]/78 leading-relaxed max-w-md">
                One planet. Infinite worlds waiting to be explored.
              </p>

              <div className="mt-8 pointer-events-auto inline-block">
                <motion.button
                  type="button"
                  onClick={focusJourneyDestinations}
                  whileHover={reducedMotion ? undefined : { y: -1, scale: 1.02 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                  className="cta-luminous group inline-flex items-center gap-3 rounded-xl px-7 py-3.5 font-display text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#E6F1FF] cursor-pointer whitespace-nowrap"
                >
                  <span>EXPLORE THE PLANET</span>
                  <ArrowRight className="w-4 h-4 text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* Bottom Destination Anchors & Interaction Cue */}
          <div
            id="journey-destinations"
            className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t pt-4 transition-all duration-500 rounded-xl ${
              journeysHighlighted
                ? 'border-[#00E5FF]/60 bg-[#040B1A]/75 px-4 pb-3 shadow-[0_0_32px_rgba(0,229,255,0.22)]'
                : 'border-white/10'
            }`}
          >
            <div className="pointer-events-auto flex flex-wrap items-center gap-x-7 gap-y-2.5">
              {HOTSPOTS.map((spot) => (
                <Link
                  key={spot.id}
                  to={spot.route}
                  onMouseEnter={() => setHoveredSpot(spot)}
                  onMouseLeave={() => setHoveredSpot(null)}
                  className={`group inline-flex items-center gap-2.5 text-left rounded-lg px-2.5 py-1.5 -mx-2.5 -my-1.5 transition-all duration-200 hover:bg-white/[0.06] active:scale-[0.98] ${
                    journeysHighlighted ? 'ring-1 ring-white/15 bg-white/[0.04]' : ''
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full transition-transform duration-200 group-hover:scale-150"
                    style={{
                      backgroundColor: spot.color,
                      boxShadow: `0 0 10px ${spot.color}`,
                    }}
                  />
                  <span className="font-display text-[11px] font-semibold tracking-[0.18em] text-[#E6F1FF]/85 group-hover:text-white">
                    {spot.title}
                  </span>
                  <span
                    className="font-mono-tech text-[10px] tracking-[0.16em] opacity-75 group-hover:opacity-100 transition-opacity"
                    style={{ color: spot.color }}
                  >
                    — {spot.action}
                  </span>
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5">
              <p className="hidden md:block font-mono-tech text-[10px] tracking-[0.15em] uppercase text-[#E6F1FF]/50">
                Drag to orbit · Scroll to zoom · Select a beacon
              </p>

              <button
                type="button"
                onClick={scrollToFooter}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[#E6F1FF]/60 hover:text-[#00E5FF] hover:bg-white/[0.04] transition-all cursor-pointer active:scale-[0.97]"
              >
                <span>Credits</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div id="vertical-footer">
        <Footer />
      </div>
    </main>
  );
}
