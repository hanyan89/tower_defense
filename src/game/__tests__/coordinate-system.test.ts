import { describe, it, expect, beforeEach } from 'vitest';
import { Vector } from '../core/Vector';
import { GameMap } from '../map/GameMap';
import { MapData } from '../map/MapConfig';

// Map data matching map-1.json
const map1Data: MapData = {
  id: 'map-1',
  name: '草原地图',
  gridWidth: 16,
  gridHeight: 12,
  tileWidth: 64,
  tileHeight: 32,
  tiles: [],
  path: [
    { x: 0, y: 5 },
    { x: 3, y: 5 },
    { x: 3, y: 2 },
    { x: 7, y: 2 },
    { x: 7, y: 8 },
    { x: 12, y: 8 },
    { x: 12, y: 5 },
    { x: 15, y: 5 },
  ],
};

describe('GameMap gridToWorld', () => {
  let map: GameMap;

  beforeEach(() => {
    map = new GameMap(map1Data);
  });

  it('converts grid (0,5) to world (352, 40)', () => {
    // centerX = gridWidth * tw/2 = 16 * 64 / 2 = 512
    // worldX = (gx - gy) * tw/2 + centerX = (0-5) * 32 + 512 = -160 + 512 = 352
    // worldY = (gx + gy) * th/4 = (0+5) * 8 = 40
    const w = map.gridToWorld(0, 5);
    expect(w.x).toBe(352);
    expect(w.y).toBe(40);
  });

  it('converts grid (3,5) to world (448, 64)', () => {
    const w = map.gridToWorld(3, 5);
    expect(w.x).toBe(448);
    expect(w.y).toBe(64);
  });

  it('converts grid (3,2) to world (544, 40)', () => {
    const w = map.gridToWorld(3, 2);
    expect(w.x).toBe(544);
    expect(w.y).toBe(40);
  });

  it('converts grid (7,5) to world (576, 96)', () => {
    const w = map.gridToWorld(7, 5);
    expect(w.x).toBe(576);
    expect(w.y).toBe(96);
  });

  it('path point (3,5) is ~99 world units from (3,2)', () => {
    const a = map.gridToWorld(3, 5);
    const b = map.gridToWorld(3, 2);
    // dx = 544-448 = 96, dy = 40-64 = -24
    // dist = sqrt(96² + 24²) = sqrt(9216+576) = sqrt(9792) ≈ 98.95
    const dist = a.distanceTo(b);
    expect(dist).toBeCloseTo(99, 0);
  });

  it('path point (3,5) is ~99 world units from (0,5)', () => {
    const a = map.gridToWorld(3, 5);
    const b = map.gridToWorld(0, 5);
    // dx = 352-448 = -96, dy = 40-64 = -24
    // dist = sqrt(96² + 24²) = ~99
    const dist = a.distanceTo(b);
    expect(dist).toBeCloseTo(99, 0);
  });

  it('path point (3,5) is ~132 world units from (7,5)', () => {
    const a = map.gridToWorld(3, 5);
    const b = map.gridToWorld(7, 5);
    // dx = 576-448 = 128, dy = 96-64 = 32
    // dist = sqrt(128² + 32²) = sqrt(16384+1024) = sqrt(17408) ≈ 132
    const dist = a.distanceTo(b);
    expect(dist).toBeCloseTo(132, 0);
  });
});

