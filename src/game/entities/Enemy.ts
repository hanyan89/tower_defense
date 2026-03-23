import { Vector } from '../core/Vector';
import { Entity, EntityConfig } from './Entity';

export interface EnemyConfig extends EntityConfig {
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  armor: number;
}

export abstract class Enemy extends Entity {
  public hp: number;
  public maxHp: number;
  public speed: number;
  public reward: number;
  public armor: number;
  public pathIndex: number = 0;
  protected slowFactor: number = 1.0;

  constructor(config: EnemyConfig) {
    super(config);
    this.hp = config.hp;
    this.maxHp = config.maxHp;
    this.speed = config.speed;
    this.reward = config.reward;
    this.armor = config.armor;
  }

  update(_deltaTime: number): void {}

  takeDamage(amount: number): void {
    const effectiveDamage = Math.max(1, amount - this.armor);
    this.hp -= effectiveDamage;
    if (this.hp <= 0) {
      this.active = false;
    }
  }

  applySlow(factor: number): void {
    this.slowFactor = factor;
  }

  getEffectiveSpeed(): number {
    return this.speed * this.slowFactor;
  }

  render(ctx: CanvasRenderingContext2D): void {}
}
