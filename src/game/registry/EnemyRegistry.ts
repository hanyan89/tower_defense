import { Enemy, EnemyConfig } from '../entities/Enemy';
import { Vector } from '../core/Vector';
import * as gruntConfig from '../config/enemies/enemy-grunt.json';
import * as speederConfig from '../config/enemies/enemy-speeder.json';
import * as tankConfig from '../config/enemies/enemy-tank.json';
import { eventBus } from './TowerRegistry';

type EnemyConstructor = new (config: EnemyConfig) => Enemy;

export class EnemyRegistry {
  private static enemies: Map<string, EnemyConstructor> = new Map();
  private static configs: Map<string, unknown> = new Map();
  private static pathPoints: Vector[] = [];

  static setPath(path: Vector[]): void {
    this.pathPoints = path;
  }

  static register(typeId: string, enemyClass: EnemyConstructor, config: unknown): void {
    this.enemies.set(typeId, enemyClass);
    this.configs.set(typeId, config);
  }

  static create(typeId: string): Enemy | null {
    const EnemyClass = this.enemies.get(typeId);
    if (!EnemyClass) return null;
    const config = this.configs.get(typeId) as Omit<EnemyConfig, 'x' | 'y' | 'id'>;
    const startPos = this.pathPoints[0] || new Vector(0, 0);
    return new EnemyClass({
      ...config,
      id: `${typeId}-${Date.now()}-${Math.random()}`,
      x: startPos.x,
      y: startPos.y,
    } as EnemyConfig);
  }

  static getConfig(typeId: string): unknown {
    return this.configs.get(typeId);
  }

  static getPathPoint(index: number): Vector {
    return this.pathPoints[index] || this.pathPoints[this.pathPoints.length - 1];
  }

  static getPathLength(): number {
    return this.pathPoints.length;
  }

  static init(): void {
    class GruntEnemy extends Enemy {
      update(deltaTime: number): void {
        if (this.pathIndex >= EnemyRegistry.getPathLength()) {
          this.active = false;
          eventBus.emit('enemy:reached_end', { id: this.id });
          return;
        }
        const target = EnemyRegistry.getPathPoint(this.pathIndex);
        const dir = target.subtract(this.position).normalize();
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * 50);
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
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * 50);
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
        const moveStep = dir.multiply(this.getEffectiveSpeed() * deltaTime * 50);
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
