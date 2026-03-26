import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EnemyRegistry } from '../registry/EnemyRegistry';
import { TowerRegistry } from '../registry/TowerRegistry';
import { Vector } from '../core/Vector';

// Map config matching map-1.json
const MAP_CONFIG = { gridWidth: 16, tileWidth: 64, tileHeight: 32 };

describe('EnemyRegistry world positions', () => {
  beforeEach(() => {
    EnemyRegistry.setMapConfig(MAP_CONFIG);
    // Path with 3 distinct grid points → 3 distinct world points
    EnemyRegistry.setPath([
      new Vector(0, 5),   // world(352, 40)
      new Vector(3, 5),   // world(448, 64)
      new Vector(3, 2),   // world(544, 40)
    ]);
    EnemyRegistry.init();
  });

  afterEach(() => {
    (EnemyRegistry as any).enemies.clear();
    (EnemyRegistry as any).configs.clear();
  });

  it('enemy spawns at world position of first path point', () => {
    // pathPoint[0] = world(0,5) = (352, 40)
    const enemy = EnemyRegistry.create('grunt');
    expect(enemy).not.toBeNull();
    expect(enemy!.position.x).toBeCloseTo(352, 0);
    expect(enemy!.position.y).toBeCloseTo(40, 0);
  });

  it('enemy pathIndex starts at 1 (targeting second waypoint)', () => {
    // pathIndex=1 means enemy immediately targets pathPoint[1]=world(448,64)
    const enemy = EnemyRegistry.create('grunt');
    expect(enemy!.pathIndex).toBe(1);
  });

  it('enemy moves toward second waypoint from spawn', () => {
    // Enemy at world(352,40), targeting world(448,64), pathIndex=1
    const enemy = EnemyRegistry.create('grunt');
    const before = { x: enemy!.position.x, y: enemy!.position.y };

    enemy!.update(1 / 60);

    // Should have moved toward world(448, 64) — direction is +x
    expect(enemy!.position.x).toBeGreaterThan(before.x);
    expect(enemy!.pathIndex).toBe(1); // still at waypoint 1
  });

  it('getPathPoint returns world coordinates', () => {
    // pathPoint[0] = world(352, 40)
    // pathPoint[1] = world(448, 64)
    // pathPoint[2] = world(544, 40)
    const p0 = EnemyRegistry.getPathPoint(0);
    const p1 = EnemyRegistry.getPathPoint(1);
    const p2 = EnemyRegistry.getPathPoint(2);

    expect(p0.x).toBeCloseTo(352, 0);
    expect(p0.y).toBeCloseTo(40, 0);
    expect(p1.x).toBeCloseTo(448, 0);
    expect(p1.y).toBeCloseTo(64, 0);
    expect(p2.x).toBeCloseTo(544, 0);
    expect(p2.y).toBeCloseTo(40, 0);
  });
});

describe('BUG 3: Enemy spawn position fix', () => {
  beforeEach(() => {
    EnemyRegistry.setMapConfig(MAP_CONFIG);
    EnemyRegistry.setPath([
      new Vector(0, 5),   // world(352, 40)
      new Vector(3, 5),   // world(448, 64)
    ]);
    EnemyRegistry.init();
  });

  afterEach(() => {
    (EnemyRegistry as any).enemies.clear();
    (EnemyRegistry as any).configs.clear();
  });

  it('enemy should not be stuck at spawn — moves immediately toward waypoint', () => {
    const enemy = EnemyRegistry.create('grunt');

    // Enemy at world(352, 40), pathIndex=1, targeting world(448, 64)
    expect(enemy!.position.x).toBeCloseTo(352, 0);
    expect(enemy!.pathIndex).toBe(1); // FIXED: starts at 1

    // First update: moves toward waypoint
    const before = { x: enemy!.position.x, y: enemy!.position.y };
    enemy!.update(1 / 60);
    const after = { x: enemy!.position.x, y: enemy!.position.y };

    // FIXED: enemy moves immediately, not stuck at spawn
    expect(after.x).toBeGreaterThan(before.x);
    expect(enemy!.pathIndex).toBe(1);
  });
});
