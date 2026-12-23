export type OceanZoneId =
  | 'sunlight'
  | 'twilight'
  | 'midnight'
  | 'abyss'
  | 'trenches';

export interface OceanCreature {
  id: string;
  name: string;
  scientificName: string;
  zoneId: OceanZoneId;
  zoneLabel: string;
  habitat: string;
  depthRange: string;
  minDepth: number;
  maxDepth: number;
  size: string;
  description: string;
  fact: string;
  glowColor: string;
  images: string[];
}

export interface OceanZone {
  id: OceanZoneId;
  indexLabel: string;
  name: string;
  subtitle: string;
  depthRange: string;
  minDepth: number;
  maxDepth: number;
  accentColor: string;
  environmentImage: string;
  environmentAlt: string;
  bullets: string[];
  didYouKnow: string;
  featuredCreatureIds: string[];
}

export const OCEAN_CREATURES: OceanCreature[] = [
  {
    id: 'sea-turtle',
    name: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    zoneId: 'sunlight',
    zoneLabel: 'Sunlight Zone',
    habitat: 'Coral reefs & coastal seagrass meadows',
    depthRange: '0 – 200 m',
    minDepth: 0,
    maxDepth: 200,
    size: '1.0 – 1.5 m',
    description:
      'Long-distance ocean navigator guided across entire basins by Earth’s magnetic field.',
    fact: 'Resting sea turtles can slow their heartbeat to hold a single breath for up to five hours.',
    glowColor: '#00E5FF',
    images: [
      'assets/creatures/sea-turtle.jpg',
      'assets/creatures/sea-turtle-2.jpg',
    ],
  },
  {
    id: 'vampire-squid',
    name: 'Vampire Squid',
    scientificName: 'Vampyroteuthis infernalis',
    zoneId: 'twilight',
    zoneLabel: 'Twilight Zone',
    habitat: 'Oxygen-minimum midwater',
    depthRange: '600 – 1,000 m',
    minDepth: 600,
    maxDepth: 1000,
    size: '~30 cm',
    description:
      'A deep-water cephalopod drifting through low-oxygen layers using webbed arms and filament sensors.',
    fact: 'Instead of dark ink, it releases clouds of glowing bioluminescent mucus to confuse predators.',
    glowColor: '#A855F7',
    images: ['assets/creatures/vampire-squid.jpg'],
  },
  {
    id: 'lanternfish',
    name: 'Lanternfish',
    scientificName: 'Myctophidae',
    zoneId: 'twilight',
    zoneLabel: 'Twilight Zone',
    habitat: 'Open mesopelagic water column',
    depthRange: '200 – 1,000 m',
    minDepth: 200,
    maxDepth: 1000,
    size: '5 – 15 cm',
    description:
      'Photophore-lined fish driving Earth’s largest daily animal migration toward the surface at dusk.',
    fact: 'Lanternfish account for roughly 65% of all deep-sea fish biomass.',
    glowColor: '#38BDF8',
    images: ['assets/creatures/lanternfish.jpg'],
  },
  {
    id: 'gulper-eel',
    name: 'Gulper Eel',
    scientificName: 'Eurypharynx pelecanoides',
    zoneId: 'midnight',
    zoneLabel: 'Midnight Zone',
    habitat: 'Bathypelagic open darkness',
    depthRange: '1,000 – 3,000 m',
    minDepth: 1000,
    maxDepth: 3000,
    size: '0.8 – 1.8 m',
    description:
      'An elongated predator whose hinged pouch jaw expands like a net to engulf scarce deep-sea prey.',
    fact: 'Its whip-like tail carries a glowing pink tip used to lure small crustaceans.',
    glowColor: '#FF6B6B',
    images: ['assets/creatures/gulper-eel.jpg'],
  },
  {
    id: 'giant-squid',
    name: 'Giant Squid',
    scientificName: 'Architeuthis dux',
    zoneId: 'midnight',
    zoneLabel: 'Midnight Zone',
    habitat: 'Deep continental slopes',
    depthRange: '1,000 – 3,000 m',
    minDepth: 1000,
    maxDepth: 3000,
    size: '10 – 13 m',
    description:
      'An elusive cephalopod titan equipped with basketball-sized eyes built to sense faint deep-water flashes.',
    fact: 'Its eyes detect the bioluminescent wake of diving sperm whales over 100 meters away.',
    glowColor: '#7C3AED',
    images: ['assets/creatures/giant-squid.jpg'],
  },
  {
    id: 'jellyfish',
    name: 'Crown Jellyfish',
    scientificName: 'Atolla wyvillei',
    zoneId: 'midnight',
    zoneLabel: 'Midnight Zone',
    habitat: 'Midwater bathypelagic current',
    depthRange: '1,000 – 4,000 m',
    minDepth: 1000,
    maxDepth: 4000,
    size: '15 – 25 cm',
    description:
      'A translucent deep-sea medusa whose bell flashes rotating cyan waves when startled.',
    fact: 'Its "burglar alarm" ring of light lures larger hunters to attack whatever threatens it.',
    glowColor: '#00E5FF',
    images: ['assets/creatures/jellyfish.png'],
  },
  {
    id: 'anglerfish',
    name: 'Humpback Anglerfish',
    scientificName: 'Melanocetus johnsonii',
    zoneId: 'abyss',
    zoneLabel: 'The Abyss',
    habitat: 'Bathyal & abyssal darkness',
    depthRange: '3,000 – 5,000 m',
    minDepth: 3000,
    maxDepth: 5000,
    size: '15 – 20 cm',
    description:
      'An ambush hunter dangling a bacteria-powered glowing lure directly ahead of needle-sharp jaws.',
    fact: 'Symbiotic bioluminescent bacteria live inside its esca tip, trading light for nutrients.',
    glowColor: '#00E5FF',
    images: ['assets/creatures/anglerfish.jpg'],
  },
  {
    id: 'giant-isopod',
    name: 'Giant Isopod',
    scientificName: 'Bathynomus giganteus',
    zoneId: 'abyss',
    zoneLabel: 'The Abyss',
    habitat: 'Cold benthic mud & silt plains',
    depthRange: '4,000 – 5,500 m',
    minDepth: 4000,
    maxDepth: 5500,
    size: '30 – 50 cm',
    description:
      'An armored abyssal crustacean demonstrating deep-sea gigantism under extreme cold and pressure.',
    fact: 'A slow abyssal metabolism allows it to survive over four years between meals.',
    glowColor: '#38BDF8',
    images: [
      'assets/creatures/giant-isopod.jpg',
      'assets/creatures/giant-isopod-2.jpg',
    ],
  },
  {
    id: 'comb-jelly',
    name: 'Deep-Sea Comb Jelly',
    scientificName: 'Beroe abyssicola',
    zoneId: 'abyss',
    zoneLabel: 'The Abyss',
    habitat: 'Deep pelagic water column',
    depthRange: '2,000 – 5,500 m',
    minDepth: 2000,
    maxDepth: 5500,
    size: '8 – 15 cm',
    description:
      'A fragile gelatinous swimmer propelled by eight synchronized rows of light-diffracting cilia.',
    fact: 'Its neon waves come from microscopic comb plates scattering light alongside natural bioluminescence.',
    glowColor: '#C084FC',
    images: [
      'assets/creatures/comb-jelly.jpg',
      'assets/creatures/comb-jelly-2.jpg',
    ],
  },
  {
    id: 'dumbo-octopus',
    name: 'Dumbo Octopus',
    scientificName: 'Grimpoteuthis',
    zoneId: 'trenches',
    zoneLabel: 'The Trenches',
    habitat: 'Abyssal & upper hadal slopes',
    depthRange: '4,000 – 7,000 m',
    minDepth: 4000,
    maxDepth: 7000,
    size: '20 – 30 cm',
    description:
      'The deepest-dwelling octopus on Earth, gliding above trench sediments with rounded ear-like fins.',
    fact: 'It has evolved without an ink sac—ink offers no protection in pitch-black depths.',
    glowColor: '#FF6B6B',
    images: ['assets/creatures/dumbo-octopus.jpg'],
  },
  {
    id: 'hadal-snailfish',
    name: 'Hadal Snailfish',
    scientificName: 'Pseudoliparis swirei',
    zoneId: 'trenches',
    zoneLabel: 'The Trenches',
    habitat: 'Mariana Trench hadal floor',
    depthRange: '6,000 – 8,300 m',
    minDepth: 6000,
    maxDepth: 8300,
    size: '15 – 28 cm',
    description:
      'A translucent, scaleless fish thriving inside the Mariana Trench beneath crushing pressure.',
    fact: 'Specialized piezolyte molecules stabilize its cells past 800 atmospheres of pressure.',
    glowColor: '#67E8F9',
    images: ['assets/creatures/hadal-snailfish.png'],
  },
];

