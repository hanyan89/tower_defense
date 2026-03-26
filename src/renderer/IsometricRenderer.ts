import { GameMap } from '../game/map/GameMap';

export class IsometricRenderer {
  private ctx: CanvasRenderingContext2D;
  private map: GameMap;
  private offsetX: number;
  private offsetY: number;

  constructor(ctx: CanvasRenderingContext2D, map: GameMap) {
    this.ctx = ctx;
    this.map = map;
    // offsetX must match gridToWorld's center: gridWidth * tw / 2
    this.offsetX = (map.data.gridWidth * map.data.tileWidth) / 2;
    // offsetY: center the map diamond vertically on canvas
    // diamond height = (gridWidth + gridHeight) * th / 2
    const diamondHeight = (map.data.gridWidth + map.data.gridHeight) * (map.data.tileHeight / 2);
    this.offsetY = (ctx.canvas.height - diamondHeight) / 2;
  }

  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    const tw = this.map.data.tileWidth;
    const th = this.map.data.tileHeight;
    // Correct 2:1 isometric projection with no row overlap
    // sx = (worldX - worldY) * (tw/2) + offsetX
    // sy = (worldX + worldY) * (th/4) + offsetY
    return {
      x: (worldX - worldY) * (tw / 2) + this.offsetX,
      y: (worldX + worldY) * (th / 4) + this.offsetY,
    };
  }

  drawTile(gridX: number, gridY: number, fillColor: string, strokeColor?: string): void {
    const tw = this.map.data.tileWidth;
    const th = this.map.data.tileHeight;
    const pos = this.worldToScreen(gridX, gridY);

    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y - th / 4);
    this.ctx.lineTo(pos.x + tw / 2, pos.y);
    this.ctx.lineTo(pos.x, pos.y + th / 4);
    this.ctx.lineTo(pos.x - tw / 2, pos.y);
    this.ctx.closePath();

    this.ctx.fillStyle = fillColor;
    this.ctx.fill();
    if (strokeColor) {
      this.ctx.strokeStyle = strokeColor;
      this.ctx.stroke();
    }
  }

  drawMap(): void {
    const { gridWidth, gridHeight } = this.map.data;

    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        const isPath = this.map.isPath(x, y);
        const isBuildable = this.map.isBuildable(x, y);

        if (isPath) {
          this.drawTile(x, y, '#8B7355', '#6B5344');
        } else if (isBuildable) {
          this.drawTile(x, y, '#4A7C59', '#3A6249');
        } else {
          this.drawTile(x, y, '#3D5C3D', '#2D4C2D');
        }
      }
    }
  }

  getDepthSortKey(gridX: number, gridY: number): number {
    return gridX + gridY;
  }
}
