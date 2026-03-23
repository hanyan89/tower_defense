# Tower Defense - Project Initialization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 初始化塔防游戏项目骨架，包含核心游戏引擎、等距渲染、React UI、状态管理，以及 3 种塔和 3 种敌人的完整实现。

**Architecture:** 游戏核心（game/）完全独立于渲染层，Entity 基类 + System 插拔架构，事件总线通信。渲染层将 Entity 映射到 Canvas 绘制，React 仅处理 DOM UI。

**Tech Stack:** Vite + React 18 + TypeScript + HTML5 Canvas + Zustand + CSS Modules

---

## Phase 1: 项目初始化 & 目录结构

### Task 1: 初始化 Vite 项目

**Files:**
- Create: `.gitignore`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`

**Step 1: 初始化 npm 项目**

```bash
cd /root/games/tower_defense
npm create vite@latest . -- --template react-ts --yes 2>/dev/null || true
```

**Step 2: 安装依赖**

```bash
npm install zustand
npm install -D @types/node
```

**Step 3: 验证项目启动**

```bash
npm run dev -- --port 5173 --host
```
Expected: Vite dev server starts without errors

---

### Task 2: 创建项目目录结构

**Files:**
- Create: `src/game/core/`
- Create: `src/game/entities/`
- Create: `src/game/systems/`
- Create: `src/game/config/towers/`
- Create: `src/game/config/enemies/`
- Create: `src/game/config/waves/`
- Create: `src/game/registry/`
- Create: `src/game/map/`
- Create: `src/renderer/`
- Create: `src/components/`
- Create: `src/store/`

**Step 1: 创建目录**

```bash
mkdir -p src/game/core src/game/entities src/game/systems src/game/config/towers src/game/config/enemies src/game/config/waves src/game/registry src/game/map src/renderer src/components src/store
```

---

## Phase 2: 游戏核心层 (framework-agnostic)

### Task 3: Vector & Math Utils

**Files:**
- Create: `src/game/core/Vector.ts`
- Create: `src/game/core/index.ts`

**Step 1: Write implementation**

```typescript
// src/game/core/Vector.ts
export class Vector {
  constructor(public x: number, public y: number) {}

  add(v: Vector): Vector {
    return new Vector(this.x + v.x, this.y + v.y);
  }

  subtract(v: Vector): Vector {
    return new Vector(this.x - v.x, this.y - v.y);
  }

  multiply(scalar: number): Vector {
    return new Vector(this.x * scalar, this.y * scalar);
  }

