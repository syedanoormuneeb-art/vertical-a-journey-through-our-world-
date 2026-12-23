import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Gauge, Sun, Thermometer, Waves } from 'lucide-react';
import {
  OCEAN_CREATURES,
  OCEAN_ZONES,
  type OceanCreature,
  type OceanZone,
} from '../../data/oceanData';

interface DepthSimulatorProps {
  onSelectCreature: (creature: OceanCreature) => void;
  reducedMotion: boolean;
}

const DEPTH_PRESETS = [
  { label: 'Surface', depth: 20 },
  { label: 'Twilight', depth: 550 },
  { label: 'Midnight', depth: 2400 },
  { label: 'Abyss', depth: 4800 },
  { label: 'Trench', depth: 8000 },
];

function getIllustrativeTemperature(depth: number): number {
  if (depth <= 100) return 22 - (depth / 100) * 4; // ~22°C -> 18°C
  if (depth <= 1000) return 18 - ((depth - 100) / 900) * 14; // thermocline ~18°C -> 4°C
  if (depth <= 4000) return 4 - ((depth - 1000) / 3000) * 2; // ~4°C -> 2°C
  return Math.max(1.5, 2 - ((depth - 4000) / 6000) * 0.4); // ~1.6°C–2°C
}

function getRemainingSunlight(depth: number): number {
  if (depth <= 5) return 100;
  if (depth >= 950) return 0;
  return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-depth / 115))));
}

