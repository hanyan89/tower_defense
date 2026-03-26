import { MapData } from './MapConfig';
import { Vector } from '../core/Vector';

export class GameMap {
  public readonly data: MapData;
  private buildableTiles: Set<string> = new Set();
  private pathTiles: Set<string> = new Set();

  constructor(data: MapData) {
    this.data = data;
    this.processTiles();
  }

  private processTiles(): void {
    // Mark path tiles
    for (const p of this.data.path) {
      const key = `${p.x},${p.y}`;
      this.pathTiles.add(key);
    }

    // Generate surrounding buildable tiles (adjacent to path)
    for (const p of this.data.path) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = p.x + dx;
          const ny = p.y + dy;
          const key = `${nx},${ny}`;
          if (!this.pathTiles.has(key) && nx >= 0 && nx < this.data.gridWidth && ny >= 0 && ny < this.data.gridHeight) {
            this.buildableTiles.add(key);
          }
        }
      }
    }
  }

  isBuildable(gridX: number, gridY: number): boolean {
    return this.buildableTiles.has(`${gridX},${gridY}`);
  }

  isPath(gridX: number, gridY: number): boolean {
    return this.pathTiles.has(`${gridX},${gridY}`);
  }

  getPathPoints(): Vector[] {
    return this.data.path.map(p => new Vector(p.x, p.y));
  }

  getWorldPathPoints(): Vector[] {
    return this.data.path.map(p => this.gridToWorld(p.x, p.y));
  }

  gridToWorld(gridX: number, gridY: number): Vector {
    const tw = this.data.tileWidth;
    const th = this.data.tileHeight;
    return new Vector(
      (gridX - gridY) * (tw / 2) + (this.data.gridWidth * tw / 2),
      (gridX + gridY) * (th / 4)
    );
  }

  /** Static helper for use by registries that don't have a GameMap instance */
  static worldFromGrid(gx: number, gy: number, gridWidth: number, tileWidth: number, tileHeight: number): Vector {
    return new Vector(
      (gx - gy) * (tileWidth / 2) + (gridWidth * tileWidth / 2),
      (gx + gy) * (tileHeight / 4)
    );
  }
}