  distanceTo(v: Vector): number {
    const dx = this.x - v.x;
    const dy = this.y - v.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  magnitude(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vector {
    const mag = this.magnitude();
    if (mag === 0) return new Vector(0, 0);
    return new Vector(this.x / mag, this.y / mag);
  }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Vector math utility"
```

---

### Task 4: Entity Base Classes

**Files:**
- Create: `src/game/entities/Entity.ts`
- Create: `src/game/entities/Tower.ts`
- Create: `src/game/entities/Enemy.ts`
- Create: `src/game/entities/Projectile.ts`
- Create: `src/game/entities/index.ts`

**Step 1: Write Entity base**

```typescript
// src/game/entities/Entity.ts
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
  abstract render(ctx: CanvasRenderingContext2D): void;
}
```

**Step 2: Write Tower class**

```typescript
// src/game/entities/Tower.ts
import { Vector } from '../core/Vector';
import { Entity } from './Entity';

export interface TowerConfig {
  id: string;
  x: number;
  y: number;
  range: number;
  damage: number;
  attackSpeed: number; // attacks per second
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
  abstract getProjectile(): ProjectileConfig;

  canAttack(): boolean {
    return this.attackCooldown <= 0;
  }

  resetCooldown(): void {
    this.attackCooldown = 1 / this.attackSpeed;
  }
}
```

**Step 3: Write Enemy class**

```typescript
// src/game/entities/Enemy.ts
import { Vector } from '../core/Vector';
import { Entity } from './Entity';

export interface EnemyConfig {
  id: string;
  x: number;
  y: number;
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

  update(deltaTime: number): void {
    // Move along path - implemented per enemy type
  }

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
```

**Step 4: Write Projectile interface**

```typescript
// src/game/entities/Projectile.ts
import { Vector } from '../core/Vector';

export interface ProjectileConfig {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  type: string;
}
```

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Entity base classes (Entity, Tower, Enemy, Projectile)"
```

---

### Task 5: Event Bus

**Files:**
- Create: `src/game/core/EventBus.ts`

**Step 1: Write implementation**

```typescript
// src/game/core/EventBus.ts
export type EventCallback = (data: unknown) => void;

export class EventBus {
  private listeners: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) callbacks.splice(index, 1);
    }
  }

  emit(event: string, data?: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add EventBus for system communication"
```

---

### Task 6: Game Loop

**Files:**
- Create: `src/game/core/GameLoop.ts`

**Step 1: Write implementation**

```typescript
// src/game/core/GameLoop.ts
export interface GameLoopCallbacks {
  update: (deltaTime: number) => void;
  render: () => void;
}

export class GameLoop {
  private lastTime: number = 0;
  private running: boolean = false;
  private callbacks: GameLoopCallbacks;

  constructor(callbacks: GameLoopCallbacks) {
    this.callbacks = callbacks;
  }

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    this.running = false;
  }

  private loop = (): void => {
    if (!this.running) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000; // in seconds
    this.lastTime = currentTime;

    this.callbacks.update(deltaTime);
    this.callbacks.render();

    requestAnimationFrame(this.loop);
  };
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add GameLoop with deltaTime"
```

---

### Task 7: 配置文件 (Data-Driven Content)

**Files:**
- Create: `src/game/config/towers/tower-arrow.json`
- Create: `src/game/config/towers/tower-cannon.json`
- Create: `src/game/config/towers/tower-ice.json`
- Create: `src/game/config/enemies/enemy-grunt.json`
- Create: `src/game/config/enemies/enemy-speeder.json`
- Create: `src/game/config/enemies/enemy-tank.json`
- Create: `src/game/config/waves/wave-1.json`
- Create: `src/game/config/waves/wave-2.json`
- Create: `src/game/config/waves/wave-3.json`

**Step 1: Write tower configs**

```json
// src/game/config/towers/tower-arrow.json
{
  "id": "arrow",
  "name": "弓箭塔",
  "description": "平衡型防御塔，攻速快，伤害中等",
  "cost": 50,
  "range": 120,
  "damage": 15,
  "attackSpeed": 1.2,
  "projectileType": "arrow",
  "icon": "🏹"
}
```

```json
// src/game/config/towers/tower-cannon.json
{
  "id": "cannon",
  "name": "火炮塔",
  "description": "高伤害，范围攻击，攻速慢",
  "cost": 80,
  "range": 100,
  "damage": 40,
  "attackSpeed": 0.5,
  "projectileType": "cannonball",
  "splashRadius": 30,
  "icon": "💣"
}
```

```json
// src/game/config/towers/tower-ice.json
{
  "id": "ice",
  "name": "冰霜塔",
  "description": "减速敌人，伤害较低",
  "cost": 60,
  "range": 110,
  "damage": 8,
  "attackSpeed": 0.8,
  "projectileType": "ice",
  "slowDuration": 2.0,
  "slowFactor": 0.5,
  "icon": "❄️"
}
```

**Step 2: Write enemy configs**

```json
// src/game/config/enemies/enemy-grunt.json
{
  "id": "grunt",
  "name": "步兵",
  "hp": 100,
  "speed": 1.5,
  "reward": 10,
  "armor": 0,
  "color": "#4CAF50"
}
```

```json
// src/game/config/enemies/enemy-speeder.json
{
  "id": "speeder",
  "name": "速攻者",
  "hp": 40,
  "speed": 3.5,
  "reward": 15,
  "armor": 0,
  "color": "#FF9800"
}
```

```json
// src/game/config/enemies/enemy-tank.json
{
  "id": "tank",
  "name": "重装兵",
  "hp": 300,
  "speed": 0.8,
  "reward": 25,
  "armor": 5,
  "color": "#9E9E9E"
}
```

**Step 3: Write wave configs**

```json
// src/game/config/waves/wave-1.json
{
  "id": "wave-1",
  "name": "第一波",
  "enemies": [
    { "type": "grunt", "count": 5, "interval": 1.0 }
  ],
  "isElite": false
}
```

```json
// src/game/config/waves/wave-2.json
{
  "id": "wave-2",
  "name": "第二波",
  "enemies": [
    { "type": "grunt", "count": 8, "interval": 0.8 },
    { "type": "speeder", "count": 3, "interval": 1.5 }
  ],
  "isElite": false
}
```

```json
// src/game/config/waves/wave-3.json
{
  "id": "wave-3",
  "name": "精英波",
  "enemies": [
    { "type": "tank", "count": 2, "interval": 2.0 },
    { "type": "grunt", "count": 10, "interval": 0.5 },
    { "type": "speeder", "count": 5, "interval": 1.0 }
  ],
  "isElite": true,
  "reward": 50
}
```

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add initial tower, enemy, and wave configs"
```

---

### Task 8: Registry System

**Files:**
- Create: `src/game/registry/TowerRegistry.ts`
- Create: `src/game/registry/EnemyRegistry.ts`
- Create: `src/game/registry/index.ts`

**Step 1: Write Registry implementations**

```typescript
// src/game/registry/TowerRegistry.ts
import { Tower, TowerConfig } from '../entities/Tower';
import * as arrowConfig from '../config/towers/tower-arrow.json';
import * as cannonConfig from '../config/towers/tower-cannon.json';
import * as iceConfig from '../config/towers/tower-ice.json';

export class TowerRegistry {
  private static towers: Map<string, typeof Tower> = new Map();
  private static configs: Map<string, unknown> = new Map();

  static register(typeId: string, towerClass: typeof Tower, config: unknown): void {
    this.towers.set(typeId, towerClass);
    this.configs.set(typeId, config);
  }

  static create(typeId: string, x: number, y: number): Tower | null {
    const TowerClass = this.towers.get(typeId);
    if (!TowerClass) return null;
    const config = this.configs.get(typeId) as TowerConfig;
    return new TowerClass({ ...config, x, y });
  }

  static getConfig(typeId: string): unknown {
    return this.configs.get(typeId);
  }

  static getAllConfigs(): unknown[] {
    return Array.from(this.configs.values());
  }

  static getAllTowerIds(): string[] {
    return Array.from(this.towers.keys());
  }

  // Initialize with built-in towers
  static init(): void {
    // Arrow tower - basic implementation
    class ArrowTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: this.getProjectileSpeed(),
          damage: this.damage,
          type: 'arrow',
        });
      }
      getProjectileSpeed(): number { return 400; }
      getProjectile() { return { speed: 400, damage: this.damage, type: 'arrow' }; }
    }

