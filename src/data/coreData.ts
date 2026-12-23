export type CoreLayerId =
  | 'crust'
  | 'upper-mantle'
  | 'lower-mantle'
  | 'outer-core'
  | 'inner-core';

export interface CoreLifeStatus {
  hasLife: boolean;
  headline: string;
  points: string[];
}

export interface CoreLayer {
  id: CoreLayerId;
  indexLabel: string;
  name: string;
  depthRange: string;
  minKm: number;
  maxKm: number;
  thickness: string;
  temperatureEst: string;
  physicalState: string;
  composition: string;
  visualCaption: string;
  accentColor: string;
  glowColor: string;
  subtitle: string;
  bullets: string[];
  didYouKnow: string;
  lifeStatus: CoreLifeStatus;
}

export const CORE_LAYERS: CoreLayer[] = [
  {
    id: 'crust',
    indexLabel: 'LAYER 01 · 0 – 70 KM',
    name: 'CRUST',
    depthRange: '0 – ~70 km deep',
    minKm: 0,
    maxKm: 70,
    thickness: '~5–70 km',
    temperatureEst: '~0°C – 400°C (est.)',
    physicalState: 'Rigid solid silicate rock',
    composition: 'Oceanic basalt & continental granite',
    visualCaption: 'Continental & oceanic lithosphere · Moho boundary',
    accentColor: '#D97706',
    glowColor: 'rgba(217, 119, 6, 0.38)',
    subtitle: 'Earth’s thin, brittle outer skin carrying every ocean and continent.',
    bullets: [
      'Makes up less than 1% of Earth’s total planetary volume.',
      'Thin dense basalt (~5–10 km) floors ocean basins; lighter granite (~30–70 km) builds continents.',
      'Fractured into shifting tectonic plates where earthquakes and volcanoes ignite.',
    ],
    didYouKnow:
      'Humanity’s deepest borehole—the Kola Superdeep Borehole at 12.26 km—reached barely 0.2% of the way to Earth’s centre.',
    lifeStatus: {
      hasLife: true,
      headline: 'MICROBIAL LIMIT ~5 KM DEEP',
      points: [
        'Confirmed deep microbial life persists inside water-filled rock pores up to ~5 km deep',
        'Deeper dry crust exceeds ~122°C thermal limits for known cellular life',
      ],
    },
  },
  {
    id: 'upper-mantle',
    indexLabel: 'LAYER 02 · 70 – 660 KM',
    name: 'UPPER MANTLE',
    depthRange: '~70 – 660 km deep',
    minKm: 70,
    maxKm: 660,
    thickness: '~590–630 km',
    temperatureEst: '~500°C – 1,300°C (est.)',
    physicalState: 'Ductile solid silicate rock',
    composition: 'Peridotite, olivine & pyroxene',
    visualCaption: 'Convective olivine silicates & decompression magma seams',
    accentColor: '#EA580C',
    glowColor: 'rgba(234, 88, 12, 0.42)',
    subtitle: 'Superheated silicate rock creeping at centimetres per year.',
    bullets: [
      'Overwhelmingly solid rock that slowly deforms like glacial ice across millions of years.',
      'Convective plumes rise beneath ridges while cold oceanic plates sink back downward.',
      'Partial melting in narrow decompression zones feeds volcanoes and mid-ocean ridges.',
    ],
    didYouKnow:
      'Minerals like ringwoodite deep in the transition zone (410–660 km) lock vast reservoirs of water inside their crystal lattice.',
    lifeStatus: {
      hasLife: false,
      headline: 'NO KNOWN LIFE',
      points: [
        'Extreme temperatures (~500°C – 1,300°C)',
        'Enormous overburden pressure',
        'No confirmed living organisms',
      ],
    },
  },
  {
    id: 'lower-mantle',
    indexLabel: 'LAYER 03 · 660 – 2,890 KM',
    name: 'LOWER MANTLE',
    depthRange: '~660 – 2,890 km deep',
    minKm: 660,
    maxKm: 2890,
    thickness: '~2,230 km',
    temperatureEst: '~1,600°C – 3,700°C (est.)',
    physicalState: 'Ultra-dense crystalline solid',
    composition: 'Bridgmanite & ferropericlase',
    visualCaption: 'High-pressure bridgmanite strata & core-mantle plumes',
    accentColor: '#DC2626',
    glowColor: 'rgba(220, 38, 38, 0.46)',
    subtitle: 'Crushing pressure locks glowing rock into Earth’s deepest solid layer.',
    bullets: [
      'Endures pressures above one million atmospheres, squeezing rock into ultra-dense crystals.',
      'Remains solid despite blistering heat well above surface melting points.',
      'Giant thermochemical plumes erupt from the 2,890 km core-mantle boundary.',
    ],
    didYouKnow:
      'Bridgmanite—Earth’s most abundant mineral—accounts for roughly 38% of our planet’s entire volume inside the lower mantle.',
    lifeStatus: {
      hasLife: false,
      headline: 'NO KNOWN LIFE',
      points: [
        'Extreme temperatures (~1,600°C – 3,700°C)',
        'Over 1,000,000 atm crushing pressure',
        'No confirmed living organisms',
      ],
    },
  },
  {
    id: 'outer-core',
    indexLabel: 'LAYER 04 · 2,890 – 5,150 KM',
    name: 'OUTER CORE',
    depthRange: '~2,890 – 5,150 km deep',
    minKm: 2890,
    maxKm: 5150,
    thickness: '~2,260 km',
    temperatureEst: '~4,000°C – 5,000°C (est.)',
    physicalState: 'Low-viscosity liquid metal',
    composition: 'Molten iron-nickel alloy (~85% Fe, ~5% Ni)',
    visualCaption: 'Swirling liquid iron-nickel geodynamo vortices',
    accentColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    subtitle: 'Swirling oceans of molten iron generating our planet’s magnetic shield.',
    bullets: [
      'A churning metallic ocean roughly as fluid as water beneath the solid mantle.',
      'Earth’s spin twists rising thermal currents into self-sustaining electric currents.',
      'Projects the magnetosphere thousands of kilometres into space, deflecting solar wind.',
    ],
    didYouKnow:
      'Seismologists proved the outer core is liquid because shear waves—which only travel through solids—vanish completely at 2,890 km depth.',
    lifeStatus: {
      hasLife: false,
      headline: 'NO KNOWN LIFE',
      points: [
        'Molten iron-nickel (~4,000°C – 5,000°C)',
        'Enormous geodynamic pressure',
        'No confirmed living organisms',
      ],
    },
  },
  {
    id: 'inner-core',
    indexLabel: 'LAYER 05 · 5,150 – 6,371 KM',
    name: 'INNER CORE',
    depthRange: '~5,150 – 6,371 km deep',
    minKm: 5150,
    maxKm: 6371,
    thickness: '~1,220 km radius',
    temperatureEst: '~5,000°C – 5,700°C (est.)',
    physicalState: 'Solid crystalline iron-nickel',
    composition: 'Iron-nickel lattice (~360 GPa pressure)',
    visualCaption: 'Incandescent solid iron-nickel crystal sphere',
    accentColor: '#FEF08A',
    glowColor: 'rgba(254, 240, 138, 0.6)',
    subtitle: 'Hot as the Sun’s surface—frozen solid by unimaginable gravity.',
    bullets: [
      'An incandescent Moon-sized sphere crushed under ~3.6 million atmospheres of pressure.',
      'Extreme compression locks iron atoms into a rigid lattice despite ~5,400°C heat (est.).',
      'Slowly crystallizes outward by ~0.5–1 mm each year, powering the outer core dynamo.',
    ],
    didYouKnow:
      'Seismic waves cross the inner core slightly faster pole-to-pole than east-to-west, suggesting giant iron crystals align with Earth’s spin axis.',
    lifeStatus: {
      hasLife: false,
      headline: 'NO KNOWN LIFE',
      points: [
        'Solar-surface temperatures (~5,400°C est.)',
        '~3.6 million atm solidifying pressure',
        'No confirmed living organisms',
      ],
    },
  },
];

