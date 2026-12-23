import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { LoadingScreen } from './components/LoadingScreen';
import { PageTransition } from './components/PageTransition';
import { CursorTrail } from './components/CursorTrail';
import { HomePage } from './pages/HomePage';
import {
  generateEarthTextures,
  type EarthTextureBundle,
} from './three/earthTextures';
import { getWebGLCapabilities, prefersReducedMotion } from './utils/webgl';

const OceanPage = lazy(() =>
  import('./pages/OceanPage').then((m) => ({ default: m.OceanPage }))
);
const SkyPage = lazy(() =>
  import('./pages/SkyPage').then((m) => ({ default: m.SkyPage }))
);
const CorePage = lazy(() =>
  import('./pages/CorePage').then((m) => ({ default: m.CorePage }))
);

function RouteFallback() {
  return (
    <div
      className="min-h-screen w-full bg-[#030712] flex items-center justify-center"
      aria-busy="true"
      aria-label="Loading experience"
    >
      <div className="h-9 w-9 rounded-full border-2 border-[#00E5FF]/25 border-t-[#00E5FF] animate-spin" />
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isHomeRoute = location.pathname === '/';

  // Track previous route synchronously so PageTransition picks the exact directional effect
  const prevPathRef = useRef(location.pathname);
  const fromPathRef = useRef(location.pathname);
  if (prevPathRef.current !== location.pathname) {
    fromPathRef.current = prevPathRef.current;
    prevPathRef.current = location.pathname;
  }
  const fromPath = fromPathRef.current;

  const caps = useMemo(() => getWebGLCapabilities(), []);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [textures, setTextures] = useState<EarthTextureBundle | null>(null);
  const texturesRef = useRef<EarthTextureBundle | null>(null);
  const generatingTexturesRef = useRef(false);

  const [progress, setProgress] = useState(isHomeRoute ? 8 : 100);
  const [sceneReady, setSceneReady] = useState(!caps.available || !isHomeRoute);
  const [contextLost, setContextLost] = useState(false);
  const [loaderDone, setLoaderDone] = useState(!caps.available || !isHomeRoute);

  // Listen to OS reduced-motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Generate procedural Earth textures only when Home route is visited (cached across route changes)
  useEffect(() => {
    if (!caps.available || !isHomeRoute || texturesRef.current || generatingTexturesRef.current) {
      return;
    }

    let cancelled = false;
    generatingTexturesRef.current = true;

    generateEarthTextures({
      highRes: !caps.isMobile,
      onProgress: (pct) => {
        if (!cancelled) setProgress(pct);
      },
    }).then((bundle) => {
      if (cancelled) {
        bundle.dispose();
        generatingTexturesRef.current = false;
        return;
      }
      texturesRef.current = bundle;
      setTextures(bundle);
    });

    return () => {
      cancelled = true;
    };
  }, [caps.available, caps.isMobile, isHomeRoute]);

  // Dispose cached Earth texture bundle when AppShell unmounts
  useEffect(() => {
    return () => {
      texturesRef.current?.dispose();
      texturesRef.current = null;
    };
  }, []);

  // Dismiss initial LoadingScreen once active route readiness is satisfied
  useEffect(() => {
    if (loaderDone) return;
    if (!caps.available || !isHomeRoute) {
      setProgress(100);
      setLoaderDone(true);
      return;
    }
    if (textures && sceneReady) {
      setProgress(100);
      const timer = window.setTimeout(() => setLoaderDone(true), 200);
      return () => window.clearTimeout(timer);
    }
  }, [loaderDone, caps.available, isHomeRoute, textures, sceneReady]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-[#E6F1FF]">
      <LoadingScreen
        visible={!loaderDone}
        progress={progress}
        reducedMotion={reducedMotion}
      />

      <Navbar />

      <AnimatePresence mode="wait">
        <PageTransition
          key={location.pathname}
          fromPath={fromPath}
          toPath={location.pathname}
          reducedMotion={reducedMotion}
        >
          <Suspense fallback={<RouteFallback />}>
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <HomePage
                    textures={textures}
                    webglAvailable={caps.available}
                    contextLost={contextLost}
                    isSoftwareGl={caps.isSoftwareGl}
                    isMobile={caps.isMobile}
                    reducedMotion={reducedMotion}
                    onSceneReady={handleSceneReady}
                    onContextLost={handleContextLost}
                  />
                }
              />
              <Route
                path="/ocean"
                element={
                  <OceanPage
                    webglAvailable={caps.available}
                    isSoftwareGl={caps.isSoftwareGl}
                    isMobile={caps.isMobile}
                    reducedMotion={reducedMotion}
                  />
                }
              />
              <Route
                path="/sky"
                element={
                  <SkyPage
                    webglAvailable={caps.available}
                    isSoftwareGl={caps.isSoftwareGl}
                    isMobile={caps.isMobile}
                    reducedMotion={reducedMotion}
                  />
                }
              />
              <Route
                path="/core"
                element={
                  <CorePage
                    webglAvailable={caps.available}
                    isSoftwareGl={caps.isSoftwareGl}
                    isMobile={caps.isMobile}
                    reducedMotion={reducedMotion}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </AnimatePresence>

      <CursorTrail reducedMotion={reducedMotion} />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
