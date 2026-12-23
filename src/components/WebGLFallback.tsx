import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { assetPath } from '../utils/assetPath';

const FALLBACK_DESTINATIONS = [
  {
    route: '/ocean',
    title: 'DEEP OCEAN',
    action: 'GO DEEP',
    color: '#00E5FF',
    posClass: 'top-[28%] right-[16%] sm:right-[24%]',
  },
  {
    route: '/sky',
    title: 'SKY',
    action: 'LOOK UP',
    color: '#7C3AED',
    posClass: 'top-[18%] left-[12%] sm:left-[48%]',
  },
  {
    route: '/core',
    title: 'EARTH CORE',
    action: 'DIG DOWN',
    color: '#FF6B6B',
    posClass: 'bottom-[24%] right-[14%] sm:right-[28%]',
  },
];

export function WebGLFallback() {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030712]">
      {/* Real NASA Earth Image seamlessly framed on right */}
      <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-10 pointer-events-none">
        <div className="relative w-[88vw] max-w-[680px] aspect-square">
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(0, 229, 255, 0.16) 0%, rgba(11, 31, 51, 0.25) 45%, rgba(3, 7, 18, 0) 72%)',
            }}
          />
          <img
            src={assetPath('assets/earth/earth_fallback.jpg')}
            alt="Earth photographed from space"
            className="w-full h-full object-contain rounded-full select-none"
            style={{
              maskImage: 'radial-gradient(circle, black 64%, transparent 72%)',
              WebkitMaskImage: 'radial-gradient(circle, black 64%, transparent 72%)',
            }}
          />
        </div>
      </div>

      {/* Floating Connected Markers over Earth */}
      {FALLBACK_DESTINATIONS.map((dest) => (
        <Link
          key={dest.route}
          to={dest.route}
          className={`group hidden sm:inline-flex items-center gap-3 absolute z-20 rounded-xl glass-surface px-4 py-2.5 transition-all duration-200 hover:scale-105 ${dest.posClass}`}
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: dest.color,
              boxShadow: `0 0 12px ${dest.color}`,
            }}
          />
          <div>
            <div
              className="font-mono-tech text-[10px] tracking-[0.2em] uppercase"
              style={{ color: dest.color }}
            >
              {dest.title}
            </div>
            <div className="font-display text-xs font-semibold tracking-[0.14em] text-[#E6F1FF] flex items-center gap-1.5">
              <span>{dest.action}</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
