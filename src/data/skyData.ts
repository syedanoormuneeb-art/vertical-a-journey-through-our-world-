export type SkyLayerId =
  | 'troposphere'
  | 'stratosphere'
  | 'mesosphere'
  | 'thermosphere'
  | 'edge-of-space';

export type SkyObjectModelType =
  | 'hot-air-balloon'
  | 'passenger-jet'
  | 'weather-balloon'
  | 'satellite'
  | 'iss';

export interface SkyObject {
  id: string;
  name: string;
  category: string;
  layerId: SkyLayerId;
  layerLabel: string;
  altitude: string;
  dimensions: string;
  description: string;
  fact: string;
  accentColor: string;
  image: string;
  modelType: SkyObjectModelType;
}

export interface SkyLifeStatus {
  status: 'abundant' | 'transitional' | 'none';
  headline: string;
  detail: string;
}

export interface SkyLayer {
  id: SkyLayerId;
  indexLabel: string;
  name: string;
  altitudeRange: string;
  minKm: number;
  maxKm: number;
  accentColor: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  bullets: string[];
  didYouKnow: string;
  lifeStatus: SkyLifeStatus;
  featuredObjectIds: string[];
}

export const SKY_OBJECTS: SkyObject[] = [
  {
    id: 'weather-balloon',
    name: 'Stratospheric Super Pressure Balloon',
    category: 'Atmospheric Sounding',
    layerId: 'stratosphere',
    layerLabel: 'Stratosphere',
    altitude: '25 – 38 km',
    dimensions: 'Up to 12 m+ envelope',
    description:
      'Helium-borne stratospheric payloads measure ozone, wind shear, and upper-air temperatures above weather systems.',
    fact: 'As air pressure drops in the stratosphere, latex sounding balloons expand over four times their launch width.',
    accentColor: '#00E5FF',
    image: 'assets/sky/stratosphere_balloon.jpg',
    modelType: 'weather-balloon',
  },
  {
    id: 'passenger-jet',
    name: 'Commercial Airliner',
    category: 'High-Altitude Aviation',
    layerId: 'troposphere',
    layerLabel: 'Upper Troposphere',
    altitude: '10 – 12 km',
    dimensions: '~64 m wingspan',
    description:
      'Cruising near the tropopause above storm turbulence, jetliners fly in thinner air to reduce aerodynamic drag.',
    fact: 'Outside air at cruising altitude hovers near −55°C while cabin pressure mirrors roughly 2,400 m elevation.',
    accentColor: '#38BDF8',
    image: 'assets/sky/troposphere_clouds.jpg',
    modelType: 'passenger-jet',
  },
  {
    id: 'hot-air-balloon',
    name: 'Tropospheric Cloud & Wind Ride',
    category: 'Buoyant Flight',
    layerId: 'troposphere',
    layerLabel: 'Troposphere',
    altitude: '0.3 – 3 km',
    dimensions: '~24 m envelope',
    description:
      'Buoyant craft rise cleanly through the lowest atmospheric layer on thermal density gradients.',
    fact: 'Balloon pilots steer horizontally by ascending or descending into opposing wind bands.',
    accentColor: '#F59E0B',
    image: 'assets/sky/troposphere_clouds.jpg',
    modelType: 'hot-air-balloon',
  },
  {
    id: 'iss',
    name: 'International Space Station',
    category: 'Crewed Orbital Lab',
    layerId: 'thermosphere',
    layerLabel: 'Thermosphere',
    altitude: '~408 km orbit',
    dimensions: '109 m truss span',
    description:
      'Circling Earth within the outer thermosphere, the ISS serves as a permanent microgravity observatory.',
    fact: 'Astronauts aboard experience 16 orbital sunrises and 16 sunsets every 24 hours.',
    accentColor: '#A78BFA',
    image: 'assets/sky/iss_orbit.jpg',
    modelType: 'iss',
  },
  {
    id: 'satellite',
    name: 'Earth Observation Satellites',
    category: 'Low Earth Orbit',
    layerId: 'thermosphere',
    layerLabel: 'Thermosphere · LEO',
    altitude: '500 – 600 km orbit',
    dimensions: '~6 m solar span',
    description:
      'High inside the outer thermosphere above Earth’s blue limb, orbital sensors monitor storms, ice, and oceans.',
    fact: 'Traveling at ~7.6 km/s, a low-Earth-orbit satellite loops the globe in roughly 95 minutes.',
    accentColor: '#FDE68A',
    image: 'assets/sky/karman_horizon.jpg',
    modelType: 'satellite',
  },
];

