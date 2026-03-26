import { Tower } from '../game/entities/Tower';
import { Enemy } from '../game/entities/Enemy';
import { IsometricRenderer } from './IsometricRenderer';
import * as gruntConfig from '../game/config/enemies/enemy-grunt.json';
import * as speederConfig from '../game/config/enemies/enemy-speeder.json';
import * as tankConfig from '../game/config/enemies/enemy-tank.json';

const TOWER_COLORS: Record<string, string> = {
  arrow: '#8B4513',
  cannon: '#555555',
  ice: '#87CEEB',
};

const ENEMY_COLORS: Record<string, string> = {
  grunt: gruntConfig.color as string,
  speeder: speederConfig.color as string,
  tank: tankConfig.color as string,
};

export class EntityRenderer {
  private ctx: CanvasRenderingContext2D;
  private iso: IsometricRenderer;
  private selectedTower: string | null = null;
  private hoverTile: { gx: number; gy: number } | null = null;

  constructor(ctx: CanvasRenderingContext2D, iso: IsometricRenderer) {
    this.ctx = ctx;
    this.iso = iso;
  }

  renderTowers(towers: Tower[]): void {
    for (const tower of towers) {
      if (!tower.active) continue;
      const pos = this.iso.worldToScreen(tower.position.x, tower.position.y);
      const color = TOWER_COLORS[tower.id.split('-')[0]] || '#888';

      // Draw base
      this.ctx.fillStyle = color;
      this.ctx.fillRect(pos.x - 12, pos.y - 12, 24, 24);

      // Draw tower top (3D effect)
      this.ctx.fillStyle = '#FFF';
      this.ctx.globalAlpha = 0.3;
      this.ctx.fillRect(pos.x - 12, pos.y - 12, 24, 8);
      this.ctx.globalAlpha = 1.0;

      // Draw range indicator if selected
      if (this.selectedTower === tower.id) {
        const range = tower.range;
        this.ctx.strokeStyle = 'rgba(255,255,0,0.3)';
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, range, 0, Math.PI * 2);
        this.ctx.stroke();
      }
    }
  }

  renderEnemies(enemies: Enemy[]): void {
    // Sort by worldX + worldY for correct isometric depth
    const sorted = [...enemies].sort((a, b) =>
      (a.position.x + a.position.y) - (b.position.x + b.position.y)
    );

    for (const enemy of sorted) {
      if (!enemy.active) continue;
      const pos = this.iso.worldToScreen(enemy.position.x, enemy.position.y);
      const color = ENEMY_COLORS[enemy.id.split('-')[0]] || '#888';
      const size = enemy.id.startsWith('tank') ? 14 : enemy.id.startsWith('speeder') ? 8 : 10;

      // Enemy body
      this.ctx.fillStyle = color;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
      this.ctx.fill();

      // HP bar
      const hpRatio = enemy.hp / enemy.maxHp;
      const barWidth = size * 2;
      this.ctx.fillStyle = '#333';
      this.ctx.fillRect(pos.x - barWidth / 2, pos.y - size - 6, barWidth, 4);
      this.ctx.fillStyle = hpRatio > 0.5 ? '#4CAF50' : hpRatio > 0.25 ? '#FF9800' : '#F44336';
      this.ctx.fillRect(pos.x - barWidth / 2, pos.y - size - 6, barWidth * hpRatio, 4);
    }
  }

  renderProjectiles(projectiles: { x: number; y: number; type: string }[]): void {
    for (const p of projectiles) {
      const pos = this.iso.worldToScreen(p.x, p.y);
      const color = p.type === 'arrow' ? '#8B4513' : p.type === 'cannonball' ? '#333' : '#87CEEB';
      const size = p.type === 'cannonball' ? 5 : 3;

      this.ctx.fillStyle = color;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  renderHoverTile(gx: number, gy: number, canBuild: boolean): void {
    const pos = this.iso.worldToScreen(gx, gy);
    const tw = 64; // tile width
    const th = 32; // tile height
    this.ctx.strokeStyle = canBuild ? 'rgba(0,255,0,0.5)' : 'rgba(255,0,0,0.5)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y - th / 4);
    this.ctx.lineTo(pos.x + tw / 2, pos.y);
    this.ctx.lineTo(pos.x, pos.y + th / 4);
    this.ctx.lineTo(pos.x - tw / 2, pos.y);
    this.ctx.closePath();
    this.ctx.stroke();
    this.ctx.lineWidth = 1;
  }

  setSelectedTower(id: string | null): void { this.selectedTower = id; }
  setHoverTile(tile: { gx: number; gy: number } | null): void { this.hoverTile = tile; }
}
