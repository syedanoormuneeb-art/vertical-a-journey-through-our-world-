import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { SKY_LAYERS, type SkyLayerId } from '../../data/skyData';
import { clamp } from '../../utils/scrollAnchors';

interface AltitudeMeterProps {
  altitude: number;
  activeLayerId: SkyLayerId;
  activeLayerName: string;
  accentColor: string;
  onSelectLayer: (layerId: SkyLayerId) => void;
  onScrubAltitude: (km: number, isDragging: boolean) => void;
}

const MAX_KM = 100;

export function AltitudeMeter({
  altitude,
  activeLayerId,
  activeLayerName,
  accentColor,
  onSelectLayer,
  onScrubAltitude,
}: AltitudeMeterProps) {
  const [dragging, setDragging] = useState(false);

  const clamped = clamp(altitude, 0, MAX_KM);
  // Climbs upward from bottom (0 km) to top (100 km Kármán Line)
  const bottomPct = clamped;

  const altFromPointer = (clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const ratio = clamp((rect.bottom - clientY) / Math.max(1, rect.height), 0, 1);
    return ratio * MAX_KM;
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onScrubAltitude(altFromPointer(e.clientY, e.currentTarget), true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onScrubAltitude(altFromPointer(e.clientY, e.currentTarget), true);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    onScrubAltitude(altFromPointer(e.clientY, e.currentTarget), false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') next = clamped + 2.5;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') next = clamped - 2.5;
    else if (e.key === 'PageUp') next = clamped + 10;
    else if (e.key === 'PageDown') next = clamped - 10;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = MAX_KM;

    if (next !== null) {
      e.preventDefault();
      const target = clamp(next, 0, MAX_KM);
      onScrubAltitude(target, true);
      onScrubAltitude(target, false);
    }
  };

  return (
    <>
      {/* Desktop Fixed Vertical Altitude Meter */}
      <aside
        aria-label="Atmospheric Altitude Meter"
        className="hidden md:flex fixed right-5 lg:right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end pointer-events-auto"
      >
        <div className="rounded-2xl border border-white/15 bg-[#030712]/78 px-4 py-4 shadow-2xl w-[176px]">
          <div className="text-right">
            <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#E6F1FF]/55">
              ALTITUDE
            </div>
            <div className="font-mono-tech text-xl font-medium tabular-nums text-[#E6F1FF] mt-0.5">
              {clamped.toFixed(1)}{' '}
              <span className="text-xs text-[#E6F1FF]/60">km</span>
            </div>
            <div
              className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase mt-1 truncate"
              style={{ color: accentColor }}
            >
              {activeLayerName}
            </div>
          </div>

          {/* Vertical Track: 100 km Kármán Line at top, 0 km at bottom */}
          <div className="relative mt-4 h-[250px] flex justify-end pr-2">
            {/* Layer Ticks */}
            <div className="relative h-full w-full mr-3">
              {/* Kármán Line Top Anchor */}
              <button
                type="button"
                onClick={() => {
                  onScrubAltitude(MAX_KM, true);
                  onScrubAltitude(MAX_KM, false);
                }}
                className={`absolute right-0 top-0 -translate-y-1/2 text-right font-mono-tech text-[10px] tracking-wider transition-all duration-150 hover:-translate-x-0.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                  activeLayerId === 'edge-of-space'
                    ? 'text-[#FDE68A] font-semibold'
                    : 'text-[#FDE68A]/70 hover:text-[#FDE68A]'
                }`}
              >
                100 km Kármán
              </button>

              {SKY_LAYERS.filter((l) => l.id !== 'edge-of-space').map((layer) => {
                const bottomPos = layer.minKm;
                const isActive = layer.id === activeLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => onSelectLayer(layer.id)}
                    className={`absolute right-0 translate-y-1/2 text-right font-mono-tech text-[10px] tracking-wider transition-all duration-150 hover:-translate-x-0.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#E6F1FF] font-medium'
                        : 'text-[#E6F1FF]/48 hover:text-[#E6F1FF]/85'
                    }`}
                    style={{ bottom: `${Math.max(4, Math.min(92, bottomPos))}%` }}
                  >
                    {layer.minKm} km
                  </button>
                );
              })}
            </div>

            {/* Interactive Hit Rail */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Drag to adjust atmospheric altitude"
              aria-valuemin={0}
              aria-valuemax={MAX_KM}
              aria-valuenow={Number(clamped.toFixed(1))}
              aria-valuetext={`${clamped.toFixed(1)} kilometers, ${activeLayerName}`}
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
                {/* Kármán threshold line */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 -left-2 -right-2 h-[2px] bg-[#FDE68A]/80"
                />

                <div
                  className="absolute bottom-0 left-0 right-0 rounded-full transition-[background-color] duration-300"
                  style={{
                    height: `${bottomPct}%`,
                    background: `linear-gradient(0deg, #38BDF8 0%, ${accentColor} 100%)`,
                    boxShadow: `0 0 12px ${accentColor}`,
                  }}
                />

                {/* Rising Aerospace Capsule Marker */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 transition-transform duration-75"
                  style={{ bottom: `${bottomPct}%` }}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border bg-[#030712] shadow-lg transition-transform duration-150 ${
                      dragging ? 'scale-115 border-white/60' : 'border-white/25 hover:scale-110'
                    }`}
                    style={{
                      boxShadow: dragging
                        ? `0 0 22px ${accentColor}`
                        : `0 0 14px ${accentColor}`,
                    }}
                  >
                    <svg
                      viewBox="0 0 16 20"
                      className="w-3.5 h-4"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2L12.5 11H3.5L8 2Z"
                        fill={accentColor}
                      />
                      <rect x="6" y="11" width="4" height="4" rx="1" fill="#E6F1FF" />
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

      {/* Mobile Compact Edge Altitude Meter */}
      <aside
        aria-label="Compact Atmospheric Altitude Meter"
        className="md:hidden fixed right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-[#030712]/80 px-2 py-2.5"
      >
        <span className="font-mono-tech text-[8px] uppercase text-[#FDE68A]">
          100km
        </span>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Drag to adjust atmospheric altitude"
          aria-valuemin={0}
          aria-valuemax={MAX_KM}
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
              className="absolute bottom-0 left-0 right-0 rounded-full"
              style={{
                height: `${bottomPct}%`,
                backgroundColor: accentColor,
              }}
            />
            <div
              className={`absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border border-white transition-transform ${
                dragging ? 'w-3.5 h-3.5 scale-110' : 'w-2.5 h-2.5'
              }`}
              style={{
                bottom: `${bottomPct}%`,
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
          </div>
        </div>
        <span className="font-mono-tech text-[9px] tabular-nums text-[#E6F1FF]">
          {Math.round(clamped)}km
        </span>
      </aside>
    </>
  );
}