export const SKY_LAYERS: SkyLayer[] = [
  {
    id: 'troposphere',
    indexLabel: 'LAYER 01 · 0 – 12 KM',
    name: 'TROPOSPHERE',
    altitudeRange: '0 – 12 km approx.',
    minKm: 0,
    maxKm: 12,
    accentColor: '#38BDF8',
    subtitle: 'Where weather churns, clouds form, and flying life fills the sky.',
    image: 'assets/sky/troposphere_clouds.jpg',
    imageAlt: 'Cumulus clouds rising across a bright blue tropospheric sky',
    bullets: [
      'Holds ~75–80% of atmospheric mass and nearly all breathable oxygen.',
      'Thermal updrafts and winds carry soaring birds, bats, and migrating insects.',
      'Commercial jets cruise near the top at 10–12 km to clear weather.',
    ],
    didYouKnow:
      'The troposphere rises ~16–18 km thick over the warm equator, yet compresses to ~7–8 km over the poles.',
    lifeStatus: {
      status: 'abundant',
      headline: 'PRIMARY AERIAL HABITAT',
      detail:
        'Nearly all birds, echolocating bats, and wind-borne insects fly within this breathable lower layer.',
    },
    featuredObjectIds: ['passenger-jet'],
  },
  {
    id: 'stratosphere',
    indexLabel: 'LAYER 02 · 12 – 50 KM',
    name: 'STRATOSPHERE',
    altitudeRange: '12 – 50 km approx.',
    minKm: 12,
    maxKm: 50,
    accentColor: '#00E5FF',
    subtitle: 'Calm stratified air housing Earth’s UV-absorbing ozone shield.',
    image: 'assets/sky/stratosphere_balloon.jpg',
    imageAlt: 'NASA Super Pressure Balloon preparing for launch into the stratosphere',
    bullets: [
      'Ozone (O₃) between 15 and 35 km absorbs up to 99% of harsh solar UV light.',
      'Minimal vertical turbulence makes it ideal for scientific weather balloons.',
      'Air density drops too low and cold (−55°C) to sustain normal wildlife.',
    ],
    didYouKnow:
      'Some extraordinary flyers approach the tropopause border, yet no known resident bird populations live in the stratosphere.',
    lifeStatus: {
      status: 'transitional',
      headline: 'NO RESIDENT BIRD POPULATIONS',
      detail:
        'A few high-altitude flyers approach the upper tropopause border (~7–11.3 km), but the stratosphere is not a normal bird habitat.',
    },
    featuredObjectIds: ['weather-balloon'],
  },
  {
    id: 'mesosphere',
    indexLabel: 'LAYER 03 · 50 – 85 KM',
    name: 'MESOSPHERE',
    altitudeRange: '50 – 85 km approx.',
    minKm: 50,
    maxKm: 85,
    accentColor: '#818CF8',
    subtitle: 'Earth’s coldest atmospheric shell—where incoming meteors burn bright.',
    image: 'assets/sky/mesosphere_meteor.jpg',
    imageAlt: 'Perseid meteor streaking past the Milky Way as it burns in the mesosphere',
    bullets: [
      'Temperatures plunge near −90°C—the coldest region of Earth’s atmosphere.',
      'Hyper-velocity meteoroids compress thin gas here and vaporize into glowing trails.',
      'Thin atmospheric particles form rare electric-blue noctilucent clouds at polar twilight.',
    ],
    didYouKnow:
      'Millions of space dust particles enter daily, nearly all burning away harmlessly inside the mesosphere.',
    lifeStatus: {
      status: 'none',
      headline: 'NO KNOWN BIRD OR ANIMAL HABITAT.',
      detail:
        'Near-vacuum pressure and −90°C cold prevent winged flight or animal respiration.',
    },
    featuredObjectIds: [],
  },
  {
    id: 'thermosphere',
    indexLabel: 'LAYER 04 · 85 – 600 KM',
    name: 'THERMOSPHERE',
    altitudeRange: '85 – 600 km approx.',
    minKm: 85,
    maxKm: 98,
    accentColor: '#A78BFA',
    subtitle: 'Auroral curtains, orbital stations, and satellites circling in near-space.',
    image: 'assets/sky/thermosphere_aurora.jpg',
    imageAlt: 'Green and crimson Aurora Borealis viewed from orbit above Earth',
    bullets: [
      'Solar particles funnel along magnetic poles, lighting oxygen green and crimson.',
      'The International Space Station (~408 km) and satellites orbit inside this vast ionized layer.',
      'Ultra-thin gas offers zero aerodynamic lift or breathable air.',
    ],
    didYouKnow:
      'Even where sparse gas molecules carry high kinetic energy, the air is far too thin to feel warm.',
    lifeStatus: {
      status: 'none',
      headline: 'NO KNOWN ANIMAL LIFE.',
      detail:
        'Ionized orbital space hosts auroras, the ISS, and satellites—no birds or atmospheric animals exist here.',
    },
    featuredObjectIds: ['iss', 'satellite'],
  },
  {
    id: 'edge-of-space',
    indexLabel: 'BOUNDARY · 100 KM',
    name: 'EDGE OF SPACE',
    altitudeRange: '100 km · Kármán Line',
    minKm: 98,
    maxKm: 100,
    accentColor: '#FDE68A',
    subtitle: 'Where aerodynamic lift gives way to orbital freefall.',
    image: 'assets/sky/karman_horizon.jpg',
    imageAlt: 'Thin luminous blue atmospheric horizon and sunrise flare seen from orbit',
    bullets: [
      'At 100 km, wings can no longer generate lift below orbital velocity.',
      'Daytime skies turn deep cosmic black above a thin glowing blue limb.',
      'More than 99.999% of Earth’s atmospheric mass lies below this threshold.',
    ],
    didYouKnow:
      'From orbit, the entire breathable shell shielding life on Earth looks thinner than an apple’s skin.',
    lifeStatus: {
      status: 'none',
      headline: 'NO KNOWN ANIMAL LIFE.',
      detail:
        'Beyond the Kármán Line, only spacecraft and satellites operate above Earth’s protective air.',
    },
    featuredObjectIds: [],
  },
];
