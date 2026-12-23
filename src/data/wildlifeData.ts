export interface WildlifeSpecies {
  id: string;
  name: string;
  scientificName: string;
  habitat: string;
  distribution: string;
  approxSize: string;
  cardFact: string;
  facts: string[];
  accentColor: string;
  images: string[];
}

export const WILDLIFE_SPECIES: WildlifeSpecies[] = [
  {
    id: 'bengal-tiger',
    name: 'Bengal Tiger',
    scientificName: 'Panthera tigris tigris',
    habitat: 'Tropical forests, mangroves & tall grasslands',
    distribution: 'Indian subcontinent (India, Nepal, Bhutan, Bangladesh)',
    approxSize: '2.7 – 3.1 m length · up to 260 kg',
    cardFact: 'Every tiger carries a stripe pattern as unique as a fingerprint.',
    facts: [
      'Capable of leaps exceeding 9 meters while ambushing prey through dense cover.',
      'Solitary apex predators maintaining territories up to 100 km² across riverine forests.',
    ],
    accentColor: '#F59E0B',
    images: ['assets/core-wildlife/bengal-tiger.jpg'],
  },
  {
    id: 'african-elephant',
    name: 'African Elephant',
    scientificName: 'Loxodonta africana',
    habitat: 'Savannas, floodplains & open woodlands',
    distribution: 'Sub-Saharan Africa',
    approxSize: '3.0 – 3.8 m shoulder height · up to 6,000 kg',
    cardFact: 'Largest land mammal on Earth; hears low-frequency seismic rumbles through its feet.',
    facts: [
      'A trunk contains roughly 40,000 muscle fascicles with both heavy lifting power and delicate grip.',
      'Matriarchal herds remember seasonal water routes across decades of drought.',
    ],
    accentColor: '#D97706',
    images: ['assets/core-wildlife/african-elephant.jpg'],
  },
  {
    id: 'snow-leopard',
    name: 'Snow Leopard',
    scientificName: 'Panthera uncia',
    habitat: 'Alpine cliffs, scree ridges & high mountain steppes',
    distribution: 'Central & South Asia mountain ranges (3,000 – 5,500 m)',
    approxSize: '1.8 – 2.3 m total length · 32 – 55 kg',
    cardFact: 'Thick meter-long tail acts as a counterweight on cliffs and a thermal scarf in blizzards.',
    facts: [
      'Wide, fur-cushioned paws act like natural snowshoes on steep alpine snowpack.',
      'Enlarged nasal cavities warm frigid mountain air before it reaches the lungs.',
    ],
    accentColor: '#93C5FD',
    images: ['assets/core-wildlife/snow-leopard.jpg'],
  },
  {
    id: 'red-fox',
    name: 'Red Fox',
    scientificName: 'Vulpes vulpes',
    habitat: 'Boreal forests, meadows, tundra & scrublands',
    distribution: 'Northern Hemisphere & Australia',
    approxSize: '90 – 115 cm total length · 4 – 9 kg',
    cardFact: 'Hunts prey beneath deep snow using Earth’s magnetic field as a targeting compass.',
    facts: [
      'Most widely distributed wild carnivore on the planet, thriving from Arctic tundra to temperate cities.',
      'Acute hearing detects rodents digging more than half a meter below winter snow.',
    ],
    accentColor: '#FB923C',
    images: ['assets/core-wildlife/red-fox.jpg'],
  },
  {
    id: 'lion',
    name: 'Lion',
    scientificName: 'Panthera leo',
    habitat: 'Open savannas, grassy plains & rocky kopjes',
    distribution: 'Sub-Saharan Africa & Gir Forest, India',
    approxSize: '2.4 – 3.0 m length · 130 – 225 kg',
    cardFact: 'Only wild cat that lives in cooperative social groups called prides.',
    facts: [
      'A pride’s synchronized roar carries up to 8 kilometers across open savanna at dusk.',
      'Can sprint briefly up to 80 km/h while conserving energy by resting up to 20 hours daily.',
    ],
    accentColor: '#FBBF24',
    images: ['assets/core-wildlife/lion.jpg', 'assets/core-wildlife/lion-2.jpg'],
  },
  {
    id: 'giraffe',
    name: 'Giraffe',
    scientificName: 'Giraffa camelopardalis',
    habitat: 'Acacia savannas & open dry woodlands',
    distribution: 'Eastern, Southern & Central Africa',
    approxSize: '4.6 – 5.7 m height · 800 – 1,350 kg',
    cardFact: 'Tallest land animal; uses the same seven neck vertebrae as humans, stretched to 25 cm each.',
    facts: [
      'A 45 cm prehensile tongue grips thorny acacia shoots without injury.',
      'Specialized elastic blood vessels and valves regulate extreme blood pressure when bending to drink.',
    ],
    accentColor: '#EAB308',
    images: ['assets/core-wildlife/giraffe.jpg', 'assets/core-wildlife/giraffe-2.jpg'],
  },
  {
    id: 'giant-panda',
    name: 'Giant Panda',
    scientificName: 'Ailuropoda melanoleuca',
    habitat: 'Mist-shrouded temperate bamboo mountain forests',
    distribution: 'Sichuan, Shaanxi & Gansu provinces, China',
    approxSize: '1.5 – 1.8 m length · 85 – 125 kg',
    cardFact: 'Possesses an enlarged wrist bone acting as a sixth "pseudo-thumb" to strip bamboo.',
    facts: [
      'Spends up to 12 hours a day foraging and consuming 12–38 kg of bamboo shoots and stems.',
      'Bold black-and-white coat provides simultaneous camouflage in snowy shade and rocky shadow.',
    ],
    accentColor: '#E2E8F0',
    images: ['assets/core-wildlife/giant-panda.jpg'],
  },
  {
    id: 'wolf',
    name: 'Gray Wolf',
    scientificName: 'Canis lupus',
    habitat: 'Taiga, tundra, mountain forests & northern plains',
    distribution: 'North America, Europe & Asia',
    approxSize: '1.4 – 1.9 m length · 30 – 65 kg',
    cardFact: 'Trophic keystone species whose packs reshape entire river ecosystems via prey balance.',
    facts: [
      'Endurance trotters capable of covering more than 50 kilometers in a single night.',
      'Complex pack vocalizations coordinate territory boundaries over distances exceeding 10 km.',
    ],
    accentColor: '#CBD5E1',
    images: ['assets/core-wildlife/wolf.jpg'],
  },
  {
    id: 'rhinoceros',
    name: 'White Rhinoceros',
    scientificName: 'Ceratotherium simum',
    habitat: 'Subtropical grasslands & savanna bushveld',
    distribution: 'Southern & Eastern Africa',
    approxSize: '1.7 – 1.9 m shoulder height · up to 2,300 kg',
    cardFact: 'Horns are composed entirely of dense keratin fibers rather than solid bone.',
    facts: [
      'Broad, squared upper lip acts like a living lawnmower across short savanna grasses.',
      'Despite massive bulk, can charge rapidly up to 50 km/h when startled.',
    ],
    accentColor: '#94A3B8',
    images: ['assets/core-wildlife/rhinoceros.jpg', 'assets/core-wildlife/rhinoceros-2.jpg'],
  },
  {
    id: 'deer',
    name: 'Red Deer',
    scientificName: 'Cervus elaphus',
    habitat: 'Temperate deciduous forests, moorlands & alpine meadows',
    distribution: 'Europe, Western Asia & Northwestern Africa',
    approxSize: '1.1 – 1.4 m shoulder height · 120 – 240 kg',
    cardFact: 'Stags regrow an entire branching set of solid bone antlers every single year.',
    facts: [
      'Growing antlers represent one of the fastest tissue regeneration rates among mammals.',
      'During autumn ruts, deep roaring bouts signal strength and prevent costly physical fights.',
    ],
    accentColor: '#FB7185',
    images: ['assets/core-wildlife/deer.jpg', 'assets/core-wildlife/deer-2.jpg'],
  },
];
