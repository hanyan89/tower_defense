import { Vector } from '../core/Vector';

export interface EntityConfig {
  id: string;
  x: number;
  y: number;
}

export abstract class Entity {
  public id: string;
  public position: Vector;
  public active: boolean = true;

  constructor(config: EntityConfig) {
    this.id = config.id;
    this.position = new Vector(config.x, config.y);
  }

  abstract update(deltaTime: number): void;
  render(_ctx: CanvasRenderingContext2D): void {}
}
