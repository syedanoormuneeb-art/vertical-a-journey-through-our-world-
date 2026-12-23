import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'HOME', accent: '#00E5FF' },
  { to: '/ocean', label: 'OCEAN', accent: '#00E5FF' },
  { to: '/sky', label: 'SKY', accent: '#7C3AED' },
  { to: '/core', label: 'CORE', accent: '#FF6B6B' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleExploreJourneys = () => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      window.dispatchEvent(new CustomEvent('vertical:explore-journeys'));
      const el = document.getElementById('journey-destinations');
      el?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    } else {
      navigate('/', { state: { scrollToJourneys: true, ts: Date.now() } });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-4 sm:pt-5">
        <div className="pointer-events-auto flex items-center justify-between gap-8 rounded-2xl glass-surface px-5 sm:px-7 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="font-display text-base sm:text-lg font-bold tracking-[0.26em] text-[#E6F1FF] whitespace-nowrap shrink-0 hover:text-[#00E5FF] transition-colors"
          >
            VERTICAL
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative py-1 font-display text-xs font-semibold tracking-[0.2em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#E6F1FF]'
                      : 'text-[#E6F1FF]/65 hover:text-[#E6F1FF]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 right-0 -bottom-1 h-[2px] rounded-full transition-all duration-200 ${
                        isActive
                          ? 'opacity-100 scale-x-100'
                          : 'opacity-0 scale-x-0 group-hover:opacity-65 group-hover:scale-x-100'
                      }`}
                      style={{
                        backgroundColor: item.accent,
                        boxShadow: `0 0 10px ${item.accent}`,
                      }}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action / Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              onClick={handleExploreJourneys}
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="group hidden md:inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-display text-xs font-semibold tracking-[0.14em] text-[#E6F1FF] cta-luminous whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>EXPLORE JOURNEYS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              whileTap={{ scale: 0.94 }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 text-[#E6F1FF] hover:border-[#00E5FF]/60 hover:bg-white/[0.04] transition-all cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile navigation"
              className="pointer-events-auto md:hidden mt-2.5 rounded-2xl glass-surface p-4 flex flex-col gap-1"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 font-display text-sm font-semibold tracking-[0.18em] transition-colors ${
                      isActive
                        ? 'bg-white/10 text-[#E6F1FF]'
                        : 'text-[#E6F1FF]/70 hover:bg-white/5 hover:text-[#E6F1FF]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      <span
                        className="h-1.5 w-6 rounded-full transition-opacity"
                        style={{
                          backgroundColor: item.accent,
                          opacity: isActive ? 1 : 0.2,
                          boxShadow: isActive ? `0 0 8px ${item.accent}` : 'none',
                        }}
                      />
                    </>
                  )}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={handleExploreJourneys}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-display text-xs font-semibold tracking-[0.16em] text-[#E6F1FF] cta-luminous cursor-pointer"
              >
                <span>EXPLORE JOURNEYS</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#00E5FF]" />
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
