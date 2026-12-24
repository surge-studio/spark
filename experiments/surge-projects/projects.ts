export const studio = {
  id: 'surge',
  name: 'Surge Studio',
  url: 'https://www.surge.studio/',
} as const;

interface Project {
  name: string;
  summary: string;
  icon: string;
  url: `https://${string}`;
}

// List only launched products. A reachable preview URL does not count as a launch.
export const projects = {
  temploid: {
    name: 'Temploid',
    summary: 'Solo & party games',
    icon: 'Gamepad2',
    url: 'https://temploid.com/',
  },
  assets: {
    name: 'Free Game Assets',
    summary: 'Art, audio and game tools',
    icon: 'Box',
    url: 'https://www.freegameassets.com/',
  },
  spark: {
    name: 'Spark',
    summary: 'UI for creative tools',
    icon: 'Zap',
    url: 'https://spark.surge.studio/',
  },
  ev: {
    name: 'EV Native',
    summary: 'Compare EVs',
    icon: 'Car',
    url: 'https://www.evnative.com/',
  },
  radio: {
    name: 'Radio',
    summary: 'Live radio stations',
    icon: 'AudioLines',
    url: 'https://radio.surge.studio/',
  },
  jellybeans: {
    name: 'Jellybeans',
    summary: 'Design 3D characters',
    icon: 'Smile',
    url: 'https://jellybeans.surge.studio/',
  },
  skies: {
    name: 'Skies',
    summary: 'Clouds, weather and light',
    icon: 'Cloud',
    url: 'https://skies.surge.studio/',
  },
} as const satisfies Record<string, Project>;

export type ProjectId = keyof typeof projects | typeof studio.id;

export const groups = {
  Create: ['jellybeans', 'skies'],
  Resources: ['spark', 'assets'],
  Explore: ['temploid', 'ev', 'radio'],
} as const satisfies Record<string, readonly (keyof typeof projects)[]>;
