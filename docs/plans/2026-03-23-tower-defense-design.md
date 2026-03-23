# Tower Defense - Game Design Specification

## Overview

A 2.5D isometric tower defense game running in web browsers (PC + mobile). Built with Vite + React + TypeScript, Canvas rendering, and Zustand for state management.

**Core principle: Everything is extensible through data + registration. No hardcoded types.**

---

## 1. Technology Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Build | Vite | Fast HMR, industry standard |
| UI Framework | React 18 + TypeScript | DOM-based UI (HUD, panels, dialogs) |
| Game Rendering | Native HTML5 Canvas | 2.5D isometric control, performance |
| State | Zustand | Lightweight, game state management |
| Styling | CSS Modules | Scoped styles, no runtime cost |

---

## 2. Project Structure

```
src/
├── game/                    # Game core — framework-agnostic
│   ├── core/                # GameLoop, Collision, Vector math
│   ├── entities/            # Base classes: Entity, Tower, Enemy, Projectile
│   ├── systems/             # Game systems: Tower, Enemy, Wave, Damage
│   ├── config/              # Data-driven configs (JSON)
│   │   ├── towers/          # One file per tower type
│   │   ├── enemies/         # One file per enemy type
│   │   └── waves/           # Wave definitions
│   ├── registry/            # Registration centers
│   │   ├── TowerRegistry.ts
│   │   ├── EnemyRegistry.ts
│   │   └── MechanicRegistry.ts
│   └── map/                 # Map data, path definition, grid system
├── renderer/                # Canvas rendering layer
│   ├── IsometricRenderer.ts # Coordinate conversion, tile rendering
│   ├── EntityRenderer.ts    # Tower, enemy, projectile drawing
│   └── EffectRenderer.ts    # Particles, damage numbers, range indicators
├── components/              # React UI components
│   ├── GameCanvas.tsx        # Canvas mount point
│   ├── HUD.tsx               # Gold, wave, lives display
│   ├── TowerPanel.tsx        # Tower selection panel
│   └── GameOverlay.tsx       # Start/Pause/GameOver dialogs
├── store/
│   └── gameStore.ts          # Zustand global state
└── App.tsx
```

---

## 3. Architecture Principles

### Separation of Concerns
- `game/` is completely independent of the rendering layer
- Renderer maps `Entity` objects to canvas draw calls
- React components only handle DOM-based UI (HUD, panels)

### Data-Driven Design
- New tower/enemy types added via config files + registry
- No core code changes needed to add new entity types
- Config files use JSON; behavior logic uses TypeScript class inheritance

### System Plug-in Architecture
- Each game system implements a `System` interface
- Systems are registered with the `GameEngine` at startup
- New mechanics (e.g., buff auras, special abilities) added as new systems

### Event Bus Communication
- Systems communicate via an `EventBus`
- Decoupled: new systems don't modify existing system code

---

## 4. Extensibility: Adding New Content

### Adding a New Tower (3 steps)
1. Create `config/towers/tower-newtype.json` with stats (cost, damage, range, speed, projectile)
2. Create `towers/NewTower.ts` extending `Tower`, override `attack()` method
3. Register in `TowerRegistry.ts`; auto-appears in tower selection UI

### Adding a New Enemy (2 steps)
1. Create `config/enemies/enemy-newtype.json` with stats (hp, speed, reward, armor)
2. Create `enemies/NewEnemy.ts` extending `Enemy`, override `move()` if needed

### Adding a New Game Mechanic
1. Create a new `System` class (implements `System` interface)
2. Register with `GameEngine`: `engine.registerSystem(new BuffSystem())`
3. Zero changes to existing systems

---

## 5. Game Mechanics

### Economy
- **Starting gold**: Fixed per level
- **Kill reward**: Gold earned per enemy kill
- Mixed economy encourages both defensive setup and active play

### Wave System
- **Auto waves**: Basic enemy waves spawn on fixed intervals
- **Manual elite waves**: Player-triggered bonus waves with higher rewards
- Wave data defined in `config/waves/` for easy editing

### Combat
- Towers auto-target enemies in range
- Projectile-based attack with configurable speed/damage
- Collision detection via bounding box or distance

---

## 6. Initial Content (MVP)

### 3 Tower Types
1. **Arrow Tower** — Balanced range/damage, fast attack
2. **Cannon Tower** — Slow, high damage, splash
3. **Ice Tower** — Slows enemies, low damage

### 3-5 Enemy Types
1. **Grunt** — Basic, moderate HP and speed
2. **Speeder** — Fast, low HP
3. **Tank** — Slow, high HP, armor
4. **Swarm** — Spawns in groups, very low HP each
5. **Boss** — Rare, very high HP, special abilities

### Map
- Preset isometric tile-based map
- Defined path tiles and buildable tiles
- Path data separate from visuals (swap map data = new map)

---

## 7. 2.5D Isometric Rendering

### Coordinate System
- **World coordinates**: Standard (x, y) grid
- **Screen coordinates**: Isometric projection
  - Formula: `sx = (wx - wy) * tileWidth / 2`, `sy = (wx + wy) * tileHeight / 2`
  - Tile ratio: 2:1 (classic isometric)

### Render Order (back to front)
1. Ground tiles (map base)
2. Path tiles
3. Enemies (sorted by y-depth)
4. Towers (sorted by y-depth)
5. Projectiles and effects
6. React DOM overlay (HUD)

### Grid System
- Map divided into fixed-size tiles
- Towers placeable only on designated buildable tiles
- Path tiles defined in map config

---

## 8. Future Extension Points

| Direction | How to Extend |
|-----------|---------------|
| New tower types | Add config + register class |
| New enemy types | Add config + register class |
| New mechanics (auras, traps, heroes) | New System class |
| Procedural maps | Replace static map config with generator |
| Multi-lane maps | Extend path system |
| Upgrades/leveling | Tower config → upgrade tree JSON |
| Sound effects | AudioManager system, asset loading |
| Save/load | Serialize game state from Zustand store |
