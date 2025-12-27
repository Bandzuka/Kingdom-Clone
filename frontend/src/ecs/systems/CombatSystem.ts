// Combat System - Handles tower attacks and damage

import type { System } from '../World';
import type { World } from '../World';
import type {
  EntityId,
  PositionComponent,
  TargetingComponent,
  DamageComponent,
  HealthComponent,
  ProjectileComponent,
  TowerComponent,
  SlowEffectComponent,
} from '../../types';

export class CombatSystem implements System {
  name = 'combat';
  priority = 3;

  update(world: World): void {
    const currentTime = world.getTick();
    
    // Process towers attacking (exclude allied units - they use melee combat)
    const towers = world.entityManager.getEntitiesWithComponents('position', 'targeting', 'damage');

    for (const towerId of towers) {
      // Skip allied units - they have their own melee combat system
      if (world.entityManager.hasComponent(towerId, 'allied')) {
        continue;
      }
      
      const targeting = world.entityManager.getComponent<TargetingComponent>(towerId, 'targeting');
      const damage = world.entityManager.getComponent<DamageComponent>(towerId, 'damage');
      const position = world.entityManager.getComponent<PositionComponent>(towerId, 'position');

      if (!targeting || !damage || !position) continue;
      if (!targeting.targetId) continue;

      // Check if can attack (cooldown)
      const timeSinceLastAttack = currentTime - damage.lastAttackTime;
      const attackCooldown = 1000 / damage.attackSpeed; // Convert attacks per second to ms

      if (timeSinceLastAttack < attackCooldown / 30) continue; // Convert to ticks (30 TPS)

      // Check if target still exists and is in range
      const targetPos = world.entityManager.getComponent<PositionComponent>(
        targeting.targetId,
        'position'
      );

      if (!targetPos) {
        targeting.targetId = null;
        continue;
      }

      // Calculate distance to target
      const dx = targetPos.x - position.x;
      const dy = targetPos.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > targeting.range) {
        targeting.targetId = null;
        continue;
      }

      // Create projectile(s) based on tower type
      const tower = world.entityManager.getComponent<TowerComponent>(towerId, 'tower');
      const towerType = tower?.towerType || 'archer';
      
      if (towerType === 'archer') {
        // ARCHER: Single-target, fast attack
        this.createProjectile(world, towerId, targeting.targetId, position, damage, 'arrow');
      } else if (towerType === 'mage') {
        // MAGE: Single-target with slow effect
        console.log('🔮 Mage casts slow spell!');
        this.createProjectile(world, towerId, targeting.targetId, position, damage, 'lightning', {
          slowEffect: 0.2,    // 20% slow
          slowDuration: 60,   // 2 seconds at 30 TPS
        });
      } else if (towerType === 'artillery') {
        // ARTILLERY: Huge splash damage
        console.log('💣 Artillery fires explosive shell!');
        this.createProjectile(world, towerId, targeting.targetId, position, damage, 'cannonball', {
          splashRadius: 80,
        });
      } else {
        // Default projectile
        this.createProjectile(world, towerId, targeting.targetId, position, damage);
      }

      // Update last attack time
      damage.lastAttackTime = currentTime;
    }

