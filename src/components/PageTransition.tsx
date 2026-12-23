import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export type JourneyRoute = '/' | '/ocean' | '/sky' | '/core';

interface PageTransitionProps {
  fromPath: string;
  toPath: string;
  reducedMotion: boolean;
  children: ReactNode;
}

interface TransitionSpec {
  initialY: number;
  exitY: number;
  initialScale: number;
  veilGradient: string;
  duration: number;
}

function getTransitionSpec(fromPath: string, toPath: string): TransitionSpec {
  // Home -> Ocean: descending underwater
  if (fromPath === '/' && toPath === '/ocean') {
    return {
      initialY: 44,
      exitY: -26,
      initialScale: 1.01,
      veilGradient:
        'linear-gradient(180deg, rgba(0, 229, 255, 0.24) 0%, rgba(11, 31, 51, 0.35) 55%, rgba(3, 7, 18, 0) 100%)',
      duration: 0.42,
    };
  }

  // Home -> Sky: ascending into the atmosphere
  if (fromPath === '/' && toPath === '/sky') {
    return {
      initialY: -44,
      exitY: 26,
      initialScale: 0.99,
      veilGradient:
        'linear-gradient(0deg, rgba(167, 139, 250, 0.22) 0%, rgba(253, 230, 138, 0.16) 55%, rgba(3, 7, 18, 0) 100%)',
      duration: 0.42,
    };
  }

  // Home -> Core: digging beneath the surface
  if (fromPath === '/' && toPath === '/core') {
    return {
      initialY: 50,
      exitY: -28,
      initialScale: 0.985,
      veilGradient:
        'linear-gradient(180deg, rgba(234, 88, 12, 0.26) 0%, rgba(124, 45, 18, 0.3) 55%, rgba(3, 7, 18, 0) 100%)',
      duration: 0.44,
    };
  }

  // Vertical direction rank: sky (top) -> home -> ocean -> core (bottom)
  const rank: Record<string, number> = {
    '/sky': 0,
    '/': 1,
    '/ocean': 2,
    '/core': 3,
  };
  const rFrom = rank[fromPath] ?? 1;
  const rTo = rank[toPath] ?? 1;
  const goingDown = rTo >= rFrom;

  const accentMap: Record<string, string> = {
    '/': 'rgba(0, 229, 255, 0.12)',
    '/ocean': 'rgba(0, 229, 255, 0.16)',
    '/sky': 'rgba(124, 58, 237, 0.16)',
    '/core': 'rgba(245, 158, 11, 0.18)',
  };

  return {
    initialY: goingDown ? 28 : -28,
    exitY: goingDown ? -20 : 20,
    initialScale: 1,
    veilGradient: `radial-gradient(circle at 50% 45%, ${
      accentMap[toPath] ?? 'rgba(0, 229, 255, 0.12)'
    } 0%, rgba(3, 7, 18, 0) 72%)`,
    duration: 0.34,
  };
}

export function PageTransition({
  fromPath,
  toPath,
  reducedMotion,
  children,
}: PageTransitionProps) {
  const spec = getTransitionSpec(fromPath, toPath);

  if (reducedMotion) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: spec.initialY, scale: spec.initialScale }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: spec.exitY }}
      transition={{ duration: spec.duration, ease: [0.16, 1, 0.3, 1] }}
      className="relative"
    >
      {/* Brief Atmospheric Depth Veil on Route Entry */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.9 }}
        animate={{ opacity: 0 }}
        transition={{ duration: spec.duration + 0.14, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0 z-30"
        style={{ background: spec.veilGradient }}
      />
      {children}
    </motion.div>
  );
}
