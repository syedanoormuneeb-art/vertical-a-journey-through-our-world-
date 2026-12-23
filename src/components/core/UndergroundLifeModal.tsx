import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { UndergroundOrganism } from '../../data/undergroundLifeData';
import { assetPath } from '../../utils/assetPath';

interface UndergroundLifeModalProps {
  organism: UndergroundOrganism | null;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  reducedMotion: boolean;
}

export function UndergroundLifeModal({
  organism,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  reducedMotion,
}: UndergroundLifeModalProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, panX: 0, panY: 0 });

  useEffect(() => {
    setImageIndex(0);
    setZoomed(false);
    setTilt({ rx: 0, ry: 0, panX: 0, panY: 0 });
  }, [organism?.id]);

  useEffect(() => {
    if (!organism) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [organism]);

  useEffect(() => {
    if (!organism) return;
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
  }, [organism, onClose, onPrev, onNext]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: -ny * 3.5,
      ry: nx * 3.5,
      panX: zoomed ? -nx * 14 : -nx * 2.5,
      panY: zoomed ? -ny * 14 : -ny * 2.5,
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, panX: 0, panY: 0 });
  };

  const activeImage =
    organism?.images[Math.min(imageIndex, (organism?.images.length ?? 1) - 1)] ??
    '';

  return (
    <AnimatePresence>
      {organism && (
        <motion.div
          key="underground-life-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${organism.name} Subsurface Explorer`}
          className="fixed inset-0 z-50 flex flex-col bg-[#030712]/97 text-[#E6F1FF] overflow-y-auto lg:overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: `radial-gradient(circle at 34% 50%, ${organism.accentColor}20 0%, rgba(15, 23, 42, 0.35) 40%, rgba(3, 7, 18, 0.98) 78%)`,
            }}
          />

          {/* Top Bar */}
          <div className="relative z-20 flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-4 border-b border-white/10">
            <div className="flex items-center gap-4">
              <span className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#E6F1FF]/60 tabular-nums">
                SUBSURFACE {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(totalCount).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline text-[#E6F1FF]/30" aria-hidden="true">
                ·
              </span>
              <span
                className="hidden sm:inline font-mono-tech text-xs tracking-[0.18em] uppercase"
                style={{ color: organism.accentColor }}
              >
                {organism.badgeLabel}
              </span>
            </div>

            <motion.button
              type="button"
              onClick={onClose}
              whileHover={reducedMotion ? undefined : { y: -1 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              aria-label="Close subsurface organism explorer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#E6F1FF]/85 hover:border-[#F59E0B]/60 hover:text-[#E6F1FF] hover:bg-white/[0.08] transition-all cursor-pointer"
            >
              <span className="hidden sm:inline">CLOSE</span>
              <X className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Main Split Viewport */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
            <div
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              className="relative lg:col-span-8 flex flex-col justify-center items-center p-5 sm:p-8 lg:p-10 min-h-[340px] sm:min-h-[440px] overflow-hidden"
            >
              <div
                className="relative w-full h-full max-h-[68vh] rounded-3xl overflow-hidden border border-white/12 bg-[#01040A] shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
                style={{ perspective: '1000px' }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${organism.id}-${imageIndex}`}
                    initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setZoomed((z) => !z)}
                    className={`w-full h-full ${
                      zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                    }`}
                  >
                    <img
                      src={assetPath(activeImage)}
                      alt={`${organism.name} (${organism.scientificName})`}
                      className="w-full h-full object-contain sm:object-cover transition-transform duration-300 ease-out select-none"
                      style={{
                        transform: `scale(${zoomed ? 1.72 : 1.02}) translate3d(${tilt.panX}%, ${tilt.panY}%, 0) rotateX(${tilt.rx * 0.45}deg) rotateY(${tilt.ry * 0.45}deg)`,
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, transparent 56%, rgba(2, 6, 18, 0.6) 100%)',
                  }}
                />

                <motion.button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                  className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-xl bg-[#030712]/78 border border-white/15 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#E6F1FF]/85 hover:border-[#F59E0B]/60 hover:bg-[#030712]/90 transition-all cursor-pointer"
                >
                  {zoomed ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>1.0×</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>Zoom</span>
                    </>
                  )}
                </motion.button>
              </div>

              <div className="mt-4 w-full flex flex-wrap items-center justify-between gap-4">
                {organism.images.length > 1 ? (
                  <div className="flex items-center gap-2.5">
                    {organism.images.map((imgPath, idx) => (
                      <button
                        key={imgPath}
                        type="button"
                        onClick={() => {
                          setImageIndex(idx);
                          setZoomed(false);
                        }}
                        aria-label={`View photograph ${idx + 1} of ${organism.name}`}
                        className={`relative h-12 w-16 rounded-lg overflow-hidden border transition-all cursor-pointer active:scale-95 ${
                          imageIndex === idx
                            ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={assetPath(imgPath)}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div />
                )}

                <span className="font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[#E6F1FF]/55">
                  Click image to {zoomed ? 'reset' : 'zoom'} · ← / → Switch · Esc Close
                </span>
              </div>
            </div>

            {/* Right Information Panel */}
            <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 bg-[#030712]/78 px-6 sm:px-8 py-7 sm:py-9 lg:overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <div
                    className="font-mono-tech text-xs tracking-[0.22em] uppercase"
                    style={{ color: organism.accentColor }}
                  >
                    {organism.zoneId === 'soil-shallow-crust'
                      ? 'Soil & Shallow Crust'
                      : 'Deep Subsurface Crust'}
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[0.04em] text-[#E6F1FF]">
                    {organism.name}
                  </h2>
                  <p className="mt-1 text-sm italic text-[#E6F1FF]/60">
                    {organism.scientificName}
                  </p>
                </div>

                <div className="space-y-4 py-4 border-y border-white/10">
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Classification
                    </div>
                    <div
                      className="mt-1 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em]"
                      style={{ color: organism.accentColor }}
                    >
                      {organism.badgeLabel}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Depth Zone
                    </div>
                    <div className="mt-1 font-mono-tech text-sm font-medium text-[#E6F1FF]">
                      {organism.depthRange}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Subsurface Habitat
                    </div>
                    <div className="mt-1 text-sm text-[#E6F1FF]/88">
                      {organism.habitat}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Approximate Scale
                    </div>
                    <div className="mt-1 font-mono-tech text-sm font-medium tabular-nums text-[#E6F1FF]">
                      {organism.approxScale}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                  <div
                    className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                    style={{ color: organism.accentColor }}
                  >
                    Subsurface Adaptation
                  </div>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#E6F1FF]/85 leading-relaxed">
                    {organism.facts.map((fact) => (
                      <li key={fact} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: organism.accentColor }}
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                <motion.button
                  type="button"
                  onClick={onPrev}
                  whileHover={reducedMotion ? undefined : { x: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:border-[#F59E0B]/60 hover:text-[#E6F1FF] hover:bg-white/[0.04] transition-all cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4 text-[#F59E0B]" />
                  <span>PREVIOUS</span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onNext}
                  whileHover={reducedMotion ? undefined : { x: 2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF]/85 hover:border-[#F59E0B]/60 hover:text-[#E6F1FF] hover:bg-white/[0.04] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>NEXT</span>
                  <ChevronRight className="w-4 h-4 text-[#F59E0B]" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
