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
  // Each entry: spawnAt = absolute game time (seconds) when this enemy should spawn
  private spawnQueue: { type: string; spawnAt: number }[] = [];
  private gameTime: number = 0;
  private autoWaveTimer: number = 0;
  private autoWaveInterval: number = 15;
  private enemySystem!: EnemySystem;
  private waveCount: number = 0;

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
    let waveTime = 0; // time offset from wave start
    for (const entry of wave.enemies) {
      for (let i = 0; i < entry.count; i++) {
        this.spawnQueue.push({ type: entry.type, spawnAt: this.gameTime + waveTime });
        waveTime += entry.interval;
      }
    }
  }

  update(deltaTime: number): void {
    this.gameTime += deltaTime;

    // Auto wave spawning
    this.autoWaveTimer += deltaTime;
    if (this.autoWaveTimer >= this.autoWaveInterval && this.currentWaveIndex < this.waves.length - 1) {
      this.autoWaveTimer = 0;
      this.startNextWave();
    }

    // Spawn enemies whose time has come
    const toSpawn = this.spawnQueue.filter(e => e.spawnAt <= this.gameTime);
    for (const entry of toSpawn) {
      const enemy = EnemyRegistry.create(entry.type);
      if (enemy) {
        this.enemySystem.getEnemies().push(enemy);
      }
    }
    // Remove spawned entries
    this.spawnQueue = this.spawnQueue.filter(e => e.spawnAt > this.gameTime);
  }

  getWaveCount(): number { return this.waveCount; }
  getCurrentWaveIndex(): number { return this.currentWaveIndex; }

  reset(): void {
    this.currentWaveIndex = -1;
    this.spawnQueue = [];
    this.gameTime = 0;
    this.autoWaveTimer = 0;
    this.waveCount = 0;
  }
}
