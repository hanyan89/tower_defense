import { useGameStore } from '../store/gameStore';

export function HUD() {
  const gold = useGameStore(s => s.gold);
  const lives = useGameStore(s => s.lives);
  const wave = useGameStore(s => s.wave);
  const phase = useGameStore(s => s.phase);
  const pauseGame = useGameStore(s => s.pauseGame);

  const isPlaying = phase === 'playing';
  const isPaused = phase === 'paused';

  return (
    <div style={{
      display: 'flex',
      gap: '24px',
      padding: '12px 24px',
      background: 'rgba(0,0,0,0.6)',
      color: '#fff',
      fontFamily: 'sans-serif',
      fontSize: '18px',
      fontWeight: 'bold',
      width: '100%',
      justifyContent: 'center',
      marginBottom: '8px',
    }}>
      <span>💰 {gold}</span>
      <span>❤️ {lives}</span>
      <span>🌊 第 {wave} 波</span>
      {(isPlaying || isPaused) && (
        <button
          onClick={pauseGame}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '16px',
            fontFamily: 'sans-serif',
            fontWeight: 'bold',
            padding: '4px 16px',
          }}
        >
          {isPaused ? '▶ 继续' : '⏸ 暂停'}
        </button>
      )}
    </div>
  );
}
