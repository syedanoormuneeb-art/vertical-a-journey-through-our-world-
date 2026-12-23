export type UndergroundZoneId = 'soil-shallow-crust' | 'deep-crust';

export interface UndergroundZoneInfo {
  id: UndergroundZoneId;
  indexLabel: string;
  name: string;
  depthRange: string;
  subtitle: string;
  accentColor: string;
  bullets: string[];
  didYouKnow: string;
  organismNotice: string;
}

export interface UndergroundOrganism {
  id: string;
  name: string;
  scientificName: string;
  zoneId: UndergroundZoneId;
  classification: 'Animal' | 'Fungus' | 'Microscopic Organism';
  badgeLabel: string;
  depthRange: string;
  habitat: string;
  approxScale: string;
  cardFact: string;
  facts: string[];
  accentColor: string;
  images: string[];
}

export const UNDERGROUND_ZONES: Record<UndergroundZoneId, UndergroundZoneInfo> = {
  'soil-shallow-crust': {
    id: 'soil-shallow-crust',
    indexLabel: 'SUBSURFACE ZONE 01 · 0 – ~5 KM',
    name: 'SOIL & SHALLOW CRUST',
    depthRange: '0 – ~5 km deep',
    subtitle:
      'Burrowing engineers, fungal networks, and dense microbial ecosystems beneath our boots.',
    accentColor: '#F59E0B',
    bullets: [
      'Roots, tunnels, and soil pores shelter worms, insects, and burrowing mammals in the upper meters.',
      'Mycelial fungi weave underground nutrient highways connecting forest trees.',
      'Fractured groundwater rock extends microscopic bacterial life kilometers below soil.',
    ],
    didYouKnow:
      'A single handful of rich forest soil can hold more microorganisms than there are humans on Earth.',
    organismNotice:
      'Combines burrowing soil animals with foundational fungi and bacteria.',
  },
  'deep-crust': {
    id: 'deep-crust',
    indexLabel: 'SUBSURFACE ZONE 02 · ~0.5 – ~70 KM CRUST',
    name: 'DEEP SUBSURFACE CRUST',
    depthRange: '~0.5 – ~70 km crust (biosphere to ~5 km)',
    subtitle:
      'Microscopic organisms surviving crushing rock pores without sunlight.',
    accentColor: '#EA580C',
    bullets: [
      'No animals live inside solid deep crustal rock—only resilient microscopic organisms.',
      'Deep bacteria and archaea extract chemical energy directly from minerals, hydrogen, and sulfur.',
      'Confirmed living microbial communities thrive inside wet rock fractures ~3–5 km underground.',
    ],
    didYouKnow:
      'Earth’s deep subsurface rock holds one of the largest microbial biomass reservoirs on the planet.',
    organismNotice:
      'MICROSCOPIC ORGANISMS ONLY · NOT ANIMALS — Bacteria, Archaea & Biofilms.',
  },
};

