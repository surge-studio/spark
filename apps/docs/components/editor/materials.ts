export interface Finish {
  color: string;
  roughness: number;
  metallic: number;
  relief: number;
  scale: number;
  rotation: number;
  exposure: number;
}

export type Pattern =
  | 'patina'
  | 'marble'
  | 'brushed'
  | 'clay'
  | 'wood'
  | 'stone'
  | 'glaze'
  | 'weave';

export interface Material {
  id: string;
  name: string;
  family: string;
  tags: readonly string[];
  pattern: Pattern;
  fleck: string;
  finish: Finish;
}

export const materials: Material[] = [
  {
    id: 'patina',
    name: 'Verdigris',
    family: 'Metal',
    tags: ['Weathered', 'Textured', 'Cool'],
    pattern: 'patina',
    fleck: '#ED9653',
    finish: {
      color: '#38968B',
      metallic: 78,
      roughness: 38,
      relief: 48,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'carrara',
    name: 'Carrara',
    family: 'Stone',
    tags: ['Veined', 'Polished', 'Cool'],
    pattern: 'marble',
    fleck: '#585963',
    finish: {
      color: '#EDE8DD',
      metallic: 8,
      roughness: 26,
      relief: 8,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'bronze',
    name: 'Bronze',
    family: 'Metal',
    tags: ['Brushed', 'Warm'],
    pattern: 'brushed',
    fleck: '#FFCE9F',
    finish: {
      color: '#D88C54',
      metallic: 96,
      roughness: 31,
      relief: 23,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    family: 'Stone',
    tags: ['Textured', 'Dark', 'Matte'],
    pattern: 'stone',
    fleck: '#717584',
    finish: {
      color: '#26272D',
      metallic: 32,
      roughness: 44,
      relief: 78,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    family: 'Ceramic',
    tags: ['Glazed', 'Glossy', 'Cool'],
    pattern: 'glaze',
    fleck: '#8FBFFF',
    finish: {
      color: '#1E53C6',
      metallic: 15,
      roughness: 17,
      relief: 12,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'walnut',
    name: 'Walnut',
    family: 'Wood',
    tags: ['Grained', 'Warm'],
    pattern: 'wood',
    fleck: '#371B0C',
    finish: {
      color: '#B57849',
      metallic: 5,
      roughness: 53,
      relief: 34,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'silver',
    name: 'Silver',
    family: 'Metal',
    tags: ['Brushed', 'Polished', 'Cool'],
    pattern: 'brushed',
    fleck: '#F4F8FF',
    finish: {
      color: '#B7BFCB',
      metallic: 100,
      roughness: 25,
      relief: 18,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'clay',
    name: 'Terracotta',
    family: 'Ceramic',
    tags: ['Matte', 'Textured', 'Warm'],
    pattern: 'clay',
    fleck: '#FBC6A0',
    finish: {
      color: '#C45E3C',
      metallic: 0,
      roughness: 79,
      relief: 39,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'marble',
    name: 'Portoro',
    family: 'Stone',
    tags: ['Veined', 'Polished', 'Dark'],
    pattern: 'marble',
    fleck: '#E9A955',
    finish: {
      color: '#1C1B20',
      metallic: 17,
      roughness: 19,
      relief: 8,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'linen',
    name: 'Linen',
    family: 'Fabric',
    tags: ['Woven', 'Matte', 'Warm'],
    pattern: 'weave',
    fleck: '#9E835B',
    finish: {
      color: '#DED5BA',
      metallic: 0,
      roughness: 86,
      relief: 65,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'jade',
    name: 'Jade',
    family: 'Ceramic',
    tags: ['Glazed', 'Glossy', 'Cool'],
    pattern: 'glaze',
    fleck: '#B1F5C1',
    finish: {
      color: '#438671',
      metallic: 12,
      roughness: 21,
      relief: 12,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
  {
    id: 'gilded',
    name: 'Gold leaf',
    family: 'Metal',
    tags: ['Weathered', 'Glossy', 'Warm'],
    pattern: 'patina',
    fleck: '#FFF1A2',
    finish: {
      color: '#D89326',
      metallic: 100,
      roughness: 23,
      relief: 21,
      scale: 1,
      rotation: 0,
      exposure: 0,
    },
  },
];

export const previewModels = ['Knot', 'Sphere', 'Torus', 'Tile'] as const;

export type PreviewModel = (typeof previewModels)[number];

export interface View {
  model: PreviewModel;
  yaw: number;
  pitch: number;
  zoom: number;
}

export const defaultView: View = {
  model: 'Knot',
  yaw: -0.22,
  pitch: 0.24,
  zoom: 100,
};
