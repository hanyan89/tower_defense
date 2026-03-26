import { Tower, TowerConfig } from '../entities/Tower';
import { Entity } from '../entities/Entity';
import { EventBus } from '../core/EventBus';
import { GameMap } from '../map/GameMap';
import * as arrowConfig from '../config/towers/tower-arrow.json';
import * as cannonConfig from '../config/towers/tower-cannon.json';
import * as iceConfig from '../config/towers/tower-ice.json';

export const eventBus = new EventBus();

type TowerConstructor = new (config: TowerConfig) => Tower;

export class TowerRegistry {
  private static towers: Map<string, TowerConstructor> = new Map();
  private static configs: Map<string, unknown> = new Map();
  private static mapConfig: { gridWidth: number; tileWidth: number; tileHeight: number } | null = null;

  static setMapConfig(config: { gridWidth: number; tileWidth: number; tileHeight: number }): void {
    this.mapConfig = config;
  }

  static register(typeId: string, towerClass: TowerConstructor, config: unknown): void {
    this.towers.set(typeId, towerClass);
    this.configs.set(typeId, config);
  }

  static create(typeId: string, gridX: number, gridY: number): Tower | null {
    const TowerClass = this.towers.get(typeId);
    if (!TowerClass) return null;
    const config = this.configs.get(typeId) as TowerConfig;
    // Convert grid coordinates to world coordinates
    let x: number, y: number;
    if (this.mapConfig) {
      const world = GameMap.worldFromGrid(gridX, gridY, this.mapConfig.gridWidth, this.mapConfig.tileWidth, this.mapConfig.tileHeight);
      x = world.x;
      y = world.y;
    } else {
      x = gridX;
      y = gridY;
    }
    return new TowerClass({ ...config, x, y, id: `${typeId}-${Date.now()}-${Math.random()}` });
  }

  static getConfig(typeId: string): unknown {
    return this.configs.get(typeId);
  }

  static getAllConfigs(): unknown[] {
    return Array.from(this.configs.values());
  }

  static getAllTowerIds(): string[] {
    return Array.from(this.towers.keys());
  }

  static init(): void {
    // Arrow tower
    class ArrowTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: this.getProjectileSpeed(),
          damage: this.damage,
          type: 'arrow',
        });
      }
      getProjectileSpeed(): number { return 400; }
      getProjectile() { return { speed: 400, damage: this.damage, type: 'arrow' }; }
    }

    // Cannon tower - splash damage
    class CannonTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: 250,
          damage: this.damage,
          type: 'cannonball',
          splashRadius: 30,
        });
      }
      getProjectileSpeed(): number { return 250; }
      getProjectile() { return { speed: 250, damage: this.damage, type: 'cannonball' }; }
    }

    // Ice tower - slow effect
    class IceTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: 300,
          damage: this.damage,
          type: 'ice',
          slowDuration: 2.0,
          slowFactor: 0.5,
        });
      }
      getProjectileSpeed(): number { return 300; }
      getProjectile() { return { speed: 300, damage: this.damage, type: 'ice' }; }
    }

    this.register('arrow', ArrowTower, arrowConfig);
    this.register('cannon', CannonTower, cannonConfig);
    this.register('ice', IceTower, iceConfig);
  }
}