    // Cannon tower - splash damage
    class CannonTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        const splashConfig = this.configs.get('cannon') as { splashRadius: number };
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: 250,
          damage: this.damage,
          type: 'cannonball',
          splashRadius: splashConfig.splashRadius || 30,
        });
      }
      getProjectileSpeed(): number { return 250; }
      getProjectile() { return { speed: 250, damage: this.damage, type: 'cannonball' }; }
    }

    // Ice tower - slow effect
    class IceTower extends Tower {
      attack(target: Entity): void {
        this.resetCooldown();
        const iceConfig = this.configs.get('ice') as { slowDuration: number; slowFactor: number };
        eventBus.emit('projectile:spawn', {
          x: this.position.x,
          y: this.position.y,
          targetX: target.position.x,
          targetY: target.position.y,
          speed: 300,
          damage: this.damage,
          type: 'ice',
          slowDuration: iceConfig.slowDuration || 2.0,
          slowFactor: iceConfig.slowFactor || 0.5,
        });
      }
      getProjectileSpeed(): number { return 300; }
      getProjectile() { return { speed: 300, damage: this.damage, type: 'ice' }; }
    }

    this.register('arrow', ArrowTower as unknown as typeof Tower, arrowConfig);
    this.register('cannon', CannonTower as unknown as typeof Tower, cannonConfig);
    this.register('ice', IceTower as unknown as typeof Tower, iceConfig);
  }
}

// Shared eventBus reference
import { EventBus } from '../core/EventBus';
export const eventBus = new EventBus();
```

**Step 2: Write EnemyRegistry**

```typescript
// src/game/registry/EnemyRegistry.ts
import { Enemy, EnemyConfig } from '../entities/Enemy';
import { Vector } from '../core/Vector';
import * as gruntConfig from '../config/enemies/enemy-grunt.json';
import * as speederConfig from '../config/enemies/enemy-speeder.json';
import * as tankConfig from '../config/enemies/enemy-tank.json';
import { eventBus } from './TowerRegistry';

export class EnemyRegistry {
  private static enemies: Map<string, typeof Enemy> = new Map();
  private static configs: Map<string, unknown> = new Map();
  private static pathPoints: Vector[] = [];

  static setPath(path: Vector[]): void {
    this.pathPoints = path;
  }

  static register(typeId: string, enemyClass: typeof Enemy, config: unknown): void {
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

    this.register('grunt', GruntEnemy as unknown as typeof Enemy, gruntConfig);
    this.register('speeder', SpeederEnemy as unknown as typeof Enemy, speederConfig);
    this.register('tank', TankEnemy as unknown as typeof Enemy, tankConfig);
  }

  static getPathPoint(index: number): Vector {
    return this.pathPoints[index] || this.pathPoints[this.pathPoints.length - 1];
  }