function getZoneForDepth(depth: number): OceanZone {
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
    if (depth >= OCEAN_ZONES[i].minDepth) {
      return OCEAN_ZONES[i];
    }
  }
  return OCEAN_ZONES[0];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function DepthSimulator({
  onSelectCreature,
  reducedMotion,
}: DepthSimulatorProps) {
  const [depth, setDepth] = useState(250);
  const stageCanvasRef = useRef<HTMLCanvasElement>(null);
  const liveDepthRef = useRef(depth);
  liveDepthRef.current = depth;

  const approxPressure = 1 + depth / 10;
  const illustrativeTemp = getIllustrativeTemperature(depth);
  const sunlightPct = getRemainingSunlight(depth);
  const currentZone = useMemo(() => getZoneForDepth(depth), [depth]);

  const matchingCreatures = useMemo(
    () =>
      OCEAN_CREATURES.filter(
        (c) => depth >= c.minDepth && depth <= c.maxDepth
      ),
    [depth]
  );

  // Dynamic simulator water & headlight canvas
  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 600;
    let height = 360;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + (i % 3) * 0.8,
      speed: 0.03 + (i % 5) * 0.015,
      phase: i * 0.7,
      hue: i % 2 === 0 ? 'cyan' : 'violet',
    }));

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = reducedMotion ? 0 : (now - start) * 0.001;
      const d = liveDepthRef.current;
      const depthNorm = Math.max(0, Math.min(1, d / 10000));

      // Background color shifts: bright blue -> deep indigo -> near-black
      const shallowFactor = Math.max(0, 1 - d / 1200);
      const midFactor = Math.max(0, 1 - d / 4200);

      const topR = Math.round(lerp(1, 12, shallowFactor));
      const topG = Math.round(lerp(4, 96, shallowFactor));
      const topB = Math.round(lerp(12, 165, shallowFactor));

      const botR = Math.round(lerp(1, 5, midFactor));
      const botG = Math.round(lerp(2, 34, midFactor));
      const botB = Math.round(lerp(6, 74, midFactor));

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
      bgGrad.addColorStop(1, `rgb(${botR}, ${botG}, ${botB})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Visible sunlight shafts at shallow -> medium depths
      const sunAlpha = Math.max(0, 1 - d / 900);
      if (sunAlpha > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 5; i++) {
          const sway = Math.sin(t * 0.5 + i) * 20;
          const x = ((i + 0.3) / 5) * width + sway;
          const rayGrad = ctx.createLinearGradient(x, 0, x + 70, height);
          rayGrad.addColorStop(0, `rgba(125, 211, 252, ${0.22 * sunAlpha})`);
          rayGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(x - 24, 0);
          ctx.lineTo(x + 24, 0);
          ctx.lineTo(x + 110, height);
          ctx.lineTo(x + 18, height);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Submarine position vertically mapped within stage (22% -> 76%)
      const subX = width * 0.28;
      const subY =
        height * (0.24 + depthNorm * 0.5) + Math.sin(t * 1.4) * (reducedMotion ? 0 : 4);

      // Submarine headlight cone — subtle in daylight, vivid beam in dark deep water
      const headlightStrength = 0.14 + Math.min(0.86, (d / 3500) * 0.86);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const beamLen = width * 0.62;
      const beamGrad = ctx.createLinearGradient(subX + 34, subY, subX + 34 + beamLen, subY);
      beamGrad.addColorStop(0, `rgba(0, 229, 255, ${0.55 * headlightStrength})`);
      beamGrad.addColorStop(0.45, `rgba(125, 211, 252, ${0.2 * headlightStrength})`);
      beamGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(subX + 34, subY - 5);
      ctx.lineTo(subX + 34 + beamLen, subY - 95);
      ctx.lineTo(subX + 34 + beamLen, subY + 95);
      ctx.lineTo(subX + 34, subY + 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bioluminescent particles & bubbles
      for (const m of motes) {
        const px = ((m.x + t * m.speed * (d < 400 ? 0.4 : 0.15)) % 1) * width;
        const py =
          d < 350
            ? ((1 - ((m.y + t * m.speed) % 1)) * height)
            : ((m.y + Math.sin(t + m.phase) * 0.02) % 1) * height;

        if (d < 350) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * shallowFactor})`;
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const bioGlow = 0.35 + 0.65 * Math.sin(t * 2 + m.phase);
          const alpha = Math.min(0.85, (d / 2000) * 0.65) * bioGlow;
          ctx.fillStyle =
            m.hue === 'cyan'
              ? `rgba(0, 229, 255, ${alpha})`
              : `rgba(168, 85, 247, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Animated Submarine Hull Silhouette
      ctx.save();
      ctx.translate(subX, subY);

      // Conning tower
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(-10, -21, 18, 11, 3);
      ctx.fill();

      // Hull
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(-34, -12, 68, 24, 12);
      ctx.fill();

      // Forward Acrylic Viewport
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath();
      ctx.arc(24, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Rear propeller blades
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.5;
      const bladeAmp = 7 * Math.cos(t * 14);
      ctx.beginPath();
      ctx.moveTo(-39, -bladeAmp);
      ctx.lineTo(-39, bladeAmp);
      ctx.stroke();

      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <section
      id="depth-simulator"
      aria-label="How Deep Can You Go Depth Simulator"
      className="relative py-24 sm:py-32 border-t border-white/[0.08]"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] pl-5 pr-16 sm:pl-8 sm:pr-20 md:pr-56 lg:pl-12 lg:pr-60">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono-tech text-xs tracking-[0.24em] uppercase text-[#00E5FF]">
            Interactive Dive Console · 0 – 10,000 m
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-[0.06em] text-[#E6F1FF]">
            HOW DEEP CAN YOU GO?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#E6F1FF]/72 max-w-2xl">
            Pilot the submersible downward to observe how water pressure, sunlight, temperature, and marine life transform across Earth’s deepest vertical column.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Dynamic Submarine Stage & Slider Controls */}
          <div className="lg:col-span-7 glass-surface rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-6">
            {/* Live Water Column Viewport */}
            <div className="relative h-[280px] sm:h-[340px] rounded-2xl overflow-hidden border border-white/10">
              <canvas
                ref={stageCanvasRef}
                aria-label={`Submarine at ${depth} meters depth`}
                className="w-full h-full block"
              />

              {/* Subtle Overlay Depth & Zone Readout */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
                <div className="rounded-xl bg-[#030712]/72 border border-white/12 px-3.5 py-2">
                  <div
                    className="font-mono-tech text-[10px] tracking-[0.2em] uppercase"
                    style={{ color: currentZone.accentColor }}
                  >
                    {currentZone.name}
                  </div>
                  <div className="font-mono-tech text-lg sm:text-xl font-semibold tabular-nums text-[#E6F1FF]">
                    {depth.toLocaleString()} m
                  </div>
                </div>

                <div className="rounded-xl bg-[#030712]/72 border border-white/12 px-3.5 py-2 text-right">
                  <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#E6F1FF]/55">
                    Headlight Output
                  </div>
                  <div className="font-mono-tech text-xs font-medium text-[#00E5FF] mt-0.5">
                    {depth < 300 ? 'LOW BEAM' : depth < 1500 ? 'MEDIUM BEAM' : 'HIGH BEAM'}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Slider Control */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="depth-simulator-slider"
                  className="font-display text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase text-[#E6F1FF]"
                >
                  Submersible Target Depth
                </label>
                <span className="font-mono-tech text-sm tabular-nums text-[#00E5FF]">
                  {depth.toLocaleString()} / 10,000 m
                </span>
              </div>

              <input
                id="depth-simulator-slider"
                type="range"
                min={0}
                max={10000}
                step={10}
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer accent-[#00E5FF] bg-white/15"
              />

              {/* Quick Depth Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {DEPTH_PRESETS.map((preset) => {
                  const active = Math.abs(depth - preset.depth) < 120;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDepth(preset.depth)}
                      className={`btn-interactive px-3 py-1.5 rounded-lg font-mono-tech text-[11px] tracking-wider cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#00E5FF]/20 border border-[#00E5FF]/70 text-[#E6F1FF]'
                          : 'bg-white/[0.04] border border-white/10 text-[#E6F1FF]/68 hover:border-white/30 hover:text-[#E6F1FF]'
                      }`}
                    >
                      {preset.label} · {preset.depth.toLocaleString()}m
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Telemetry Readouts & Inhabiting Creatures */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* 4 Live Environmental Readouts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-surface rounded-2xl p-5">
                <div className="flex items-center justify-between text-[#E6F1FF]/55">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                    Approx. Pressure
                  </span>
                  <Gauge className="w-4 h-4 text-[#00E5FF]" />
                </div>
                <div className="mt-2 font-mono-tech text-2xl font-semibold tabular-nums text-[#E6F1FF]">
                  ~{approxPressure.toFixed(0)}{' '}
                  <span className="text-xs font-normal text-[#E6F1FF]/60">atm</span>
                </div>
                <p className="mt-1 text-[11px] text-[#E6F1FF]/55">
                  ≈ 1 atm + 1 atm per 10 m
                </p>
              </div>

              <div className="glass-surface rounded-2xl p-5">
                <div className="flex items-center justify-between text-[#E6F1FF]/55">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                    Illustrative Temp.
                  </span>
                  <Thermometer className="w-4 h-4 text-[#FF6B6B]" />
                </div>
                <div className="mt-2 font-mono-tech text-2xl font-semibold tabular-nums text-[#E6F1FF]">
                  ~{illustrativeTemp.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-[#E6F1FF]/60">°C</span>
                </div>
                <p className="mt-1 text-[11px] text-[#E6F1FF]/55">
                  Typical zone profile
                </p>
              </div>

              <div className="glass-surface rounded-2xl p-5">
                <div className="flex items-center justify-between text-[#E6F1FF]/55">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                    Sunlight Left
                  </span>
                  <Sun className="w-4 h-4 text-[#FBBF24]" />
                </div>
                <div className="mt-2 font-mono-tech text-2xl font-semibold tabular-nums text-[#E6F1FF]">
                  {sunlightPct}
                  <span className="text-xs font-normal text-[#E6F1FF]/60">%</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#38BDF8] transition-all duration-150"
                    style={{ width: `${sunlightPct}%` }}
                  />
                </div>
              </div>

              <div className="glass-surface rounded-2xl p-5">
                <div className="flex items-center justify-between text-[#E6F1FF]/55">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                    Ocean Zone
                  </span>
                  <Waves className="w-4 h-4" style={{ color: currentZone.accentColor }} />
                </div>
                <div
                  className="mt-2 font-display text-lg font-semibold leading-tight"
                  style={{ color: currentZone.accentColor }}
                >
                  {currentZone.name}
                </div>
                <p className="mt-1 font-mono-tech text-[11px] text-[#E6F1FF]/60">
                  {currentZone.depthRange}
                </p>
              </div>
            </div>

            {/* Creatures Observed at Current Depth */}
            <div className="flex-1 glass-surface rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#E6F1FF]/65">
                  Possible Life at {depth.toLocaleString()} m
                </span>
                <span className="font-mono-tech text-xs tabular-nums text-[#00E5FF]">
                  {matchingCreatures.length} matched
                </span>
              </div>

              {matchingCreatures.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  {matchingCreatures.map((creature) => (
                    <button
                      key={creature.id}
                      type="button"
                      onClick={() => onSelectCreature(creature)}
                      className="btn-interactive group flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-left hover:border-[#00E5FF]/60 cursor-pointer"
                    >
                      <div>
                        <div className="font-display text-sm font-semibold text-[#E6F1FF] group-hover:text-[#00E5FF] transition-colors">
                          {creature.name}
                        </div>
                        <div className="font-mono-tech text-[11px] text-[#E6F1FF]/55">
                          {creature.depthRange} · {creature.size}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#E6F1FF]/45 group-hover:text-[#00E5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex-1 flex items-center rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <p className="text-xs sm:text-sm text-[#E6F1FF]/70 leading-relaxed">
                    Below 8,300 meters, extreme hydrostatic pressure excludes known vertebrates—only specialized amphipods, sea cucumbers, and microbial life endure on the Hadal trench floor.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
