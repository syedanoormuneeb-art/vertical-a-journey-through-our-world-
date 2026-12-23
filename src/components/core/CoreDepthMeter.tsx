import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CORE_LAYERS, type CoreLayerId } from '../../data/coreData';
import { clamp } from '../../utils/scrollAnchors';

interface CoreDepthMeterProps {
  depth: number;
  activeLayerId: CoreLayerId;
  activeLayerName: string;
  accentColor: string;
  onSelectLayer: (layerId: CoreLayerId) => void;
  onScrubDepth: (km: number, isDragging: boolean) => void;
}

const MAX_DEPTH_KM = 6371;

export function CoreDepthMeter({
  depth,
  activeLayerId,
  activeLayerName,
  accentColor,
  onSelectLayer,
  onScrubDepth,
}: CoreDepthMeterProps) {
  const [dragging, setDragging] = useState(false);

  const clamped = clamp(depth, 0, MAX_DEPTH_KM);
  const pct = (clamped / MAX_DEPTH_KM) * 100;

  const depthFromPointer = (clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    return ratio * MAX_DEPTH_KM;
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
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = clamped + 180;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = clamped - 180;
    else if (e.key === 'PageDown') next = clamped + 700;
    else if (e.key === 'PageUp') next = clamped - 700;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = MAX_DEPTH_KM;

    if (next !== null) {
      e.preventDefault();
      const target = clamp(next, 0, MAX_DEPTH_KM);
      onScrubDepth(target, true);
      onScrubDepth(target, false);
    }
  };

  return (
    <>
      {/* Desktop Fixed Vertical Geological Depth Meter */}
      <aside
        aria-label="Geological Depth Meter"
        className="hidden md:flex fixed right-5 lg:right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end pointer-events-auto"
      >
        <div className="rounded-2xl border border-white/15 bg-[#030712]/80 px-4 py-4 shadow-2xl w-[184px]">
          <div className="text-right">
            <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#E6F1FF]/55">
              DEPTH
            </div>
            <div className="font-mono-tech text-xl font-medium tabular-nums text-[#E6F1FF] mt-0.5">
              {Math.round(clamped).toLocaleString()}{' '}
              <span className="text-xs text-[#E6F1FF]/60">km</span>
            </div>
            <div
              className="font-display text-[11px] font-semibold tracking-[0.14em] uppercase mt-1 truncate"
              style={{ color: accentColor }}
            >
              {activeLayerName}
            </div>
          </div>

          {/* Vertical Track: 0 km Surface at top -> 6,371 km Earth Centre at bottom */}
          <div className="relative mt-4 h-[250px] flex justify-end pr-2">
            <div className="relative h-full w-full mr-3">
              {CORE_LAYERS.map((layer, idx) => {
                const topPct =
                  idx === 0
                    ? 2
                    : Math.min(86, Math.max(12, (layer.minKm / MAX_DEPTH_KM) * 100));
                const isActive = layer.id === activeLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => onSelectLayer(layer.id)}
                    className={`absolute right-0 -translate-y-1/2 text-right font-mono-tech text-[10px] tracking-wider transition-all duration-150 hover:-translate-x-0.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#E6F1FF] font-semibold'
                        : 'text-[#E6F1FF]/48 hover:text-[#E6F1FF]/85'
                    }`}
                    style={{ top: `${topPct}%` }}
                  >
                    {layer.minKm === 0 ? '0 km Surface' : `${layer.minKm.toLocaleString()} km`}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onScrubDepth(MAX_DEPTH_KM, true);
                  onScrubDepth(MAX_DEPTH_KM, false);
                }}
                className={`absolute right-0 bottom-0 translate-y-1/2 text-right font-mono-tech text-[10px] tracking-wider transition-all duration-150 hover:-translate-x-0.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                  activeLayerId === 'inner-core'
                    ? 'text-[#FEF08A] font-semibold'
                    : 'text-[#FEF08A]/70 hover:text-[#FEF08A]'
                }`}
              >
                6,371 km Centre
              </button>
            </div>

            {/* Interactive Hit Rail */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Drag to adjust Earth interior depth"
              aria-valuemin={0}
              aria-valuemax={MAX_DEPTH_KM}
              aria-valuenow={Math.round(clamped)}
              aria-valuetext={`${Math.round(clamped)} kilometers, ${activeLayerName}`}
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
                    height: `${pct}%`,
                    background: `linear-gradient(180deg, #D97706 0%, #EA580C 38%, #DC2626 65%, ${accentColor} 100%)`,
                    boxShadow: `0 0 12px ${accentColor}`,
                  }}
                />

                {/* Descending Thermal Probe Marker */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
                  style={{ top: `${pct}%` }}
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
                      <rect x="6" y="3" width="4" height="5" rx="1" fill="#E6F1FF" />
                      <path d="M8 18L3.5 9H12.5L8 18Z" fill={accentColor} />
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

      {/* Mobile Compact Edge Depth Meter */}
      <aside
        aria-label="Compact Geological Depth Meter"
        className="md:hidden fixed right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-[#030712]/82 px-2 py-2.5"
      >
        <span className="font-mono-tech text-[8px] uppercase text-[#E6F1FF]/60">
          0km
        </span>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Drag to adjust Earth interior depth"
          aria-valuemin={0}
          aria-valuemax={MAX_DEPTH_KM}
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
                height: `${pct}%`,
                backgroundColor: accentColor,
              }}
            />
            <div
              className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white transition-transform ${
                dragging ? 'w-3.5 h-3.5 scale-110' : 'w-2.5 h-2.5'
              }`}
              style={{
                top: `${pct}%`,
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
          </div>
        </div>
        <span className="font-mono-tech text-[9px] tabular-nums text-[#FEF08A]">
          {Math.round(clamped)}km
        </span>
      </aside>
    </>
  );
}
