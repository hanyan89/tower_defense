export interface TileConfig {
  type: 'ground' | 'path' | 'buildable';
  x: number;
  y: number;
}

export interface MapData {
  id: string;
  name: string;
  gridWidth: number;
  gridHeight: number;
  tileWidth: number;
  tileHeight: number;
  tiles: TileConfig[];
  path: { x: number; y: number }[];
}