export const OCEAN_ZONES: OceanZone[] = [
  {
    id: 'sunlight',
    indexLabel: 'ZONE 01 · EPIPELAGIC',
    name: 'SUNLIGHT ZONE',
    subtitle: 'Solar energy fuels nearly all marine photosynthesis.',
    depthRange: '0 – 200 m',
    minDepth: 0,
    maxDepth: 200,
    accentColor: '#00E5FF',
    environmentImage: 'assets/ocean/sunlight_reef.jpg',
    environmentAlt: 'Sunlit tropical coral reef teeming with fish and invertebrates',
    bullets: [
      'Red wavelengths fade within 15 m; blue light reaches 200 m.',
      'Phytoplankton generate roughly half of Earth’s oxygen here.',
      'Home to reefs, kelp forests, and sunlit pelagic hunters.',
    ],
    didYouKnow:
      'Under 3% of the ocean’s volume holds sunlight—yet it supports nearly 90% of marine life.',
    featuredCreatureIds: ['sea-turtle'],
  },
  {
    id: 'twilight',
    indexLabel: 'ZONE 02 · MESOPELAGIC',
    name: 'TWILIGHT ZONE',
    subtitle: 'Dim indigo water where daily vertical migrations begin.',
    depthRange: '200 – 1,000 m',
    minDepth: 200,
    maxDepth: 1000,
    accentColor: '#60A5FA',
    environmentImage: 'assets/ocean/twilight_pelagic.jpg',
    environmentAlt: 'Sperm whales swimming beneath sunrays entering deep pelagic water',
    bullets: [
      'Too faint for photosynthesis; temperature drops sharply across the thermocline.',
      'Trillions of organisms ascend toward surface waters every dusk to feed.',
      'Belly photophores emit dim blue light to erase silhouettes from below.',
    ],
    didYouKnow:
      'Early sonar crews mistook rising twilight-zone fish swarms for a shifting false ocean floor.',
    featuredCreatureIds: ['vampire-squid', 'lanternfish'],
  },
  {
    id: 'midnight',
    indexLabel: 'ZONE 03 · BATHYPELAGIC',
    name: 'MIDNIGHT ZONE',
    subtitle: 'Total solar darkness lit exclusively by living chemistry.',
    depthRange: '1,000 – 4,000 m',
    minDepth: 1000,
    maxDepth: 4000,
    accentColor: '#7C3AED',
    environmentImage: 'assets/ocean/midnight_bio.jpg',
    environmentAlt: 'Bioluminescent deep-sea crown jellyfish glowing in the midnight zone',
    bullets: [
      'Near-freezing ~4°C darkness with zero solar photons.',
      'Over 75% of midwater animals produce their own bioluminescence.',
      'Red pigments appear pitch black here, acting as natural camouflage.',
    ],
    didYouKnow:
      'Most deep-sea creatures cannot detect red light, rendering crimson bodies invisible.',
    featuredCreatureIds: ['giant-squid', 'gulper-eel', 'jellyfish'],
  },
  {
    id: 'abyss',
    indexLabel: 'ZONE 04 · ABYSSOPELAGIC',
    name: 'THE ABYSS',
    subtitle: 'Vast silt plains under 500 atmospheres of cold weight.',
    depthRange: '4,000 – 6,000 m',
    minDepth: 4000,
    maxDepth: 6000,
    accentColor: '#38BDF8',
    environmentImage: 'assets/ocean/abyss_seafloor.jpg',
    environmentAlt: 'Deep-sea bubblegum coral and abyssal fish on dark seamount slope',
    bullets: [
      'Covers more than half of Earth’s solid planetary surface.',
      'Hydrostatic pressure reaches 500–600 atmospheres (~500 kg/cm²).',
      'Drifting marine snow and vent plumes sustain slow-metabolism giants.',
    ],
    didYouKnow:
      'Hydrothermal vents sustain thriving ecosystems powered by bacteria rather than sunlight.',
    featuredCreatureIds: ['anglerfish', 'giant-isopod', 'comb-jelly'],
  },
  {
    id: 'trenches',
    indexLabel: 'ZONE 05 · HADALPELAGIC',
    name: 'THE TRENCHES',
    subtitle: 'Tectonic subduction canyons plunging 10,935 meters down.',
    depthRange: '6,000 – 10,000+ m',
    minDepth: 6000,
    maxDepth: 10000,
    accentColor: '#FF6B6B',
    environmentImage: 'assets/ocean/trenches_hadal.jpg',
    environmentAlt: 'Hydrothermal black smoker chimney venting mineral heat in abyssal darkness',
    bullets: [
      'Challenger Deep descends deeper below sea level than Everest stands tall.',
      'Pressures surpass 1,000 atmospheres—crushing unreinforced hulls.',
      'Over 80% of the global seafloor remains unobserved and unmapped.',
    ],
    didYouKnow:
      'More people have walked on the Moon than have visited the bottom of the Mariana Trench.',
    featuredCreatureIds: ['hadal-snailfish', 'dumbo-octopus'],
  },
];
