// Targeting System - Finds targets for towers

import type { System } from '../World';
import type { World } from '../World';
import type { PositionComponent, TargetingComponent, HealthComponent } from '../../types';

export class TargetingSystem implements System {
  name = 'targeting';
  priority = 2;

  update(world: World): void {
    // Get all entities with targeting components (towers)
    const towers = world.entityManager.getEntitiesWithComponents('position', 'targeting');
    
    // Get all entities that can be targeted (enemies with health)
    const enemies = world.entityManager.getEntitiesWithComponents('position', 'health', 'enemy');

    for (const towerId of towers) {
      const towerPos = world.entityManager.getComponent<PositionComponent>(towerId, 'position');
      const targeting = world.entityManager.getComponent<TargetingComponent>(towerId, 'targeting');

      if (!towerPos || !targeting) continue;

      // Find valid targets in range
      let bestTarget = null;
      let bestValue = Infinity;

      for (const enemyId of enemies) {
        const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
        const enemyHealth = world.entityManager.getComponent<HealthComponent>(enemyId, 'health');

        if (!enemyPos || !enemyHealth || enemyHealth.current <= 0) continue;

        // Calculate distance
        const dx = enemyPos.x - towerPos.x;
        const dy = enemyPos.y - towerPos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Check if in range
        if (distance > targeting.range) continue;

        // Select based on targeting mode
        let value: number;
        switch (targeting.targetingMode) {
          case 'nearest':
            value = distance;
            break;
          case 'strongest':
            value = -enemyHealth.current; // Negative so we want the minimum
            break;
          case 'weakest':
            value = enemyHealth.current;
            break;
          case 'first':
            // For 'first', we'd need path progress - use nearest for now
            value = distance;
            break;
          default:
            value = distance;
        }

        // Update best target
        if (bestTarget === null || value < bestValue) {
          bestTarget = enemyId;
          bestValue = value;
        }
      }

      // Update targeting component
      targeting.targetId = bestTarget;
    }
  }
}







