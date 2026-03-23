import { Vector } from '../core/Vector';
import { Entity, EntityConfig } from './Entity';

export interface TowerConfig extends EntityConfig {
  range: number;
  damage: number;
  attackSpeed: number;
  projectileType: string;
}

export abstract class Tower extends Entity {
  public range: number;
  public damage: number;
  public attackSpeed: number;
  public projectileType: string;
  protected attackCooldown: number = 0;

  constructor(config: TowerConfig) {
    super(config);
    this.range = config.range;
    this.damage = config.damage;
    this.attackSpeed = config.attackSpeed;
    this.projectileType = config.projectileType;
  }

  update(deltaTime: number): void {
    this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
  }

  abstract attack(target: Entity): void;
  abstract getProjectileSpeed(): number;
  getProjectile(): { speed: number; damage: number; type: string } {
    return { speed: 300, damage: this.damage, type: this.projectileType };
  }

  canAttack(): boolean {
    return this.attackCooldown <= 0;
  }

  resetCooldown(): void {
    this.attackCooldown = 1 / this.attackSpeed;
  }
}
