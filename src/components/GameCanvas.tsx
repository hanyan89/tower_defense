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

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize game ONCE on mount, not on phase changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    // Initialize game systems
    const map = new GameMap(mapData as any);
    EnemyRegistry.setPath(map.getPathPoints());
    EnemyRegistry.setMapConfig({ gridWidth: map.data.gridWidth, tileWidth: map.data.tileWidth, tileHeight: map.data.tileHeight });
    TowerRegistry.setMapConfig({ gridWidth: map.data.gridWidth, tileWidth: map.data.tileWidth, tileHeight: map.data.tileHeight });
    TowerRegistry.init();
    EnemyRegistry.init();

    const iso = new IsometricRenderer(ctx, map);
    const entityRenderer = new EntityRenderer(ctx, iso);

    const towerSystem = new TowerSystem();
    const enemySystem = new EnemySystem();
    const waveSystem = new WaveSystem();
    const projectileSystem = new ProjectileSystem();

    waveSystem.setEnemySystem(enemySystem);

    // Game state refs
    let towers: Tower[] = [];
    let hoverTile: { gx: number; gy: number } | null = null;
    let isPaused = true; // Start paused until game begins

    // Event listeners — store refs so we can clean up
    const onEnemyKilled = (data: any) => {
      useGameStore.getState().addGold(data.reward);
    };
    const onEnemyReachedEnd = () => {
      useGameStore.getState().loseLife();
    };
    const onGameStart = () => {
      waveSystem.startNextWave();
      useGameStore.getState().setWave(1);
    };

    eventBus.on('enemy:killed', onEnemyKilled);
    eventBus.on('enemy:reached_end', onEnemyReachedEnd);
    eventBus.on('game:start', onGameStart);

    // Game loop
    const loop = new GameLoop({
      update: (dt) => {
        if (isPaused) return;

        towerSystem.setTowers(towers);
        towerSystem.setEnemies(enemySystem.getEnemies());
        towerSystem.update(dt);

        projectileSystem.setEnemies(enemySystem.getEnemies());
        projectileSystem.update(dt);

        enemySystem.update(dt);
        waveSystem.update(dt);

        // Sync wave count to store
        const waveCount = waveSystem.getWaveCount();
        if (waveCount > 0) {
          useGameStore.getState().setWave(waveCount);
        }
      },
      render: () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        iso.drawMap();
        entityRenderer.renderEnemies(enemySystem.getEnemies());
        entityRenderer.renderTowers(towers);
        entityRenderer.renderProjectiles(projectileSystem.getProjectiles() as { x: number; y: number; type: string }[]);
        if (hoverTile) {
          const store = useGameStore.getState();
          const canBuild = store.selectedTower !== null && map.isBuildable(hoverTile.gx, hoverTile.gy);
          entityRenderer.renderHoverTile(hoverTile.gx, hoverTile.gy, canBuild);
        }
      }
    });

    // Start loop
    loop.start();

    // Handle phase changes — runs whenever phase in store changes
    const unsubPhase = useGameStore.subscribe((state, prev) => {
      // Start new game from idle or gameover
      if (state.phase === 'playing' && (prev.phase === 'idle' || prev.phase === 'gameover')) {
        eventBus.emit('game:start');
        isPaused = false;
        towers = [];
        enemySystem.setEnemies([]);
        enemySystem.reset();
        waveSystem.reset();
        projectileSystem.reset();
      }
      if (state.phase === 'paused') {
        isPaused = true;
      }
      if (state.phase === 'playing' && prev.phase === 'paused') {
        isPaused = false;
      }
      if (state.phase === 'idle' || state.phase === 'gameover') {
        isPaused = true;
      }
      // Sync selected tower for range indicator
      entityRenderer.setSelectedTower(state.selectedTower);
    });

    // Mouse interaction
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const tw = map.data.tileWidth;
      const th = map.data.tileHeight;
      const offsetX = (map.data.gridWidth * tw) / 2;
      const diamondHeight = (map.data.gridWidth + map.data.gridHeight) * (th / 2);
      const offsetY = (canvas.height - diamondHeight) / 2;
      const gx = Math.round(2 * (sx - offsetX) / tw + (sy - offsetY) / th);
      const gy = Math.round((sy - offsetY) / th - 2 * (sx - offsetX) / tw);
      hoverTile = { gx, gy };
    };

    const handleClick = () => {
      const store = useGameStore.getState();
      const selected = store.selectedTower;
      if (!selected || !hoverTile) return;

      const gx = hoverTile.gx;
      const gy = hoverTile.gy;

      if (map.isBuildable(gx, gy)) {
        const config = TowerRegistry.getConfig(selected) as { cost?: number } | undefined;
        const cost = config?.cost || 50;
        if (store.spendGold(cost)) {
          const tower = TowerRegistry.create(selected, gx, gy);
          if (tower) {
            towers.push(tower);
          }
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    return () => {
      loop.stop();
      unsubPhase();
      projectileSystem.dispose();
      eventBus.off('enemy:killed', onEnemyKilled);
      eventBus.off('enemy:reached_end', onEnemyReachedEnd);
      eventBus.off('game:start', onGameStart);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
    };
  }, []); // Run once on mount — phase handled via subscribe

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{
        display: 'block',
        margin: '0 auto',
        background: '#1a1a2e',
        cursor: 'crosshair',
      }}
    />
  );
}
