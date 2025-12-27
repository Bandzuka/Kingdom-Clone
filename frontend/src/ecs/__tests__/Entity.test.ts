import { describe, it, expect, beforeEach } from 'vitest';
import { EntityManager } from '../Entity';
import type { PositionComponent } from '../../types';

describe('EntityManager', () => {
  let entityManager: EntityManager;

  beforeEach(() => {
    entityManager = new EntityManager();
  });

  it('should create entities with unique IDs', () => {
    const entity1 = entityManager.createEntity();
    const entity2 = entityManager.createEntity();
    
    expect(entity1).not.toBe(entity2);
    expect(entity1).toBeGreaterThan(0);
    expect(entity2).toBeGreaterThan(0);
  });

  it('should add and retrieve components', () => {
    const entityId = entityManager.createEntity();
    
    const position: PositionComponent = {
      type: 'position',
      entityId,
      x: 100,
      y: 200,
    };
    
    entityManager.addComponent(entityId, position);
    
    const retrieved = entityManager.getComponent<PositionComponent>(entityId, 'position');
    
    expect(retrieved).toBeDefined();
    expect(retrieved?.x).toBe(100);
    expect(retrieved?.y).toBe(200);
  });

  it('should check if entity has component', () => {
    const entityId = entityManager.createEntity();
    
    expect(entityManager.hasComponent(entityId, 'position')).toBe(false);
    
    entityManager.addComponent(entityId, {
      type: 'position',
      entityId,
      x: 0,
      y: 0,
    });
    
    expect(entityManager.hasComponent(entityId, 'position')).toBe(true);
  });

  it('should get entities with specific components', () => {
    const entity1 = entityManager.createEntity();
    const entity2 = entityManager.createEntity();
    const entity3 = entityManager.createEntity();
    
    // Entity 1: position + health
    entityManager.addComponent(entity1, { type: 'position', entityId: entity1, x: 0, y: 0 });
    entityManager.addComponent(entity1, { type: 'health', entityId: entity1, current: 100, max: 100, armor: 0 });
    
    // Entity 2: only position
    entityManager.addComponent(entity2, { type: 'position', entityId: entity2, x: 0, y: 0 });
    
    // Entity 3: position + health
    entityManager.addComponent(entity3, { type: 'position', entityId: entity3, x: 0, y: 0 });
    entityManager.addComponent(entity3, { type: 'health', entityId: entity3, current: 50, max: 50, armor: 5 });
    
    const entitiesWithBoth = entityManager.getEntitiesWithComponents('position', 'health');
    
    expect(entitiesWithBoth).toHaveLength(2);
    expect(entitiesWithBoth).toContain(entity1);
    expect(entitiesWithBoth).toContain(entity3);
    expect(entitiesWithBoth).not.toContain(entity2);
  });

  it('should recycle entity IDs', () => {
    const entity1 = entityManager.createEntity();
    entityManager.createEntity();
    
    entityManager.destroyEntity(entity1);
    
    const entity3 = entityManager.createEntity();
    
    // entity3 should reuse entity1's ID
    expect(entity3).toBe(entity1);
  });

  it('should remove components', () => {
    const entityId = entityManager.createEntity();
    
    entityManager.addComponent(entityId, {
      type: 'position',
      entityId,
      x: 100,
      y: 100,
    });
    
    expect(entityManager.hasComponent(entityId, 'position')).toBe(true);
    
    entityManager.removeComponent(entityId, 'position');
    
    expect(entityManager.hasComponent(entityId, 'position')).toBe(false);
  });

  it('should clear all entities', () => {
    entityManager.createEntity();
    entityManager.createEntity();
    entityManager.createEntity();
    
    expect(entityManager.getEntityCount()).toBe(3);
    
    entityManager.clear();
    
    expect(entityManager.getEntityCount()).toBe(0);
  });
});







