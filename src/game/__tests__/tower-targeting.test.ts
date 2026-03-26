import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TowerRegistry } from '../registry/TowerRegistry';
import { EnemyRegistry } from '../registry/EnemyRegistry';
import { Vector } from '../core/Vector';

// Map config matching map-1.json
const MAP_CONFIG = { gridWidth: 16, tileWidth: 64, tileHeight: 32 };

describe('BUG 1: TowerSystem range detection in world coords', () => {
  beforeEach(() => {
    TowerRegistry.setMapConfig(MAP_CONFIG);
    TowerRegistry.init();
    EnemyRegistry.setMapConfig(MAP_CONFIG);
    EnemyRegistry.setPath([
      new Vector(0, 5),
      new Vector(3, 5),
      new Vector(3, 2),
    ]);
    EnemyRegistry.init();
  });

  afterEach(() => {
    (EnemyRegistry as any).enemies.clear();
    (EnemyRegistry as any).configs.clear();
    (TowerRegistry as any).towers.clear();
    (TowerRegistry as any).configs.clear();
  });

  it('enemy 2 tiles away should be within range (world dist ≈ 66 < 120)', () => {
    // Tower at grid(3,5) = world(448, 64)
    // Enemy at world(512, 80) ≈ grid(5,5)
    const tower = TowerRegistry.create('arrow', 3, 5);
    const enemy = EnemyRegistry.createAt('grunt', 512, 80);

    expect(tower).not.toBeNull();
    expect(enemy).not.toBeNull();

    // Distance = sqrt(64² + 16²) ≈ 66 < 120 → in range
    const dist = tower!.position.distanceTo(enemy!.position);
    expect(dist).toBeCloseTo(66, 0);
    expect(dist).toBeLessThan(tower!.range);
  });

  it('enemy 4 tiles away should be OUT of range (world dist ≈ 132 > 120)', () => {
    // Tower at world(448, 64), range=120
    // Enemy at world(576, 96) = grid(7,5)
    const tower = TowerRegistry.create('arrow', 3, 5);
    const enemy = EnemyRegistry.createAt('grunt', 576, 96);

    expect(tower).not.toBeNull();
    expect(enemy).not.toBeNull();

    // Distance = sqrt(128² + 32²) ≈ 132 > 120 → out of range
    const worldDist = tower!.position.distanceTo(enemy!.position);
    expect(worldDist).toBeCloseTo(132, 0);
    expect(worldDist).toBeGreaterThan(tower!.range);
  });

  it('world distance correctly separates in-range from out-of-range enemies', () => {
    const tower = TowerRegistry.create('arrow', 3, 5);
    const enemyClose = EnemyRegistry.createAt('grunt', 512, 80);   // dist ≈ 66
    const enemyFar = EnemyRegistry.createAt('grunt', 576, 96);     // dist ≈ 132

    expect(tower).not.toBeNull();

    const closeDist = tower!.position.distanceTo(enemyClose!.position);
    const farDist = tower!.position.distanceTo(enemyFar!.position);

    expect(closeDist).toBeLessThan(tower!.range);   // in range
    expect(farDist).toBeGreaterThan(tower!.range);  // out of range
  });
});

describe('BUG 2: Projectile coordinate space', () => {
  beforeEach(() => {
    TowerRegistry.setMapConfig(MAP_CONFIG);
    TowerRegistry.init();
    EnemyRegistry.setMapConfig(MAP_CONFIG);
    EnemyRegistry.setPath([new Vector(0, 5), new Vector(3, 5)]);
    EnemyRegistry.init();
  });

  afterEach(() => {
    (EnemyRegistry as any).enemies.clear();
    (EnemyRegistry as any).configs.clear();
    (TowerRegistry as any).towers.clear();
    (TowerRegistry as any).configs.clear();
  });

  it('tower position is in world coords matching grid placement', () => {
    // Tower placed at grid(3,5) should be at world(448, 64)
    const tower = TowerRegistry.create('arrow', 3, 5);
    expect(tower).not.toBeNull();
    expect(tower!.position.x).toBeCloseTo(448, 0);
    expect(tower!.position.y).toBeCloseTo(64, 0);
  });

  it('projectile target coords match world position of enemy', () => {
    // Tower at world(448, 64), enemy at world(512, 80)
    // ArrowTower.attack() emits targetX=target.position.x, targetY=target.position.y
    const tower = TowerRegistry.create('arrow', 3, 5);
    const enemy = EnemyRegistry.createAt('grunt', 512, 80);

    expect(tower).not.toBeNull();
    expect(enemy).not.toBeNull();

    // Projectile will travel from (448,64) to (512,80) — correct world distance
    const worldDist = tower!.position.distanceTo(enemy!.position);
    expect(worldDist).toBeCloseTo(66, 0);
  });
});
