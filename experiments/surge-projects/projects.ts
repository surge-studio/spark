export const studio = {
  id: 'surge',
  name: 'Surge Studio',
  url: 'https://www.surge.studio/',
} as const;

interface Project {
  name: string;
  summary: string;
  showSummary?: boolean;
  keywords?: string;
  icon: string;
  url: `https://${string}`;
}

// Use canonical destinations here so every host shares the same directory.
export const projects = {
  skies: {
    name: 'Skies',
    summary: 'Clouds, weather and light',
    keywords: 'environment sky skybox',
    icon: 'Cloud',
    url: 'https://skies.surge.studio/',
  },
  water: {
    name: 'Water',
    summary: 'Oceans and waterfalls',
    keywords: 'environment rivers ponds',
    icon: 'Waves',
    url: 'https://water.surge.studio/',
  },
  trees: {
    name: 'Trees',
    summary: 'Seasonal forests',
    keywords: 'environment',
    icon: 'Trees',
    url: 'https://trees.surge.studio/',
  },
  grass: {
    name: 'Grass',
    summary: 'Windblown meadows',
    keywords: 'environment wildflowers flowers',
    icon: 'Sprout',
    url: 'https://grass.surge.studio/',
  },
  rocks: {
    name: 'Rocks',
    summary: 'Stones and boulders',
    keywords: 'environment',
    icon: 'Mountain',
    url: 'https://rocks.surge.studio/',
  },
  textures: {
    name: 'Textures',
    summary: 'Tileable PBR materials',
    keywords: 'environment',
    icon: 'Layers',
    url: 'https://textures.surge.studio/',
  },
  humans: {
    name: 'Humans',
    summary: 'Realistic 3D characters',
    keywords: 'models',
    icon: 'ScanFace',
    url: 'https://humans.surge.studio/',
  },
  jellybeans: {
    name: 'Jellybeans',
    summary: 'Playful 3D characters',
    keywords: 'models',
    icon: 'Smile',
    url: 'https://jellybeans.surge.studio/',
  },
  armour: {
    name: 'Armour',
    summary: 'Modular suits of armour',
    keywords: 'models armor',
    icon: 'ShieldHalf',
    url: 'https://armour.surge.studio/',
  },
  weapons: {
    name: 'Weapons',
    summary: 'Swords, axes and maces',
    keywords: 'models',
    icon: 'Swords',
    url: 'https://weapons.surge.studio/',
  },
  buildings: {
    name: 'Buildings',
    summary: 'Architecture and interiors',
    keywords: 'models',
    icon: 'Building2',
    url: 'https://buildings.surge.studio/',
  },
  vehicles: {
    name: 'Vehicles',
    summary: 'Cars, bikes and trucks',
    keywords: 'models',
    icon: 'CarFront',
    url: 'https://vehicles.surge.studio/',
  },
  hud: {
    name: 'HUD',
    summary: 'In-game UI components',
    keywords: 'heads up display',
    icon: 'PanelsTopLeft',
    url: 'https://hud.surge.studio/',
  },
  spark: {
    name: 'Spark',
    summary: 'UI for creative tools',
    showSummary: true,
    icon: 'Zap',
    url: 'https://spark.surge.studio/',
  },
  assets: {
    name: 'Free Game Assets',
    summary: 'Art, audio and game tools',
    showSummary: true,
    icon: 'Box',
    url: 'https://www.freegameassets.com/',
  },
  temploid: {
    name: 'Temploid',
    summary: 'Solo & party games',
    showSummary: true,
    icon: 'Gamepad2',
    url: 'https://temploid.com/',
  },
  ev: {
    name: 'EV Native',
    summary: 'Compare EVs',
    showSummary: true,
    icon: 'Car',
    url: 'https://www.evnative.com/',
  },
} as const satisfies Record<string, Project>;

// Existing Radio hosts can still pass their ID without adding a directory link.
export type ProjectId = keyof typeof projects | typeof studio.id | 'radio';

export const groups = {
  '3D assets': [
    'skies',
    'water',
    'trees',
    'grass',
    'rocks',
    'textures',
    'humans',
    'jellybeans',
    'armour',
    'weapons',
    'buildings',
    'vehicles',
  ],
  Interface: ['hud', 'spark'],
  'More from Surge': ['assets', 'temploid', 'ev'],
} as const satisfies Record<string, readonly (keyof typeof projects)[]>;