describe('BUG 1: Tower range detection', () => {
  let map: GameMap;

  beforeEach(() => {
    map = new GameMap(map1Data);
  });

  it('enemy 2 tiles away should be in range of arrow tower (range=120)', () => {
    // Tower at grid (3,5) = world (448, 64)
    // Enemy at grid (5,5) = world (512, 80)
    // World distance = sqrt(64² + 16²) = sqrt(4096+256) = sqrt(4352) ≈ 66
    // 66 < 120 → in range
    const towerWorld = map.gridToWorld(3, 5);
    const enemyWorld = map.gridToWorld(5, 5);
    const worldDist = towerWorld.distanceTo(enemyWorld);
    expect(worldDist).toBeLessThan(120);
  });

  it('enemy 4 tiles away should be OUT of range (world dist > 120)', () => {
    // Tower at grid (3,5) = world (448, 64)
    // Enemy at grid (7,5) = world (576, 96)
    // World distance ≈ 132 > 120 → out of range
    const towerWorld = map.gridToWorld(3, 5);
    const enemyWorld = map.gridToWorld(7, 5);
    const worldDist = towerWorld.distanceTo(enemyWorld);
    expect(worldDist).toBeGreaterThan(120);
  });

  it('current grid-distance check incorrectly marks distant enemies as in-range', () => {
    // Arrow tower range = 120
    // Tower at grid (3,5), enemy at grid (7,5)
    // Grid distance = 4 < 120 → passes (but wrong!)
    // World distance ≈ 132 > 120 → should fail
    const gridDist = new Vector(3, 5).distanceTo(new Vector(7, 5));
    expect(gridDist).toBe(4); // grid coords: distance = 4

    const worldTower = map.gridToWorld(3, 5);
    const worldEnemy = map.gridToWorld(7, 5);
    const worldDist = worldTower.distanceTo(worldEnemy);
    expect(worldDist).toBeGreaterThan(120); // BUG: grid dist check would pass

    // This is the bug: using grid distance (4) vs world distance (132)
    // Both towers and enemies currently store grid coords
    // range (120) is a world unit value
    // 4 < 120 → incorrectly says in range
    // 132 > 120 → correctly says out of range
  });
});

describe('BUG 2: Projectile coordinate space', () => {
  let map: GameMap;

  beforeEach(() => {
    map = new GameMap(map1Data);
  });

  it('projectile at grid(3,5) targeting grid(3,2) travels wrong distance', () => {
    // Bug: towers emit targetX=grid(3,2)=3, targetY=grid(3,2)=2
    // Projectile interprets as world coords (3,2)
    // Distance from (3,5) to (3,2) in world space = sqrt(0+9) ≈ 3
    // Projectile reaches (3,2) in 3/400 = 0.0075s
    // But enemy is actually at world(544,40) ≈ 98 world units away!
    // Enemy moves 98/400 = 0.245s away before projectile arrives

    const gridTower = new Vector(3, 5);
    const gridTarget = new Vector(3, 2);
    const worldTower = map.gridToWorld(3, 5);
    const worldEnemy = map.gridToWorld(3, 2);

    const bugDist = gridTower.distanceTo(gridTarget);
    expect(bugDist).toBe(3); // bug: projectile thinks distance is 3

    const correctDist = worldTower.distanceTo(worldEnemy);
    expect(correctDist).toBeCloseTo(99, 0); // correct: enemy is ~99 world units away

    // Projectile speed = 400 units/s
    // Bug: reaches in 3/400 = 0.0075s (enemy barely moved → hits)
    // But enemy is actually 99 units away, moves 99/400s before impact
    // Correct: reaches in 99/400 = 0.25s (enemy moved away significantly)
  });

  it('projectiles should spawn at world coords of tower and enemy', () => {
    // Correct behavior:
    // Tower at grid(3,5) = world(448, 64)
    // Enemy at grid(7,5) = world(576, 96)
    // Projectile spawns at world(448, 64) targeting world(576, 96)
    const worldTower = map.gridToWorld(3, 5);
    const worldEnemy = map.gridToWorld(7, 5);

    const spawnX = worldTower.x;
    const spawnY = worldTower.y;
    const targetX = worldEnemy.x;
    const targetY = worldEnemy.y;

    expect(spawnX).toBe(448);
    expect(spawnY).toBe(64);
    expect(targetX).toBe(576);
    expect(targetY).toBe(96);
  });
});
