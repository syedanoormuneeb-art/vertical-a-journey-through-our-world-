import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { OCEAN_ZONES, type OceanZoneId } from '../../data/oceanData';
import { clamp } from '../../utils/scrollAnchors';

interface DepthMeterProps {
  depth: number;
  activeZoneId: OceanZoneId;
  activeZoneName: string;
  accentColor: string;
  onSelectZone: (zoneId: OceanZoneId) => void;
  onScrubDepth: (depth: number, isDragging: boolean) => void;
}

const MAX_DEPTH = 10000;

const TICKS = [
  { depth: 0, label: '0m', zoneId: 'sunlight' as OceanZoneId },
  { depth: 200, label: '200m', zoneId: 'sunlight' as OceanZoneId },
  { depth: 1000, label: '1km', zoneId: 'twilight' as OceanZoneId },
  { depth: 4000, label: '4km', zoneId: 'midnight' as OceanZoneId },
  { depth: 6000, label: '6km', zoneId: 'abyss' as OceanZoneId },
  { depth: 10000, label: '10km', zoneId: 'trenches' as OceanZoneId },
];

export function DepthMeter({
  depth,
  activeZoneId,
  activeZoneName,
  accentColor,
  onSelectZone,
  onScrubDepth,
}: DepthMeterProps) {
  const [dragging, setDragging] = useState(false);

  const clamped = clamp(depth, 0, MAX_DEPTH);
  const progressPct = (clamped / MAX_DEPTH) * 100;
  const darknessAlpha = Math.min(0.92, 0.52 + (clamped / MAX_DEPTH) * 0.4);

  const depthFromPointer = (clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    return ratio * MAX_DEPTH;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onScrubDepth(depthFromPointer(e.clientY, e.currentTarget), true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onScrubDepth(depthFromPointer(e.clientY, e.currentTarget), true);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    onScrubDepth(depthFromPointer(e.clientY, e.currentTarget), false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = clamped + 250;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = clamped - 250;
    else if (e.key === 'PageDown') next = clamped + 1000;
    else if (e.key === 'PageUp') next = clamped - 1000;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = MAX_DEPTH;

    if (next !== null) {
      e.preventDefault();
      const target = clamp(next, 0, MAX_DEPTH);
      onScrubDepth(target, true);
      onScrubDepth(target, false);
    }
  };

  return (
    <>
      {/* Desktop Fixed Vertical Depth Meter */}
      <aside
        aria-label="Ocean Depth Meter"
        className="hidden md:flex fixed right-5 lg:right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 pointer-events-auto"
      >
        <div
          className="rounded-2xl border border-white/15 px-4 py-4 shadow-2xl transition-colors duration-300 w-[164px]"
          style={{
            backgroundColor: `rgba(3, 7, 18, ${darknessAlpha})`,
          }}
        >
          {/* Current Depth Readout */}
          <div className="text-right">
            <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#E6F1FF]/55">
              DEPTH
            </div>
            <div className="font-mono-tech text-xl font-medium tabular-nums text-[#E6F1FF] mt-0.5">
              {Math.round(clamped).toLocaleString()} <span className="text-xs text-[#E6F1FF]/60">m</span>
            </div>
            <div
              className="font-display text-[11px] font-semibold tracking-[0.16em] uppercase mt-1 truncate"
              style={{ color: accentColor }}
            >
              {activeZoneName}
            </div>
          </div>

          {/* Vertical Rail + Draggable Submarine Marker */}
          <div className="relative mt-4 h-[250px] flex justify-end pr-2">
            {/* Tick Labels & Interactive Zone Anchors */}
            <div className="relative h-full w-full mr-3">
              {OCEAN_ZONES.map((zone) => {
                const topPct = (zone.minDepth / MAX_DEPTH) * 100;
                const isActive = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => onSelectZone(zone.id)}
                    className={`absolute right-0 -translate-y-1/2 text-right font-mono-tech text-[10px] tracking-wider transition-all duration-150 hover:-translate-x-0.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#E6F1FF] font-medium'
                        : 'text-[#E6F1FF]/45 hover:text-[#E6F1FF]/85'
                    }`}
                    style={{ top: `${Math.max(4, Math.min(96, topPct))}%` }}
                  >
                    {zone.minDepth.toLocaleString()}m
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  onScrubDepth(MAX_DEPTH, true);
                  onScrubDepth(MAX_DEPTH, false);
                }}
                className="absolute right-0 bottom-0 translate-y-1/2 font-mono-tech text-[10px] tracking-wider text-[#E6F1FF]/45 hover:text-[#E6F1FF]/85 hover:-translate-x-0.5 active:scale-95 transition-all cursor-pointer"
              >
                10,000m
              </button>
            </div>

            {/* Interactive Hit Rail */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Drag to adjust ocean depth"
              aria-valuemin={0}
              aria-valuemax={MAX_DEPTH}
              aria-valuenow={Math.round(clamped)}
              aria-valuetext={`${Math.round(clamped)} meters, ${activeZoneName}`}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className={`relative w-7 -mx-2.5 h-full flex justify-center touch-none select-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div className="relative w-1.5 h-full rounded-full bg-white/12 pointer-events-none">
                <div
                  className="absolute top-0 left-0 right-0 rounded-full transition-[background-color] duration-300"
                  style={{
                    height: `${progressPct}%`,
                    background: `linear-gradient(180deg, #00E5FF 0%, ${accentColor} 100%)`,
                    boxShadow: `0 0 12px ${accentColor}`,
                  }}
                />

                {/* Moving Submarine Marker */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
                  style={{ top: `${progressPct}%` }}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border shadow-lg transition-transform duration-150 ${
                      dragging ? 'scale-115 border-white/60' : 'border-white/25 hover:scale-110'
                    }`}
                    style={{
                      backgroundColor: '#030712',
                      boxShadow: dragging
                        ? `0 0 22px ${accentColor}`
                        : `0 0 14px ${accentColor}`,
                    }}
                  >
                    <svg
                      viewBox="0 0 24 14"
                      className="w-4 h-3"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect x="4" y="4" width="14" height="6" rx="3" fill={accentColor} />
                      <rect x="9" y="1.5" width="4" height="2.5" rx="1" fill="#E6F1FF" />
                      <line x1="1.5" y1="7" x2="4" y2="7" stroke="#E6F1FF" strokeWidth="1.4" />
                      <circle cx="15" cy="7" r="1.2" fill="#030712" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-2 text-right font-mono-tech text-[9px] tracking-[0.14em] uppercase text-[#E6F1FF]/35">
            Drag rail
          </div>
        </div>
      </aside>

      {/* Mobile Compact Edge Depth Meter (touch-draggable) */}
      <aside
        aria-label="Compact Ocean Depth Meter"
        className="md:hidden fixed right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5 rounded-xl border border-white/15 px-2 py-2.5"
        style={{
          backgroundColor: `rgba(3, 7, 18, ${darknessAlpha})`,
        }}
      >
        <span className="font-mono-tech text-[9px] tabular-nums text-[#E6F1FF]">
          {Math.round(clamped)}m
        </span>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Drag to adjust ocean depth"
          aria-valuemin={0}
          aria-valuemax={MAX_DEPTH}
          aria-valuenow={Math.round(clamped)}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="relative w-6 h-28 flex justify-center touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <div className="relative w-1 h-full rounded-full bg-white/12 pointer-events-none">
            <div
              className="absolute top-0 left-0 right-0 rounded-full"
              style={{
                height: `${progressPct}%`,
                backgroundColor: accentColor,
              }}
            />
            <div
              className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white transition-transform ${
                dragging ? 'w-3.5 h-3.5 scale-110' : 'w-2.5 h-2.5'
              }`}
              style={{
                top: `${progressPct}%`,
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
          </div>
        </div>
        <span
          className="font-mono-tech text-[8px] uppercase tracking-wider max-w-[44px] truncate text-center"
          style={{ color: accentColor }}
        >
          {TICKS.find((t) => t.zoneId === activeZoneId)?.label ?? '0m'}
        </span>
      </aside>
    </>
  );
}
