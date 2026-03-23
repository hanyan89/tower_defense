import { System } from './System';
import { Vector } from '../core/Vector';
import { Enemy } from '../entities/Enemy';
import { eventBus } from '../registry/TowerRegistry';

interface ActiveProjectile {
  x: number; y: number;
  targetX: number; targetY: number;
  speed: number; damage: number; type: string;
  splashRadius?: number; slowDuration?: number; slowFactor?: number;
  hit?: boolean;
}

export class ProjectileSystem implements System {
  private projectiles: ActiveProjectile[] = [];
  private enemies: Enemy[] = [];

  constructor() {
    eventBus.on('projectile:spawn', (data: unknown) => {
      this.addProjectile(data as ActiveProjectile);
    });
  }

  setEnemies(enemies: Enemy[]): void { this.enemies = enemies; }

  update(deltaTime: number): void {
    for (const p of this.projectiles) {
      const target = new Vector(p.targetX, p.targetY);
      const pos = new Vector(p.x, p.y);
      const dir = target.subtract(pos).normalize();
      const moveStep = dir.multiply(p.speed * deltaTime);

      p.x += moveStep.x;
      p.y += moveStep.y;

      // Check hit
      const dist = pos.distanceTo(target);
      if (dist < 10) {
        this.applyDamage(p);
        p.hit = true;
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.hit);
  }

  private applyDamage(p: ActiveProjectile): void {
    if (p.splashRadius) {
      // Splash damage
      for (const enemy of this.enemies) {
        if (!enemy.active) continue;
        const dist = enemy.position.distanceTo(new Vector(p.targetX, p.targetY));
        if (dist <= p.splashRadius) {
          enemy.takeDamage(p.damage);
        }
      }
    } else {
      // Single target
      for (const enemy of this.enemies) {
        if (!enemy.active) continue;
        const dist = enemy.position.distanceTo(new Vector(p.targetX, p.targetY));
        if (dist < 20) {
          enemy.takeDamage(p.damage);
          if (p.slowDuration && p.slowFactor) {
            enemy.applySlow(p.slowFactor);
            setTimeout(() => { enemy.applySlow(1.0); }, p.slowDuration! * 1000);
          }
          break;
        }
      }
    }
  }

  getProjectiles(): ActiveProjectile[] { return this.projectiles; }

  addProjectile(data: ActiveProjectile): void {
    this.projectiles.push({ ...data, hit: false });
  }
}
