import { motion, AnimatePresence } from 'motion/react';

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  reducedMotion: boolean;
}

export function LoadingScreen({
  visible,
  progress,
  reducedMotion,
}: LoadingScreenProps) {
  const clamped = Math.max(8, Math.min(100, progress));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="vertical-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030712] px-6 overflow-hidden"
          role="status"
          aria-live="polite"
        >
          {/* Deep cosmic atmospheric horizon */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(11, 31, 51, 0.55) 0%, rgba(3, 7, 18, 0.98) 65%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
            {/* Calm orbital horizon arc */}
            <div className="relative w-32 h-16 mb-7 flex items-end justify-center overflow-hidden">
              <div
                aria-hidden="true"
                className="w-32 h-32 rounded-full border border-[#00E5FF]/25 translate-y-16"
                style={{
                  boxShadow:
                    '0 -12px 36px rgba(0, 229, 255, 0.18), inset 0 14px 28px rgba(0, 229, 255, 0.12)',
                }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[1px] w-40 bg-gradient-to-r from-transparent via-[#00E5FF]/70 to-transparent"
                animate={
                  reducedMotion
                    ? undefined
                    : { opacity: [0.45, 0.95, 0.45], scaleX: [0.92, 1.05, 0.92] }
                }
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[0.34em] text-[#E6F1FF] pl-[0.34em]">
              VERTICAL
            </h1>
            <p className="mt-2 font-editorial-script text-3xl sm:text-4xl text-[#E6F1FF]/80 leading-none">
              A journey through our world
            </p>

            {/* Minimal horizontal progress bar */}
            <div className="mt-9 w-full max-w-[260px]">
              <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, #00E5FF 0%, #7C3AED 70%, #FF6B6B 100%)',
                    boxShadow: '0 0 12px rgba(0, 229, 255, 0.65)',
                  }}
                  initial={{ width: '8%' }}
                  animate={{ width: `${clamped}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.16em] uppercase text-[#E6F1FF]/55">
                <span>Initializing globe</span>
                <span className="tabular-nums text-[#E6F1FF]/85">
                  {Math.round(clamped)}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