  static getPathLength(): number {
    return this.pathPoints.length;
  }
}
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add TowerRegistry and EnemyRegistry"
```

---

### Task 9: Game Systems

**Files:**
- Create: `src/game/systems/System.ts`
- Create: `src/game/systems/TowerSystem.ts`
- Create: `src/game/systems/EnemySystem.ts`
- Create: `src/game/systems/WaveSystem.ts`
- Create: `src/game/systems/ProjectileSystem.ts`
- Create: `src/game/systems/index.ts`

**Step 1: Write System interface and implementations**

```typescript
// src/game/systems/System.ts
export interface System {
  update(deltaTime: number): void;
}
```

```typescript
// src/game/systems/TowerSystem.ts
import { System } from './System';
import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';
import { eventBus } from '../registry/TowerRegistry';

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
```

```typescript
// src/game/systems/EnemySystem.ts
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
    // Remove dead enemies
    const dead = this.enemies.filter(e => !e.active);
    for (const d of dead) {
      if (d.hp <= 0) {
        eventBus.emit('enemy:killed', { id: d.id, reward: d.reward });
      }
    }
    this.enemies = this.enemies.filter(e => e.active);
  }

  getEnemies(): Enemy[] { return this.enemies; }
}
```

```typescript
// src/game/systems/WaveSystem.ts
import { System } from './System';
import { EnemyRegistry } from '../registry/EnemyRegistry';
import { EnemySystem } from './EnemySystem';
import * as wave1 from '../config/waves/wave-1.json';
import * as wave2 from '../config/waves/wave-2.json';
import * as wave3 from '../config/waves/wave-3.json';

interface SpawnEntry { type: string; count: number; interval: number; }
interface WaveConfig { id: string; name: string; enemies: SpawnEntry[]; isElite: boolean; reward?: number; }

export class WaveSystem implements System {
  private waves: WaveConfig[] = [wave1 as WaveConfig, wave2 as WaveConfig, wave3 as WaveConfig];
  private currentWaveIndex: number = -1;
  private spawnQueue: { type: string; timer: number }[] = [];
  private autoWaveTimer: number = 0;
  private autoWaveInterval: number = 15; // seconds
  private enemySystem!: EnemySystem;
  private waveCount: number = 0;
  private gameOver: boolean = false;

  setEnemySystem(es: EnemySystem): void { this.enemySystem = es; }

  startNextWave(): void {
    if (this.currentWaveIndex >= this.waves.length - 1) return;
    this.currentWaveIndex++;
    this.spawnWave(this.waves[this.currentWaveIndex]);
    this.waveCount++;
  }

  triggerEliteWave(): void {
    const elite = this.waves.find(w => w.isElite);
    if (!elite) return;
    this.spawnWave(elite);
    this.waveCount++;
  }

  private spawnWave(wave: WaveConfig): void {
    for (const entry of wave.enemies) {
      for (let i = 0; i < entry.count; i++) {
        this.spawnQueue.push({ type: entry.type, timer: i * entry.interval });
      }
    }
  }

  update(deltaTime: number): void {
    if (this.gameOver) return;

    // Auto wave spawning
    this.autoWaveTimer += deltaTime;
    if (this.autoWaveTimer >= this.autoWaveInterval && this.currentWaveIndex < this.waves.length - 1) {
      this.autoWaveTimer = 0;
      this.startNextWave();
    }

    // Process spawn queue
    for (const entry of this.spawnQueue) {
      entry.timer -= deltaTime;
      if (entry.timer <= 0 && !entry['spawned']) {
        const enemy = EnemyRegistry.create(entry.type);
        if (enemy) {
          this.enemySystem.getEnemies().push(enemy);
        }
        (entry as { spawned: boolean }).spawned = true;
      }
    }
    this.spawnQueue = this.spawnQueue.filter(e => !e['spawned']);

    // Check game over
    if (this.currentWaveIndex >= this.waves.length - 1 && this.spawnQueue.length === 0 && this.enemySystem.getEnemies().length === 0) {
      this.gameOver = true;
      // Notify via event
    }
  }

  getWaveCount(): number { return this.waveCount; }
  getCurrentWaveIndex(): number { return this.currentWaveIndex; }
}
```

```typescript
// src/game/systems/ProjectileSystem.ts
import { System } from './System';
import { Vector } from '../core/Vector';
import { Enemy } from '../entities/Enemy';
import { eventBus } from '../registry/TowerRegistry';

interface ActiveProjectile {
  x: number; y: number;
  targetX: number; targetY: number;
  speed: number; damage: number; type: string;
  splashRadius?: number; slowDuration?: number; slowFactor?: number;
}

