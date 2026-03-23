import { System } from './System';
import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';

export class TowerSystem implements System {
  private towers: Tower[] = [];
  private enemies: Enemy[] = [];

  setTowers(towers: Tower[]): void { this.towers = towers; }
  setEnemies(enemies: Enemy[]): void { this.enemies = enemies; }

  update(deltaTime: number): void {
    for (const tower of this.towers) {
      if (!tower.active) continue;
      tower.update(deltaTime);

      if (tower.canAttack()) {
        const target = this.findTarget(tower);
        if (target) {
          tower.attack(target);
        }
      }
    }
  }

  private findTarget(tower: Tower): Enemy | null {
    let closest: Enemy | null = null;
    let closestDist = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      const dist = tower.position.distanceTo(enemy.position);
      if (dist <= tower.range && dist < closestDist) {
        closest = enemy;
        closestDist = dist;
      }
    }
    return closest;
  }
}
