import { Enemy, EnemyConfig } from '../entities/Enemy';
import { Vector } from '../core/Vector';
import { GameMap } from '../map/GameMap';
import * as gruntConfig from '../config/enemies/enemy-grunt.json';
import * as speederConfig from '../config/enemies/enemy-speeder.json';
import * as tankConfig from '../config/enemies/enemy-tank.json';
import { eventBus } from './TowerRegistry';

type EnemyConstructor = new (config: EnemyConfig) => Enemy;

export class EnemyRegistry {
  private static enemies: Map<string, EnemyConstructor> = new Map();
  private static configs: Map<string, unknown> = new Map();
  private static gridPathPoints: Vector[] = [];
  private static worldPathPoints: Vector[] = [];
  private static mapConfig: { gridWidth: number; tileWidth: number; tileHeight: number } | null = null;

  /** Returns pixels per second per grid unit: tileWidth / 32 (32px = 1 grid unit in world space) */
  private static getMovementScale(): number {
    // Config speeds are in "grid units per second". Convert to world pixels:
    // 1 grid unit = tileWidth world pixels (e.g. 64px)
    // So movementScale = tileWidth / 32 means: speed 1.5 = 1.5 grid/s = 3 world/s at tw=64
    return this.mapConfig ? this.mapConfig.tileWidth / 32 : 64 / 32;
  }

  static setPath(path: Vector[]): void {
    this.gridPathPoints = path;
    if (this.mapConfig) {
      this.worldPathPoints = path.map(p =>
        GameMap.worldFromGrid(p.x, p.y, this.mapConfig!.gridWidth, this.mapConfig!.tileWidth, this.mapConfig!.tileHeight)
      );
    }
  }

  static setMapConfig(config: { gridWidth: number; tileWidth: number; tileHeight: number }): void {
    this.mapConfig = config;
    this.worldPathPoints = this.gridPathPoints.map(p =>
      GameMap.worldFromGrid(p.x, p.y, config.gridWidth, config.tileWidth, config.tileHeight)
    );
  }

  static register(typeId: string, enemyClass: EnemyConstructor, config: unknown): void {
    this.enemies.set(typeId, enemyClass);
    this.configs.set(typeId, config);
  }

  static create(typeId: string): Enemy | null {
    const EnemyClass = this.enemies.get(typeId);
    if (!EnemyClass) return null;
    const config = this.configs.get(typeId) as Omit<EnemyConfig, 'x' | 'y' | 'id'>;
    // Spawn at world position of first path point
    const startPos = this.worldPathPoints[0] || this.gridPathPoints[0] || new Vector(0, 0);
    const enemy = new EnemyClass({
      ...config,
      id: `${typeId}-${Date.now()}-${Math.random()}`,
      x: startPos.x,
      y: startPos.y,
    } as EnemyConfig);
    // Start targeting second waypoint so we immediately move toward it
    enemy.pathIndex = 1;
    return enemy;
  }

  /** Create an enemy at an explicit world position (useful for testing) */
  static createAt(typeId: string, worldX: number, worldY: number): Enemy | null {
    const EnemyClass = this.enemies.get(typeId);
    if (!EnemyClass) return null;
    const config = this.configs.get(typeId) as Omit<EnemyConfig, 'x' | 'y' | 'id'>;
    const enemy = new EnemyClass({
      ...config,
      id: `${typeId}-${Date.now()}-${Math.random()}`,
      x: worldX,
      y: worldY,
    } as EnemyConfig);
    // Don't set pathIndex for explicitly placed enemies (no path to follow)
    enemy.pathIndex = 9999; // won't follow path
    return enemy;
  }

  static getConfig(typeId: string): unknown {
    return this.configs.get(typeId);
  }

  static getPathPoint(index: number): Vector {
    return this.worldPathPoints[index] || this.worldPathPoints[this.worldPathPoints.length - 1] ||
           this.gridPathPoints[index] || this.gridPathPoints[this.gridPathPoints.length - 1];
  }

  static getGridPathPoint(index: number): Vector {
    return this.gridPathPoints[index] || this.gridPathPoints[this.gridPathPoints.length - 1];
  }

  static getPathLength(): number {
    return this.worldPathPoints.length || this.gridPathPoints.length;
  }

  static init(): void {
    class GruntEnemy extends Enemy {
      update(deltaTime: number): void {
        // Start at pathIndex=1 so we immediately move toward second waypoint
        if (this.pathIndex >= EnemyRegistry.getPathLength()) {
          this.active = false;
          eventBus.emit('enemy:reached_end', { id: this.id });
          return;
        }
        const target = EnemyRegistry.getPathPoint(this.pathIndex);
        const dir = target.subtract(this.position).normalize();
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * EnemyRegistry.getMovementScale());
        const dist = this.position.distanceTo(target);

        if (dist < 5) {
          this.pathIndex++;
        } else {
          this.position = this.position.add(moveStep);
        }
      }
    }

    class SpeederEnemy extends Enemy {
      update(deltaTime: number): void {
        if (this.pathIndex >= EnemyRegistry.getPathLength()) {
          this.active = false;
          eventBus.emit('enemy:reached_end', { id: this.id });
          return;
        }
        const target = EnemyRegistry.getPathPoint(this.pathIndex);
        const dir = target.subtract(this.position).normalize();
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * EnemyRegistry.getMovementScale());
        const dist = this.position.distanceTo(target);

        if (dist < 5) {
          this.pathIndex++;
        } else {
          this.position = this.position.add(moveStep);
        }
      }
    }

    class TankEnemy extends Enemy {
      update(deltaTime: number): void {
        if (this.pathIndex >= EnemyRegistry.getPathLength()) {
          this.active = false;
          eventBus.emit('enemy:reached_end', { id: this.id });
          return;
        }
        const target = EnemyRegistry.getPathPoint(this.pathIndex);
        const dir = target.subtract(this.position).normalize();
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * EnemyRegistry.getMovementScale());
        const dist = this.position.distanceTo(target);

        if (dist < 5) {
          this.pathIndex++;
        } else {
          this.position = this.position.add(moveStep);
        }
      }
    }

    this.register('grunt', GruntEnemy, gruntConfig);
    this.register('speeder', SpeederEnemy, speederConfig);
    this.register('tank', TankEnemy, tankConfig);
  }
}