export class ProjectileSystem implements System {
  private projectiles: ActiveProjectile[] = [];
  private enemies: Enemy[] = [];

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
        p['hit'] = true;
      }
    }
    this.projectiles = this.projectiles.filter(p => !p['hit']);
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
            setTimeout(() => { enemy.applySlow(1.0); }, p.slowDuration * 1000);
          }
          break;
        }
      }
    }
  }

  getProjectiles(): ActiveProjectile[] { return this.projectiles; }

  addProjectile(data: ActiveProjectile): void {
    this.projectiles.push(data as ActiveProjectile & { hit: boolean });
  }
}
```

**Step 2: Wire event listeners**

在 ProjectileSystem 构造或 init 中添加:
```typescript
eventBus.on('projectile:spawn', (data: unknown) => {
  this.addProjectile(data as ActiveProjectile);
});
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add game systems (Tower, Enemy, Wave, Projectile)"
```

---

### Task 10: GameMap & Path

**Files:**
- Create: `src/game/map/MapConfig.ts`
- Create: `src/game/map/map-1.json`
- Create: `src/game/map/GameMap.ts`

**Step 1: Write map config and GameMap**

```typescript
// src/game/map/MapConfig.ts
export interface TileConfig {
  type: 'ground' | 'path' | 'buildable';
  x: number; // world grid coord
  y: number;
}

export interface MapData {
  id: string;
  name: string;
  gridWidth: number;
  gridHeight: number;
  tileWidth: number;
  tileHeight: number;
  tiles: TileConfig[];
  path: { x: number; y: number }[];
}
```

```json
// src/game/map/map-1.json
{
  "id": "map-1",
  "name": "草原地图",
  "gridWidth": 16,
  "gridHeight": 12,
  "tileWidth": 64,
  "tileHeight": 32,
  "tiles": [],
  "path": [
    { "x": 0, "y": 5 },
    { "x": 3, "y": 5 },
    { "x": 3, "y": 2 },
    { "x": 7, "y": 2 },
    { "x": 7, "y": 8 },
    { "x": 12, "y": 8 },
    { "x": 12, "y": 5 },
    { "x": 15, "y": 5 }
  ]
}
```

```typescript
// src/game/map/GameMap.ts
import { MapData, TileConfig } from './MapConfig';
import mapData from './map-1.json';
import { Vector } from '../core/Vector';

export class GameMap {
  public readonly data: MapData;
  private buildableTiles: Set<string> = new Set();
  private pathTiles: Set<string> = new Set();

  constructor(data: MapData) {
    this.data = data;
    this.processTiles();
  }

  private processTiles(): void {
    // Mark path tiles
    for (const p of this.data.path) {
      const key = `${p.x},${p.y}`;
      this.pathTiles.add(key);
      this.buildableTiles.add(key); // Can build on path? No - exclude path
    }
    this.buildableTiles.delete(key => this.pathTiles.has(key));

    // Generate surrounding buildable tiles
    for (const p of this.data.path) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = p.x + dx;
          const ny = p.y + dy;
          const key = `${nx},${ny}`;
          if (!this.pathTiles.has(key) && nx >= 0 && nx < this.data.gridWidth && ny >= 0 && ny < this.data.gridHeight) {
            this.buildableTiles.add(key);
          }
        }
      }
    }
  }

  isBuildable(gridX: number, gridY: number): boolean {
    return this.buildableTiles.has(`${gridX},${gridY}`);
  }

  isPath(gridX: number, gridY: number): boolean {
    return this.pathTiles.has(`${gridX},${gridY}`);
  }

  getPathPoints(): Vector[] {
    return this.data.path.map(p => new Vector(p.x, p.y));
  }

  gridToWorld(gridX: number, gridY: number): Vector {
    const tw = this.data.tileWidth;
    const th = this.data.tileHeight;
    return new Vector(
      (gridX - gridY) * (tw / 2) + (this.data.gridWidth * tw / 2),
      (gridX + gridY) * (th / 2)
    );
  }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add GameMap with path and buildable tiles"
```

---

## Phase 3: 渲染层

### Task 11: Isometric Renderer

**Files:**
- Create: `src/renderer/IsometricRenderer.ts`

**Step 1: Write isometric conversion and tile rendering**

```typescript
// src/renderer/IsometricRenderer.ts
import { Vector } from '../game/core/Vector';
import { GameMap } from '../game/map/GameMap';

export class IsometricRenderer {
  private ctx: CanvasRenderingContext2D;
  private map: GameMap;
  private offsetX: number;
  private offsetY: number;

