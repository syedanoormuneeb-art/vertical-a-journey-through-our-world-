import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Camera, X } from 'lucide-react';
import { MEDIA_CREDITS, type MediaCredit } from '../data/creditsData';

const CATEGORIES: Array<MediaCredit['category']> = [
  'Earth',
  'Ocean',
  'Creatures',
  'Sky',
  'Wildlife',
  'Birds',
  'Underground & Microbes',
];

export function Footer() {
  const [creditsOpen, setCreditsOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!creditsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCreditsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [creditsOpen]);

  return (
    <footer className="relative z-20 border-t border-white/10 bg-[#030712]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-3 max-w-md">
            <div className="font-display text-sm font-bold tracking-[0.26em] text-[#E6F1FF]">
              VERTICAL
            </div>
            <p className="font-editorial-script text-3xl text-[#E6F1FF]/85 leading-none">
              Made with curiosity.
            </p>
            <p className="text-xs sm:text-sm text-[#00E5FF]/85 tracking-wide">
              Over 80% of the ocean remains unexplored.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-6"
            >
              <Link
                to="/"
                className="font-display text-xs tracking-[0.18em] text-[#E6F1FF]/65 hover:text-[#E6F1FF] transition-colors whitespace-nowrap"
              >
                HOME
              </Link>
              <Link
                to="/ocean"
                className="font-display text-xs tracking-[0.18em] text-[#E6F1FF]/65 hover:text-[#00E5FF] transition-colors whitespace-nowrap"
              >
                OCEAN
              </Link>
              <Link
                to="/sky"
                className="font-display text-xs tracking-[0.18em] text-[#E6F1FF]/65 hover:text-[#7C3AED] transition-colors whitespace-nowrap"
              >
                SKY
              </Link>
              <Link
                to="/core"
                className="font-display text-xs tracking-[0.18em] text-[#E6F1FF]/65 hover:text-[#FF6B6B] transition-colors whitespace-nowrap"
              >
                CORE
              </Link>
            </nav>

            <motion.button
              type="button"
              onClick={() => setCreditsOpen(true)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-medium tracking-[0.14em] text-[#E6F1FF]/85 cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Image &amp; Data Credits</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={scrollToTop}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="btn-secondary group inline-flex items-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-medium tracking-[0.14em] text-[#E6F1FF]/85 cursor-pointer whitespace-nowrap"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#00E5FF] transition-transform duration-200 group-hover:-translate-y-0.5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Photography & Scientific Data Attribution Drawer/Modal */}
      <AnimatePresence>
        {creditsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Image and Scientific Data Credits"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#02050E]/88 backdrop-blur-md"
            onClick={() => setCreditsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-3xl border border-white/15 bg-[#040B1A] shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.22em] uppercase text-[#00E5FF]">
                    Photography &amp; Imagery Attribution
                  </p>
                  <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-[0.06em] text-[#E6F1FF]">
                    LOCAL ARCHIVE CREDITS
                  </h2>
                </div>

                <motion.button
                  type="button"
                  onClick={() => setCreditsOpen(false)}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Close credits"
                  className="btn-secondary inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/35 text-[#E6F1FF]/80 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="overflow-y-auto px-6 py-6 space-y-8">
                {CATEGORIES.map((category) => {
                  const items = MEDIA_CREDITS.filter(
                    (item) => item.category === category
                  );
                  return (
                    <section key={category} aria-label={`${category} credits`}>
                      <h3 className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#00E5FF] border-b border-white/10 pb-2 mb-4">
                        {category}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                          >
                            <div className="font-display text-sm font-semibold text-[#E6F1FF]">
                              {item.subject}
                            </div>
                            <div className="mt-1 text-xs text-[#E6F1FF]/72">
                              {item.creator} · {item.source}
                            </div>
                            <div className="mt-1.5 font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#00E5FF]/80">
                              {item.license}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