    // Process projectiles
    this.updateProjectiles(world);
  }

  private createProjectile(
    world: World,
    _towerId: EntityId,
    targetId: EntityId,
    position: PositionComponent,
    damage: DamageComponent,
    projectileType: 'arrow' | 'magic' | 'cannonball' | 'lightning' = 'arrow',
    specialEffects?: {
      splashRadius?: number;
      slowEffect?: number;
      slowDuration?: number;
      chainTargets?: number;
    }
  ): void {
    const projectileId = world.entityManager.createEntity();

    // Add position
    world.entityManager.addComponent<PositionComponent>(projectileId, {
      type: 'position',
      entityId: projectileId,
      x: position.x,
      y: position.y,
    });

    // Projectile speeds vary by type
    const speeds = { arrow: 400, magic: 350, cannonball: 250, lightning: 600 };

    // Add projectile component with special effects
    world.entityManager.addComponent<ProjectileComponent>(projectileId, {
      type: 'projectile',
      entityId: projectileId,
      targetId,
      speed: speeds[projectileType],
      damage: damage.damage,
      armorPiercing: damage.armorPiercing,
      projectileType,
      ...specialEffects,
    });
  }
  
  // Private method - may be used in future for AoE targeting
  // @ts-expect-error - Unused private method kept for future use
  private findNearbyTargets(
    world: World,
    position: PositionComponent,
    range: number,
    maxTargets: number
  ): EntityId[] {
    const enemies = world.entityManager.getEntitiesWithComponents('position', 'enemy', 'health');
    const targets: { id: EntityId; distance: number }[] = [];
    
    for (const enemyId of enemies) {
      const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
      if (!enemyPos) continue;
      
      const dx = enemyPos.x - position.x;
      const dy = enemyPos.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= range) {
        targets.push({ id: enemyId, distance });
      }
    }
    
    // Sort by distance and return closest ones
    targets.sort((a, b) => a.distance - b.distance);
    return targets.slice(0, maxTargets).map(t => t.id);
  }

  private updateProjectiles(world: World): void {
    const projectiles = world.entityManager.getEntitiesWithComponents('position', 'projectile');
    const deltaTime = world.getDeltaTime();

    for (const projectileId of projectiles) {
      const position = world.entityManager.getComponent<PositionComponent>(projectileId, 'position');
      const projectile = world.entityManager.getComponent<ProjectileComponent>(
        projectileId,
        'projectile'
      );

      if (!position || !projectile) continue;

      // Get target position
      const targetPos = world.entityManager.getComponent<PositionComponent>(
        projectile.targetId,
        'position'
      );

      // If target doesn't exist, destroy projectile
      if (!targetPos) {
        world.entityManager.destroyEntity(projectileId);
        continue;
      }

      // Move towards target
      const dx = targetPos.x - position.x;
      const dy = targetPos.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Check if reached target
      if (distance < 10) {
        // Deal damage with special effects
        this.dealDamage(world, projectile.targetId, projectile.damage, projectile.armorPiercing);
        
        // Handle special effects
        if (projectile.splashRadius) {
          // ARTILLERY: Splash damage to nearby enemies
          console.log(`💥 Splash damage in ${projectile.splashRadius}px radius!`);
          this.applySplashDamage(world, targetPos, projectile.splashRadius, projectile.damage, projectile.armorPiercing);
        }
        
        if (projectile.slowEffect && projectile.slowDuration) {
          // MAGE: Apply slow effect
          this.applySlowEffect(world, projectile.targetId, projectile.slowEffect, projectile.slowDuration);
        }
        
        if (projectile.chainTargets && projectile.chainTargets > 0) {
          // MAGE: Chain lightning to nearby targets
          this.chainLightning(world, projectile.targetId, targetPos, projectile.chainTargets, projectile.damage, projectile.slowEffect, projectile.slowDuration);
        }
        
        // Destroy projectile
        world.entityManager.destroyEntity(projectileId);
        continue;
      }

      // Move projectile
      const moveSpeed = projectile.speed * deltaTime;
      position.x += (dx / distance) * moveSpeed;
      position.y += (dy / distance) * moveSpeed;
    }
  }

  private dealDamage(
    world: World,
    targetId: EntityId,
    damage: number,
    armorPiercing: boolean
  ): void {
    const health = world.entityManager.getComponent<HealthComponent>(targetId, 'health');
    if (!health) return;

    // Calculate actual damage
    let actualDamage = damage;
    if (!armorPiercing) {
      // Reduce damage by armor
      actualDamage = Math.max(1, damage - health.armor);
    }

    // Apply damage
    health.current = Math.max(0, health.current - actualDamage);
  }
  
  private applySplashDamage(
    world: World,
    impactPos: PositionComponent,
    splashRadius: number,
    damage: number,
    armorPiercing: boolean
  ): void {
    const enemies = world.entityManager.getEntitiesWithComponents('position', 'enemy', 'health');
    
    for (const enemyId of enemies) {
      const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
      if (!enemyPos) continue;
      
      const dx = enemyPos.x - impactPos.x;
      const dy = enemyPos.y - impactPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= splashRadius && distance > 0) {
        // Damage falls off with distance (50% damage at edge of radius)
        const damageMultiplier = 1 - (distance / splashRadius) * 0.5;
        const splashDamage = damage * damageMultiplier;
        this.dealDamage(world, enemyId, splashDamage, armorPiercing);
      }
    }
  }
  
  private applySlowEffect(
    world: World,
    targetId: EntityId,
    slowAmount: number,
    duration: number
  ): void {
    // Add or refresh slow effect component
    if (world.entityManager.hasComponent(targetId, 'slowEffect')) {
      const slowEffect = world.entityManager.getComponent<SlowEffectComponent>(targetId, 'slowEffect');
      if (slowEffect) {
        slowEffect.remainingTicks = Math.max(slowEffect.remainingTicks, duration);
        slowEffect.slowAmount = Math.max(slowEffect.slowAmount, slowAmount);
      }
    } else {
      console.log(`❄️ Enemy slowed by ${slowAmount * 100}% for ${(duration / 30).toFixed(1)}s`);
      world.entityManager.addComponent<SlowEffectComponent>(targetId, {
        type: 'slowEffect',
        entityId: targetId,
        slowAmount,
        remainingTicks: duration,
      });
    }
  }
  
  private chainLightning(
    world: World,
    originTargetId: EntityId,
    originPos: PositionComponent,
    remainingChains: number,
    damage: number,
    slowEffect?: number,
    slowDuration?: number
  ): void {
    if (remainingChains <= 0) return;
    
    const enemies = world.entityManager.getEntitiesWithComponents('position', 'enemy', 'health');
    const chainRange = 100; // Lightning can chain to enemies within 100 pixels
    let closestEnemy: { id: EntityId; distance: number } | null = null;
    
    for (const enemyId of enemies) {
      if (enemyId === originTargetId) continue; // Don't chain back to origin
      
      const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
      if (!enemyPos) continue;
      
      const dx = enemyPos.x - originPos.x;
      const dy = enemyPos.y - originPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= chainRange) {
        if (!closestEnemy || distance < closestEnemy.distance) {
          closestEnemy = { id: enemyId, distance };
        }
      }
    }
    
    if (closestEnemy) {
      console.log(`⚡ Lightning chains to another enemy!`);
      // Deal 70% damage to chained targets
      const chainDamage = damage * 0.7;
      this.dealDamage(world, closestEnemy.id, chainDamage, true);
      
      // Apply slow effect
      if (slowEffect && slowDuration) {
        this.applySlowEffect(world, closestEnemy.id, slowEffect, slowDuration);
      }
      
      // Continue chain (recursive)
      const nextPos = world.entityManager.getComponent<PositionComponent>(closestEnemy.id, 'position');
      if (nextPos) {
        this.chainLightning(world, closestEnemy.id, nextPos, remainingChains - 1, chainDamage, slowEffect, slowDuration);
      }
    }
  }
}




