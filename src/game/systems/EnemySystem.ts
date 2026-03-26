import { System } from './System';
import { Enemy } from '../entities/Enemy';
import { eventBus } from '../registry/TowerRegistry';

export class EnemySystem implements System {
  private enemies: Enemy[] = [];

  setEnemies(enemies: Enemy[]): void { this.enemies = enemies; }

  update(deltaTime: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      enemy.update(deltaTime);
    }
    // Remove dead enemies and emit kill events
    const dead = this.enemies.filter(e => !e.active);
    for (const d of dead) {
      if (d.hp <= 0) {
        d.onDeath(); // clean up pending timers
        eventBus.emit('enemy:killed', { id: d.id, reward: d.reward });
      }
    }
    this.enemies = this.enemies.filter(e => e.active);
  }

  getEnemies(): Enemy[] { return this.enemies; }

  reset(): void {
    // Clean up any pending timers from existing enemies
    for (const e of this.enemies) {
      e.onDeath();
    }
    this.enemies = [];
  }
}
