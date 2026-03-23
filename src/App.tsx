import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { TowerPanel } from './components/TowerPanel';
import { GameOverlay } from './components/GameOverlay';
import { useGameStore } from './store/gameStore';

export default function App() {
  const phase = useGameStore(s => s.phase);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      height: '100vh',
      background: '#1a1a2e',
      color: '#fff',
      fontFamily: 'sans-serif',
      paddingTop: '8px',
    }}>
      <HUD />
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', position: 'relative' }}>
        <TowerPanel />
        <div style={{ position: 'relative' }}>
          <GameCanvas />
          <GameOverlay />
        </div>
      </div>
      {phase === 'playing' && (
        <div style={{
          marginTop: '8px',
          fontSize: '12px',
          color: '#666',
        }}>
          点击塔按钮选择，再点击地图建造 | 敌人每15秒自动刷一波
        </div>
      )}
    </div>
  );
}
