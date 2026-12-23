import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { OceanCreature } from '../../data/oceanData';
import { assetPath } from '../../utils/assetPath';

interface CreatureExplorerModalProps {
  creature: OceanCreature | null;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  reducedMotion: boolean;
}

export function CreatureExplorerModal({
  creature,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  reducedMotion,
}: CreatureExplorerModalProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, panX: 0, panY: 0 });

  // Reset image index & zoom when switching specimen
  useEffect(() => {
    setImageIndex(0);
    setZoomed(false);
    setTilt({ rx: 0, ry: 0, panX: 0, panY: 0 });
  }, [creature?.id]);

  // Prevent background scroll while open
  useEffect(() => {
    if (!creature) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [creature]);

  // Keyboard navigation: Escape, ArrowLeft, ArrowRight
  useEffect(() => {
    if (!creature) return;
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
  }, [creature, onClose, onPrev, onNext]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: -ny * 4,
      ry: nx * 4,
      panX: zoomed ? -nx * 14 : -nx * 3,
      panY: zoomed ? -ny * 14 : -ny * 3,
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, panX: 0, panY: 0 });
  };

  const activeImage =
    creature?.images[Math.min(imageIndex, (creature?.images.length ?? 1) - 1)] ??
    '';

  return (
    <AnimatePresence>
      {creature && (
        <motion.div
          key="creature-explorer-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${creature.name} Photographic Explorer`}
          className="fixed inset-0 z-50 flex flex-col bg-[#020612]/97 text-[#E6F1FF] overflow-y-auto lg:overflow-hidden"
        >
          {/* Ambient Glow Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: `radial-gradient(circle at 34% 50%, ${creature.glowColor}22 0%, rgba(11, 31, 51, 0.35) 40%, rgba(2, 6, 18, 0.98) 78%)`,
            }}
          />

          {/* Top Bar */}
          <div className="relative z-20 flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-4 border-b border-white/10">
            <div className="flex items-center gap-4">
              <span className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#E6F1FF]/60 tabular-nums">
                SPECIMEN {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(totalCount).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline text-[#E6F1FF]/30" aria-hidden="true">
                ·
              </span>
              <span
                className="hidden sm:inline font-mono-tech text-xs tracking-[0.18em] uppercase"
                style={{ color: creature.glowColor }}
              >
                {creature.zoneLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close creature explorer"
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#E6F1FF]/85 hover:text-[#E6F1FF] cursor-pointer"
            >
              <span className="hidden sm:inline">CLOSE</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Main Split Viewport */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
            {/* Left / Center Photographic Stage with 2.5D Parallax & Zoom */}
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
                    key={`${creature.id}-${imageIndex}`}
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
                      alt={`${creature.name} (${creature.scientificName})`}
                      className="w-full h-full object-contain sm:object-cover transition-transform duration-300 ease-out select-none"
                      style={{
                        transform: `scale(${zoomed ? 1.72 : 1.02}) translate3d(${tilt.panX}%, ${tilt.panY}%, 0) rotateX(${tilt.rx * 0.45}deg) rotateY(${tilt.ry * 0.45}deg)`,
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Deep-Sea Vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, transparent 56%, rgba(2, 6, 18, 0.65) 100%)',
                  }}
                />

                {/* Top-Right Zoom Toggle */}
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                  className="btn-secondary absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-xl bg-[#030712]/78 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#E6F1FF]/85 cursor-pointer"
                >
                  {zoomed ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>1.0×</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>Zoom</span>
                    </>
                  )}
                </button>
              </div>

              {/* Multi-Angle Gallery Switcher + Interaction Cue */}
              <div className="mt-4 w-full flex flex-wrap items-center justify-between gap-4">
                {creature.images.length > 1 ? (
                  <div className="flex items-center gap-2.5">
                    {creature.images.map((imgPath, idx) => (
                      <button
                        key={imgPath}
                        type="button"
                        onClick={() => {
                          setImageIndex(idx);
                          setZoomed(false);
                        }}
                        aria-label={`View photograph ${idx + 1} of ${creature.name}`}
                        className={`relative h-12 w-16 rounded-lg overflow-hidden border transition-all cursor-pointer active:scale-95 ${
                          imageIndex === idx
                            ? 'border-[#00E5FF] ring-1 ring-[#00E5FF]'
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
                    style={{ color: creature.glowColor }}
                  >
                    {creature.zoneLabel}
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[0.04em] text-[#E6F1FF]">
                    {creature.name}
                  </h2>
                  <p className="mt-1 text-sm italic text-[#E6F1FF]/60">
                    {creature.scientificName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10">
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Depth Range
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-medium tabular-nums text-[#E6F1FF]">
                      {creature.depthRange}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Approx. Size
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-medium tabular-nums text-[#E6F1FF]">
                      {creature.size}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/50">
                      Habitat
                    </div>
                    <div className="mt-1 text-sm text-[#E6F1FF]/85">
                      {creature.habitat}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#E6F1FF]/82 leading-relaxed">
                  {creature.description}
                </p>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                  <div
                    className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
                    style={{ color: creature.glowColor }}
                  >
                    Did You Know?
                  </div>
                  <p className="mt-2 text-sm text-[#E6F1FF]/85 leading-relaxed">
                    {creature.fact}
                  </p>
                </div>
              </div>

              {/* Prev / Next Navigation Footer */}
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