  constructor(ctx: CanvasRenderingContext2D, map: GameMap) {
    this.ctx = ctx;
    this.map = map;
    this.offsetX = ctx.canvas.width / 2;
    this.offsetY = 80;
  }

  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    const tw = this.map.data.tileWidth;
    const th = this.map.data.tileHeight;
    return {
      x: (worldX - worldY) * (tw / 2) + this.offsetX,
      y: (worldX + worldY) * (th / 2) + this.offsetY,
    };
  }

  drawTile(gridX: number, gridY: number, fillColor: string, strokeColor?: string): void {
    const tw = this.map.data.tileWidth;
    const th = this.map.data.tileHeight;
    const pos = this.worldToScreen(gridX, gridY);

    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y - th / 2);
    this.ctx.lineTo(pos.x + tw / 2, pos.y);
    this.ctx.lineTo(pos.x, pos.y + th / 2);
    this.ctx.lineTo(pos.x - tw / 2, pos.y);
    this.ctx.closePath();

    this.ctx.fillStyle = fillColor;
    this.ctx.fill();
    if (strokeColor) {
      this.ctx.strokeStyle = strokeColor;
      this.ctx.stroke();
    }
  }

  drawMap(): void {
    const { gridWidth, gridHeight, path } = this.map.data;

    // Draw ground tiles
    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        const isPath = this.map.isPath(x, y);
        const isBuildable = this.map.isBuildable(x, y);

        if (isPath) {
          this.drawTile(x, y, '#8B7355', '#6B5344');
        } else if (isBuildable) {
          this.drawTile(x, y, '#4A7C59', '#3A6249');
        } else {
          this.drawTile(x, y, '#3D5C3D', '#2D4C2D');
        }
      }
    }
  }

  getDepthSortKey(gridX: number, gridY: number): number {
    return gridX + gridY;
  }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add IsometricRenderer with tile drawing"
```

---

### Task 12: Entity Renderer

**Files:**
- Create: `src/renderer/EntityRenderer.ts`

**Step 1: Write entity rendering**

```typescript
// src/renderer/EntityRenderer.ts
import { Tower } from '../game/entities/Tower';
import { Enemy } from '../game/entities/Enemy';
import { IsometricRenderer } from './IsometricRenderer';
import { eventBus } from '../game/registry/TowerRegistry';
import * as arrowConfig from '../game/config/towers/tower-arrow.json';
import * as cannonConfig from '../game/config/towers/tower-cannon.json';
import * as iceConfig from '../game/config/towers/tower-ice.json';
import * as gruntConfig from '../game/config/enemies/enemy-grunt.json';
import * as speederConfig from '../game/config/enemies/enemy-speeder.json';
import * as tankConfig from '../game/config/enemies/enemy-tank.json';

const TOWER_COLORS: Record<string, string> = {
  arrow: '#8B4513',
  cannon: '#555555',
  ice: '#87CEEB',
};

const ENEMY_COLORS: Record<string, string> = {
  grunt: gruntConfig.color as string,
  speeder: speederConfig.color as string,
  tank: tankConfig.color as string,
};

export class EntityRenderer {
  private ctx: CanvasRenderingContext2D;
  private iso: IsometricRenderer;
  private selectedTower: string | null = null;
  private hoverTile: { gx: number; gy: number } | null = null;

  constructor(ctx: CanvasRenderingContext2D, iso: IsometricRenderer) {
    this.ctx = ctx;
    this.iso = iso;
  }

