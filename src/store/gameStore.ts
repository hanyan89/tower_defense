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
