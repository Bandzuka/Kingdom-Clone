// Tower Build Menu Component

import './TowerMenu.css';

export interface TowerMenuProps {
  position: { x: number; y: number };
  onSelectTower: (towerType: 'archer' | 'mage' | 'artillery' | 'barracks') => void;
  onClose: () => void;
}

interface TowerOption {
  type: 'archer' | 'mage' | 'artillery' | 'barracks';
  name: string;
  cost: number;
  icon: string;
  description: string;
}

const TOWER_OPTIONS: TowerOption[] = [
  {
    type: 'archer',
    name: 'Archer Tower',
    cost: 50,
    icon: '🏹',
    description: '⚡ Fast single-target damage',
  },
  {
    type: 'mage',
    name: 'Mage Tower',
    cost: 75,
    icon: '🔮',
    description: '🧊 Magic Bolt + Slow (20%)',
  },
  {
    type: 'artillery',
    name: 'Artillery',
    cost: 100,
    icon: '💣',
    description: '💥 Massive splash damage (80 radius)',
  },
  {
    type: 'barracks',
    name: 'Barracks',
    cost: 60,
    icon: '⚔️',
    description: '🛡️ Spawns soldiers every 10s',
  },
];

export function TowerMenu({ position, onSelectTower, onClose }: TowerMenuProps) {
  return (
    <>
      <div className="tower-menu-overlay" onClick={onClose} />
      <div
        className="tower-menu"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      >
        <div className="tower-menu-title">Build Tower</div>
        <div className="tower-menu-options">
          {TOWER_OPTIONS.map((tower) => (
            <div
              key={tower.type}
              className="tower-option"
              onClick={() => onSelectTower(tower.type)}
            >
              <div className="tower-option-icon">{tower.icon}</div>
              <div className="tower-option-info">
                <div className="tower-option-name">{tower.name}</div>
                <div className="tower-option-description">{tower.description}</div>
                <div className="tower-option-cost">💰 {tower.cost}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}




