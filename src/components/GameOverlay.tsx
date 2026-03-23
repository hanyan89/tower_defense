import { useGameStore } from '../store/gameStore';

export function GameOverlay() {
  const phase = useGameStore(s => s.phase);
  const startGame = useGameStore(s => s.startGame);
  const gold = useGameStore(s => s.gold);
  const lives = useGameStore(s => s.lives);

  if (phase === 'idle') {
    return (
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.7)',
        zIndex: 100,
      }}>
        <div style={{
          textAlign: 'center',
          color: '#fff',
          fontFamily: 'sans-serif',
          padding: '40px',
          background: 'rgba(30,30,50,0.95)',
          borderRadius: '16px',
          border: '2px solid #4A7C59',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏰</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>塔防游戏</div>
          <div style={{ fontSize: '14px', color: '#aaa', marginBottom: '24px' }}>
            在草地建造防御塔，阻止敌人通过！
          </div>
          <button
            onClick={startGame}
            style={{
              padding: '14px 32px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: '#4A7C59',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            开始游戏
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.8)',
        zIndex: 100,
      }}>
        <div style={{
          textAlign: 'center',
          color: '#fff',
          fontFamily: 'sans-serif',
          padding: '40px',
          background: 'rgba(60,20,20,0.95)',
          borderRadius: '16px',
          border: '2px solid #8B0000',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>💀</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>游戏结束</div>
          <div style={{ fontSize: '14px', color: '#aaa', marginBottom: '24px' }}>
            金币: {gold} | 生命: {lives}
          </div>
          <button
            onClick={startGame}
            style={{
              padding: '14px 32px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: '#8B0000',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            再来一局
          </button>
        </div>
      </div>
    );
  }

  return null;
}