  renderTowers(towers: Tower[]): void {
    for (const tower of towers) {
      if (!tower.active) continue;
      const pos = this.iso.worldToScreen(tower.position.x * 50, tower.position.y * 50);
      const color = TOWER_COLORS[tower.id.split('-')[0]] || '#888';

      // Draw base
      this.ctx.fillStyle = color;
      this.ctx.fillRect(pos.x - 12, pos.y - 12, 24, 24);

      // Draw tower top (3D effect)
      this.ctx.fillStyle = '#FFF';
      this.ctx.globalAlpha = 0.3;
      this.ctx.fillRect(pos.x - 12, pos.y - 12, 24, 8);
      this.ctx.globalAlpha = 1.0;

      // Draw range indicator if selected
      if (this.selectedTower === tower.id) {
        const range = tower.range;
        this.ctx.strokeStyle = 'rgba(255,255,0,0.3)';
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, range, 0, Math.PI * 2);
        this.ctx.stroke();
      }
    }
  }

  renderEnemies(enemies: Enemy[]): void {
    // Sort by depth
    const sorted = [...enemies].sort((a, b) =>
      this.iso.getDepthSortKey(a.position.x, a.position.y) -
      this.iso.getDepthSortKey(b.position.x, b.position.y)
    );

    for (const enemy of sorted) {
      if (!enemy.active) continue;
      const pos = this.iso.worldToScreen(enemy.position.x * 50, enemy.position.y * 50);
      const color = ENEMY_COLORS[enemy.id.split('-')[0]] || '#888';
      const size = enemy.id.startsWith('tank') ? 14 : enemy.id.startsWith('speeder') ? 8 : 10;

      // Enemy body
      this.ctx.fillStyle = color;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
      this.ctx.fill();

      // HP bar
      const hpRatio = enemy.hp / enemy.maxHp;
      const barWidth = size * 2;
      this.ctx.fillStyle = '#333';
      this.ctx.fillRect(pos.x - barWidth / 2, pos.y - size - 6, barWidth, 4);
      this.ctx.fillStyle = hpRatio > 0.5 ? '#4CAF50' : hpRatio > 0.25 ? '#FF9800' : '#F44336';
      this.ctx.fillRect(pos.x - barWidth / 2, pos.y - size - 6, barWidth * hpRatio, 4);
    }
  }

  renderProjectiles(projectiles: { x: number; y: number; type: string }[]): void {
    for (const p of projectiles) {
      const pos = this.iso.worldToScreen(p.x, p.y);
      const color = p.type === 'arrow' ? '#8B4513' : p.type === 'cannonball' ? '#333' : '#87CEEB';
      const size = p.type === 'cannonball' ? 5 : 3;

      this.ctx.fillStyle = color;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  renderHoverTile(gx: number, gy: number, canBuild: boolean): void {
    const pos = this.iso.worldToScreen(gx * 50, gy * 50);
    this.ctx.strokeStyle = canBuild ? 'rgba(0,255,0,0.5)' : 'rgba(255,0,0,0.5)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y - 16);
    this.ctx.lineTo(pos.x + 24, pos.y);
    this.ctx.lineTo(pos.x, pos.y + 16);
    this.ctx.lineTo(pos.x - 24, pos.y);
    this.ctx.closePath();
    this.ctx.stroke();
    this.ctx.lineWidth = 1;
  }

  setSelectedTower(id: string | null): void { this.selectedTower = id; }
  setHoverTile(tile: { gx: number; gy: number } | null): void { this.hoverTile = tile; }
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add EntityRenderer for towers, enemies, projectiles"
```

---

## Phase 4: React UI 层

### Task 13: Zustand Store

**Files:**
- Create: `src/store/gameStore.ts`

**Step 1: Write game store**

```typescript
// src/store/gameStore.ts
import { create } from 'zustand';

export type GamePhase = 'idle' | 'playing' | 'paused' | 'gameover';

interface GameState {
  phase: GamePhase;
  gold: number;
  lives: number;
  wave: number;
  selectedTower: string | null;

  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  gameOver: () => void;
  setGold: (gold: number) => void;
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  setLives: (lives: number) => void;
  loseLife: () => void;
  setWave: (wave: number) => void;
  selectTower: (towerId: string | null) => void;
}
```

```typescript
// Full store implementation
export const useGameStore = create<GameState>((set, get) => ({
  phase: 'idle',
  gold: 200,
  lives: 20,
  wave: 0,
  selectedTower: null,

  startGame: () => set({ phase: 'playing', gold: 200, lives: 20, wave: 0 }),
  pauseGame: () => set(s => ({ phase: s.phase === 'playing' ? 'paused' : 'playing' })),
  resumeGame: () => set({ phase: 'playing' }),
  gameOver: () => set({ phase: 'gameover' }),

  setGold: (gold) => set({ gold }),
  addGold: (amount) => set(s => ({ gold: s.gold + amount })),
  spendGold: (amount) => {
    if (get().gold >= amount) {
      set(s => ({ gold: s.gold - amount }));
      return true;
    }
    return false;
  },

  setLives: (lives) => set({ lives }),
  loseLife: () => set(s => {
    const newLives = s.lives - 1;
    return { lives: newLives, phase: newLives <= 0 ? 'gameover' : s.phase };
  }),

  setWave: (wave) => set({ wave }),
  selectTower: (towerId) => set({ selectedTower: towerId }),
}));
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Zustand game store"
```

---

### Task 14: React Components

**Files:**
- Create: `src/components/GameCanvas.tsx`
- Create: `src/components/HUD.tsx`
- Create: `src/components/TowerPanel.tsx`
- Create: `src/components/GameOverlay.tsx`
- Create: `src/App.tsx`

**Step 1: Write GameCanvas.tsx**

```typescript
// src/components/GameCanvas.tsx
import { useRef, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { GameMap } from '../game/map/GameMap';
import mapData from '../game/map/map-1.json';
import { IsometricRenderer } from '../renderer/IsometricRenderer';
import { EntityRenderer } from '../renderer/EntityRenderer';
import { GameLoop } from '../game/core/GameLoop';
import { TowerSystem } from '../game/systems/TowerSystem';
import { EnemySystem } from '../game/systems/EnemySystem';
import { WaveSystem } from '../game/systems/WaveSystem';
import { ProjectileSystem } from '../game/systems/ProjectileSystem';
import { TowerRegistry, eventBus } from '../game/registry/TowerRegistry';
import { EnemyRegistry } from '../game/registry/EnemyRegistry';
import { Tower } from '../game/entities/Tower';
import { Enemy } from '../game/entities/Enemy';

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useGameStore(s => s.phase);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    // Init
    const map = new GameMap(mapData as any);
    EnemyRegistry.setPath(map.getPathPoints());
    TowerRegistry.init();
    EnemyRegistry.init();

    const iso = new IsometricRenderer(ctx, map);
    const entityRenderer = new EntityRenderer(ctx, iso);

    const towerSystem = new TowerSystem();
    const enemySystem = new EnemySystem();
    const waveSystem = new WaveSystem();
    const projectileSystem = new ProjectileSystem();

    waveSystem.setEnemySystem(enemySystem);

    // Event listeners
    eventBus.on('enemy:killed', (data: any) => {
      useGameStore.getState().addGold(data.reward);
    });

    eventBus.on('enemy:reached_end', () => {
      useGameStore.getState().loseLife();
    });

    // Game loop
    let towers: Tower[] = [];
    let hoverTile: { gx: number; gy: number } | null = null;

    const loop = new GameLoop({
      update: (dt) => {
        if (phase !== 'playing') return;
        towerSystem.setTowers(towers);
        towerSystem.setEnemies(enemySystem.getEnemies());
        towerSystem.update(dt);

        projectileSystem.setEnemies(enemySystem.getEnemies());
        projectileSystem.update(dt);

        enemySystem.update(dt);
        waveSystem.update(dt);
      },
      render: () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        iso.drawMap();
        entityRenderer.renderEnemies(enemySystem.getEnemies());
        entityRenderer.renderTowers(towers);
        entityRenderer.renderProjectiles(projectileSystem.getProjectiles());
        if (hoverTile) {
          // check buildable
        }
      }
    });

    loop.start();

    // Mouse interaction
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      // Convert screen to grid (simplified)
      const gx = Math.floor((sx / 32) + (sy / 16));
      const gy = Math.floor((sy / 16) - (sx / 32));
      hoverTile = { gx, gy };
    });

    canvas.addEventListener('click', (e) => {
      const selected = useGameStore.getState().selectedTower;
      if (!selected) return;
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const gx = Math.floor((sx / 32) + (sy / 16));
      const gy = Math.floor((sy / 16) - (sx / 32));

      if (map.isBuildable(gx, gy)) {
        const tower = TowerRegistry.create(selected, gx, gy);
        if (tower) {
          const cost = (TowerRegistry.getConfig(selected) as any)?.cost || 50;
          if (useGameStore.getState().spendGold(cost)) {
            towers.push(tower);
          }
        }
      }
    });

    return () => loop.stop();
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{ display: 'block', margin: '0 auto', background: '#1a1a2e' }}
    />
  );
}
```

**Step 2: Write HUD.tsx, TowerPanel.tsx, GameOverlay.tsx**

简化为基础版本，先让游戏跑起来。

**HUD.tsx**: 显示金币、波次、生命值

**TowerPanel.tsx**: 三个塔的按钮卡片（箭头、火炮、冰霜），点击选中

**GameOverlay.tsx**: idle 状态显示开始按钮，gameover 显示结束

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add React UI components (Canvas, HUD, TowerPanel, Overlay)"
```

