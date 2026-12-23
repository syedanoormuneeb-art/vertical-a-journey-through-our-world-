export type SkyLifeLayerId = 'troposphere' | 'stratosphere';

export interface BirdSpecies {
  id: string;
  name: string;
  scientificName: string;
  layerId: SkyLifeLayerId;
  categoryLabel: string;
  habitat: string;
  wingspan: string;
  flightCeiling: string;
  cardFact: string;
  flightFacts: string[];
  accentColor: string;
  images: string[];
}

export const BIRD_SPECIES: BirdSpecies[] = [
  {
    id: 'golden-eagle',
    name: 'Golden Eagle',
    scientificName: 'Aquila chrysaetos',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Raptor',
    habitat: 'Mountain ridges, alpine valleys & open highlands',
    wingspan: '1.8 – 2.3 m',
    flightCeiling: 'Up to 4,500 m',
    cardFact:
      'Captures rising ridge updrafts to soar for hours without a single wingbeat.',
    flightFacts: [
      'Tucks wings into a teardrop profile during stoops exceeding 240 km/h.',
      'Slotted primary feathers spill wingtip turbulence for steady alpine control.',
    ],
    accentColor: '#FBBF24',
    images: ['assets/sky-creatures/golden-eagle.jpg'],
  },
  {
    id: 'peregrine-falcon',
    name: 'Peregrine Falcon',
    scientificName: 'Falco peregrinus',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · High-Speed Hunter',
    habitat: 'Coastal sea cliffs, canyons & urban skylines',
    wingspan: '0.8 – 1.2 m',
    flightCeiling: 'Up to 5,000 m',
    cardFact:
      'Fastest animal on Earth, reaching hunting dive speeds above 320 km/h.',
    flightFacts: [
      'Conical nasal baffles slow rushing air so its lungs still breathe mid-dive.',
      'Scythe-shaped wings fold tight to cut drag while rigid tail feathers steer.',
    ],
    accentColor: '#38BDF8',
    images: [
      'assets/sky-creatures/peregrine-falcon.jpg',
      'assets/sky-creatures/peregrine-falcon-2.jpg',
    ],
  },
  {
    id: 'barn-owl',
    name: 'Barn Owl',
    scientificName: 'Tyto alba',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Nocturnal Glider',
    habitat: 'Open grasslands, farmland & woodland edges',
    wingspan: '0.8 – 0.95 m',
    flightCeiling: '1 – 30 m low patrol',
    cardFact:
      'Serrated wing leading edges break up airflow for virtually silent flight.',
    flightFacts: [
      'Velvety feather surface muffles high-frequency wing noise over tall grass.',
      'Low wing loading enables slow acoustic patrols at barely 15 km/h.',
    ],
    accentColor: '#FDE68A',
    images: ['assets/sky-creatures/barn-owl.jpg'],
  },
  {
    id: 'kingfisher',
    name: 'Common Kingfisher',
    scientificName: 'Alcedo atthis',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Precision Diver',
    habitat: 'Clear slow-flowing streams, lakes & riverbanks',
    wingspan: '24 – 26 cm',
    flightCeiling: '0.5 – 10 m above water',
    cardFact:
      'Hovers briefly in mid-air before folding its wings into a streamlined plunge.',
    flightFacts: [
      'Darts in bullet-like trajectories along rivers at up to 45 km/h.',
      'Transparent eye membranes act like built-in goggles on water impact.',
    ],
    accentColor: '#00E5FF',
    images: [
      'assets/sky-creatures/kingfisher.jpg',
      'assets/sky-creatures/kingfisher-2.jpg',
    ],
  },
  {
    id: 'albatross',
    name: 'Wandering Albatross',
    scientificName: 'Diomedea exulans',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Dynamic Soarer',
    habitat: 'Open Southern Ocean & Roaring Forties winds',
    wingspan: '2.5 – 3.5 m',
    flightCeiling: 'Wave crest to 30 m',
    cardFact:
      'Longest wingspan of any living bird, circling oceans with almost zero flapping.',
    flightFacts: [
      'A shoulder tendon locks outstretched wings in place to eliminate muscle fatigue.',
      'Harvests wind-shear gradients just meters above rolling ocean swells.',
    ],
    accentColor: '#BAE6FD',
    images: [
      'assets/sky-creatures/albatross.jpg',
      'assets/sky-creatures/albatross-2.jpg',
    ],
  },
  {
    id: 'flamingo',
    name: 'Greater Flamingo',
    scientificName: 'Phoenicopterus roseus',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Long-Range Migrant',
    habitat: 'Alkaline lagoons, salt flats & coastal estuaries',
    wingspan: '1.4 – 1.7 m',
    flightCeiling: 'Up to 3,000 m migration',
    cardFact:
      'Migrates in tight formations with both neck and legs extended like a spear.',
    flightFacts: [
      'Uses a brisk water-skimming run to launch its tall frame into steady flight.',
      'Travels hundreds of kilometers overnight at 55–60 km/h between wetlands.',
    ],
    accentColor: '#F472B6',
    images: ['assets/sky-creatures/flamingo.jpg'],
  },
  {
    id: 'hummingbird',
    name: 'Hummingbird',
    scientificName: 'Trochilidae',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Hovering Specialist',
    habitat: 'Cloud forests, alpine meadows & tropical gardens',
    wingspan: '8 – 13 cm',
    flightCeiling: 'Up to 4,600 m (Andes)',
    cardFact:
      'Only birds able to sustain controlled backward and sideways hovering flight.',
    flightFacts: [
      'Wings trace a figure-eight 50–80 times per second, lifting on both strokes.',
      'High-altitude Andean species grow broader wings to fly in thin mountain air.',
    ],
    accentColor: '#34D399',
    images: ['assets/sky-creatures/hummingbird.jpg'],
  },
  {
    id: 'arctic-tern',
    name: 'Arctic Tern',
    scientificName: 'Sterna paradisaea',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Polar Nomad',
    habitat: 'Polar tundra coasts & open oceanic flyways',
    wingspan: '65 – 75 cm',
    flightCeiling: 'Up to 3,000 m over sea',
    cardFact:
      'Completes Earth’s longest seasonal migration—pole to pole and back every year.',
    flightFacts: [
      'Rides planetary trade winds along routes exceeding 70,000 km annually.',
      'Buoyant low weight lets it hover cleanly over cold swells before plunging.',
    ],
    accentColor: '#60A5FA',
    images: ['assets/sky-creatures/arctic-tern.jpg'],
  },
  {
    id: 'himalayan-griffon',
    name: 'Himalayan Griffon',
    scientificName: 'Gyps himalayensis',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Alpine Thermal Glider',
    habitat: 'Himalayan peaks & Tibetan high-altitude plateaus',
    wingspan: '2.6 – 3.1 m',
    flightCeiling: 'Up to 6,000+ m',
    cardFact:
      'Broad-winged thermal glider thriving in thin freezing air above mountain passes.',
    flightFacts: [
      'Large wing area captures faint morning thermals rising off sunlit cliffs.',
      'Slotted wingtips stabilize slow circular soaring across jagged glacial valleys.',
    ],
    accentColor: '#C084FC',
    images: [
      'assets/sky-creatures/himalayan-griffon.jpg',
      'assets/sky-creatures/himalayan-griffon-2.jpg',
    ],
  },
  {
    id: 'common-swift',
    name: 'Common Swift',
    scientificName: 'Apus apus',
    layerId: 'troposphere',
    categoryLabel: 'Avian Flight · Continuous Flyer',
    habitat: 'Open skies above woodlands, cliffs & towns',
    wingspan: '42 – 48 cm',
    flightCeiling: 'Up to 3,000 m night roosting',
    cardFact:
      'Can remain continuously airborne for up to 10 months without landing once.',
    flightFacts: [
      'Feeds, mates, and sleeps on the wing in slow gliding spirals high aloft.',
      'Rigid crescent wings maximize gliding efficiency over months in the air.',
    ],
    accentColor: '#A78BFA',
    images: [
      'assets/sky-creatures/common-swift.jpg',
      'assets/sky-creatures/common-swift-2.jpg',
    ],
  },
  {
    id: 'bats',
    name: 'Bats',
    scientificName: 'Chiroptera',
    layerId: 'troposphere',
    categoryLabel: 'Mammalian Flight · Nocturnal Echo-Flyers',
    habitat: 'Caves, forests, wetlands & open night skies',
    wingspan: '20 cm – 1.5 m',
    flightCeiling: 'Up to 3,000+ m (free-tailed bats)',
    cardFact:
      'The only mammals capable of true powered flight, navigating darkness by echolocation.',
    flightFacts: [
      'Mexican free-tailed bats ride nocturnal tailwinds above 3 km at speeds over 160 km/h.',
      'Flexible membrane wings span elongated fingers, giving extraordinary mid-air agility.',
    ],
    accentColor: '#FB923C',
    images: [
      'assets/sky-creatures/bats.jpg',
      'assets/sky-creatures/bats-2.jpg',
    ],
  },
  {
    id: 'flying-insects',
    name: 'Flying Insects',
    scientificName: 'Insecta (Odonata & Lepidoptera)',
    layerId: 'troposphere',
    categoryLabel: 'Insect Flight · Aerial Micro-Fauna',
    habitat: 'Meadows, wetlands, forest canopies & seasonal wind currents',
    wingspan: '2 – 13 cm',
    flightCeiling: 'Up to 3,000+ m (migratory winds)',
    cardFact:
      'First animals on Earth to evolve powered flight—migrating thousands of kilometers on high winds.',
    flightFacts: [
      'Dragonflies independently tilt all four wings to hover, dart backward, or intercept prey.',
      'Migratory butterflies and globe skimmers ride upper tropospheric wind streams across continents.',
    ],
    accentColor: '#2DD4BF',
    images: [
      'assets/sky-creatures/flying-insects.jpg',
      'assets/sky-creatures/flying-insects-2.jpg',
    ],
  },
  {
    id: 'bar-headed-goose',
    name: 'Bar-Headed Goose (Tropopause Boundary)',
    scientificName: 'Anser indicus',
    layerId: 'stratosphere',
    categoryLabel: 'Tropopause Boundary · Rare High-Altitude Transit',
    habitat: 'High-altitude Central Asian wetlands & Himalayan mountain passes',
    wingspan: '1.4 – 1.6 m',
    flightCeiling: 'Up to ~7 – 9 km (rare flights near tropopause)',
    cardFact:
      'Crosses the highest Himalayan peaks near the upper troposphere, where air turns thin toward the stratosphere.',
    flightFacts: [
      'Specialized high-affinity hemoglobin extracts oxygen efficiently in thin freezing mountain air.',
      'While rare birds like Bar-headed Geese and Rüppell’s Vultures approach ~9–11.3 km near the tropopause, the stratosphere holds no resident bird populations.',
    ],
    accentColor: '#00E5FF',
    images: ['assets/sky-creatures/bar-headed-goose.jpg'],
  },
];