export const UNDERGROUND_ORGANISMS: UndergroundOrganism[] = [
  // Soil and Shallow Crust (0 - ~5 km)
  {
    id: 'earthworms',
    name: 'Earthworms',
    scientificName: 'Lumbricus terrestris',
    zoneId: 'soil-shallow-crust',
    classification: 'Animal',
    badgeLabel: 'Soil Invertebrate · Animal',
    depthRange: '0 – 3 m depth',
    habitat: 'Damp topsoil, forest humus & mineral subsoil burrows',
    approxScale: '10 – 30 cm body length',
    cardFact:
      'Aerates and churns topsoil by swallowing mineral grains and decaying leaves underground.',
    facts: [
      'Vertical burrows pipe oxygen and rainwater deep into compacted ground.',
      'A healthy pasture can support hundreds of earthworms beneath every square meter.',
    ],
    accentColor: '#FB923C',
    images: ['assets/underground-life/earthworm.jpg'],
  },
  {
    id: 'ants',
    name: 'Ants',
    scientificName: 'Formica polyctena',
    zoneId: 'soil-shallow-crust',
    classification: 'Animal',
    badgeLabel: 'Social Insect · Animal',
    depthRange: '0 – 8 m nest depth',
    habitat: 'Multi-chambered soil nests, forest floors & arid plains',
    approxScale: '4 – 10 mm worker length',
    cardFact:
      'Excavates vast temperature-regulated underground cities with nurseries and food vaults.',
    facts: [
      'Leafcutter ant nests can reach 7–8 meters deep and move tons of subsoil over years.',
      'Workers engineer ventilation shafts that flush stale carbon dioxide from deep chambers.',
    ],
    accentColor: '#F59E0B',
    images: ['assets/underground-life/ants.jpg'],
  },
  {
    id: 'termites',
    name: 'Termites',
    scientificName: 'Isoptera',
    zoneId: 'soil-shallow-crust',
    classification: 'Animal',
    badgeLabel: 'Social Insect · Animal',
    depthRange: '0 – 10+ m water tunnels',
    habitat: 'Subterranean galleries, savanna soil & decaying timber',
    approxScale: '5 – 12 mm worker length',
    cardFact:
      'Constructs deep soil galleries linking fungal gardens to underground moisture.',
    facts: [
      'Some savanna species tunnel more than 40 meters laterally to tap damp water tables.',
      'Symbiotic gut microbes allow termites to digest tough woody cellulose underground.',
    ],
    accentColor: '#FBBF24',
    images: ['assets/underground-life/termites.jpg'],
  },
  {
    id: 'moles',
    name: 'Moles',
    scientificName: 'Talpa europaea',
    zoneId: 'soil-shallow-crust',
    classification: 'Animal',
    badgeLabel: 'Burrowing Mammal · Animal',
    depthRange: '0.1 – 1.5 m burrow networks',
    habitat: 'Meadows, deciduous woodlands & loam soils',
    approxScale: '12 – 17 cm body length',
    cardFact:
      'Broad, outward-turned forepaws swim through soil, digging up to 20 meters per day.',
    facts: [
      'Extra hemoglobin lets moles thrive in low-oxygen underground tunnels.',
      'Patrols its own tunnel labyrinth like an underground trapline for earthworms and grubs.',
    ],
    accentColor: '#D97706',
    images: ['assets/underground-life/mole.jpg'],
  },
  {
    id: 'soil-fungi',
    name: 'Soil Fungi',
    scientificName: 'Mycorrhizal & Rhizomorph Networks',
    zoneId: 'soil-shallow-crust',
    classification: 'Fungus',
    badgeLabel: 'Soil Fungus · Decomposer & Symbiont',
    depthRange: '0 – 4 m root zone',
    habitat: 'Forest litter, root tips & porous soil horizons',
    approxScale: 'Microscopic hyphae to meter-wide mycelial cords',
    cardFact:
      'Microscopic fungal threads fuse with plant roots to trade phosphorus for solar sugars.',
    facts: [
      'Up to 90% of land plants rely on underground mycorrhizal fungi for water and minerals.',
      'Tough rhizomorph cords bind loose dirt into resilient sponge-like forest soil.',
    ],
    accentColor: '#FDE68A',
    images: [
      'assets/underground-life/soil-fungi.jpg',
      'assets/underground-life/soil-fungi-2.jpg',
    ],
  },
  {
    id: 'soil-bacteria',
    name: 'Soil Bacteria & Microorganisms',
    scientificName: 'Rhizosphere Prokaryotes',
    zoneId: 'soil-shallow-crust',
    classification: 'Microscopic Organism',
    badgeLabel: 'Microscopic Organism · Not an Animal',
    depthRange: '0 – 100+ m shallow regolith',
    habitat: 'Microscopic water films coating soil grains & mineral pores',
    approxScale: '0.5 – 5 µm (micrometers)',
    cardFact:
      'Single-celled microbes coat individual sand grains, recycling nitrogen for every plant above.',
    facts: [
      'Fixes atmospheric nitrogen into plant-usable nutrients inside soil root nodules.',
      'Billions of bacterial cells inhabit a single teaspoon of healthy topsoil.',
    ],
    accentColor: '#38BDF8',
    images: ['assets/underground-life/soil-bacteria.jpg'],
  },

  // Deep Subsurface Crust (~0.5 - ~70 km crust / active biosphere down to ~5 km)
  {
    id: 'deep-subsurface-microorganisms',
    name: 'Deep Subsurface Microorganisms',
    scientificName: 'Endolithic & Groundwater Microflora',
    zoneId: 'deep-crust',
    classification: 'Microscopic Organism',
    badgeLabel: 'Microscopic Organism · Not an Animal',
    depthRange: '0.5 – ~5 km rock fractures',
    habitat: 'Microscopic water veins deep inside fractured granite & basalt',
    approxScale: '0.3 – 3 µm (micrometers)',
    cardFact:
      'Tiny single-celled life survives complete darkness miles underground at an ultra-slow pace.',
    facts: [
      'Divides once per years or centuries when trapped in nutrient-poor deep rock pores.',
      'Completely independent of sunlight—neither plant nor animal.',
    ],
    accentColor: '#22D3EE',
    images: ['assets/underground-life/subsurface-microbes.jpg'],
  },
  {
    id: 'deep-bacteria',
    name: 'Deep Crust Bacteria',
    scientificName: 'Desulfovibrio desulfuricans',
    zoneId: 'deep-crust',
    classification: 'Microscopic Organism',
    badgeLabel: 'Microscopic Organism · Not an Animal',
    depthRange: '1 – ~4.8 km depth',
    habitat: 'Oxygen-free saline aquifers inside deep crustal bedrock',
    approxScale: '0.5 – 3 µm curved rods',
    cardFact:
      'Breathes sulfate minerals instead of oxygen, powering metabolism in deep anoxic rock.',
    facts: [
      'Uses hydrogen released by water-rock reactions deep inside Earth’s crust as fuel.',
      'Forms dense microscopic biofilms clinging directly onto iron and sulfide minerals.',
    ],
    accentColor: '#FB7185',
    images: ['assets/underground-life/deep-bacteria.jpg'],
  },
  {
    id: 'archaea',
    name: 'Archaea (Extremophiles)',
    scientificName: 'Halobacterium & Methanogenic Archaea',
    zoneId: 'deep-crust',
    classification: 'Microscopic Organism',
    badgeLabel: 'Microscopic Organism · Domain Archaea',
    depthRange: '0.5 – ~5 km hot brine pockets',
    habitat: 'Hypersaline geothermal brines & superheated deep crustal fractures',
    approxScale: '0.4 – 4 µm (micrometers)',
    cardFact:
      'Ancient domain of heat- and salt-loving microbes thriving where boiling pressure sterilizes animals.',
    facts: [
      'Rigid ether-linked cell membranes keep Archaea intact past 100°C in deep brines.',
      'Produces methane gas from dissolved hydrogen and carbon dioxide deep underground.',
    ],
    accentColor: '#F59E0B',
    images: [
      'assets/underground-life/archaea.png',
      'assets/underground-life/archaea-2.jpg',
    ],
  },
  {
    id: 'microbial-communities',
    name: 'Microbial Biofilm Communities',
    scientificName: 'Syntrophic Deep Rock Consortia',
    zoneId: 'deep-crust',
    classification: 'Microscopic Organism',
    badgeLabel: 'Microscopic Organism · Microbial Biofilm',
    depthRange: '0.5 – ~5 km fractured lithosphere',
    habitat: 'Mineral fracture surfaces coated in sticky extracellular matrices',
    approxScale: '10 – 200 µm biofilm colonies',
    cardFact:
      'Cooperative bacterial and archaeal mats share scarce hydrogen and minerals inside deep rock cracks.',
    facts: [
      'Extracellular slime shields cells from shifting rock chemistry and toxic heavy metals.',
      'Waste molecules from one microbe become essential chemical fuel for its neighbor.',
    ],
    accentColor: '#34D399',
    images: ['assets/underground-life/microbial-communities.jpg'],
  },
];