---

### Task 15: App Entry

**Files:**
- Create: `src/App.tsx`

**Step 1: Compose layout**

```tsx
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { TowerPanel } from './components/TowerPanel';
import { GameOverlay } from './components/GameOverlay';
import { useGameStore } from './store/gameStore';

export default function App() {
  const phase = useGameStore(s => s.phase);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100vh', background: '#1a1a2e', color: '#fff', fontFamily: 'sans-serif' }}>
      <HUD />
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <TowerPanel />
        <GameCanvas />
      </div>
      {phase === 'idle' && <GameOverlay />}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: compose App layout"
```

---

## Phase 5: 收尾

### Task 16: 安装依赖 & 验证构建

**Step 1: 安装 npm 依赖**

```bash
cd /root/games/tower_defense
npm install
```

**Step 2: 验证构建**

```bash
npm run build
```
Expected: BUILD SUCCESS (no errors)

**Step 3: Commit**

```bash
git add -A && git commit -m "chore: project initialization complete"
```

---

## 任务依赖关系

```
Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7 → Task 8 → Task 9 → Task 10 → Task 11 → Task 12 → Task 13 → Task 14 → Task 15 → Task 16
```

Phase 2 内的任务尽量并行（配置、Registry、System 可同时进行，但 System 依赖 Registry）。
