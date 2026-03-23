import { useGameStore } from '../store/gameStore';
import * as arrowConfig from '../game/config/towers/tower-arrow.json';
import * as cannonConfig from '../game/config/towers/tower-cannon.json';
import * as iceConfig from '../game/config/towers/tower-ice.json';

const TOWERS = [
  arrowConfig as { id: string; name: string; cost: number; icon: string },
  cannonConfig as { id: string; name: string; cost: number; icon: string },
  iceConfig as { id: string; name: string; cost: number; icon: string },
];

export function TowerPanel() {
  const selectedTower = useGameStore(s => s.selectedTower);
  const selectTower = useGameStore(s => s.selectTower);
  const gold = useGameStore(s => s.gold);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '12px',
      background: 'rgba(0,0,0,0.5)',
      borderRadius: '8px',
      minWidth: '140px',
    }}>
      <div style={{ color: '#fff', fontFamily: 'sans-serif', fontSize: '14px', marginBottom: '4px', fontWeight: 'bold' }}>
        🗼 防御塔
      </div>
      {TOWERS.map(tower => {
        const canAfford = gold >= tower.cost;
        const isSelected = selectedTower === tower.id;
        return (
          <button
            key={tower.id}
            onClick={() => selectTower(isSelected ? null : tower.id)}
            style={{
              padding: '10px',
              background: isSelected ? '#4A7C59' : canAfford ? '#2a2a3e' : '#1a1a2e',
              border: isSelected ? '2px solid #4CAF50' : '1px solid #555',
              borderRadius: '6px',
              color: canAfford ? '#fff' : '#666',
              cursor: canAfford ? 'pointer' : 'not-allowed',
              fontFamily: 'sans-serif',
              fontSize: '13px',
              textAlign: 'left',
              opacity: canAfford ? 1 : 0.5,
            }}
          >
            <div style={{ fontSize: '20px' }}>{tower.icon || '🗼'}</div>
            <div style={{ fontWeight: 'bold' }}>{tower.name}</div>
            <div style={{ fontSize: '11px', color: '#aaa' }}>💰 {tower.cost}</div>
          </button>
        );
      })}
    </div>
  );
}
