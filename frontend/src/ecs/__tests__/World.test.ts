import { describe, it, expect, beforeEach, vi } from 'vitest';
import { World } from '../World';

describe('World', () => {
  let world: World;

  beforeEach(() => {
    world = new World(12345); // Fixed seed for determinism
  });

  it('should initialize with a seed', () => {
    expect(world).toBeDefined();
    expect(world.entityManager).toBeDefined();
  });

  it('should produce deterministic random numbers', () => {
    const world1 = new World(12345);
    const world2 = new World(12345);
    
    const numbers1 = [world1.random(), world1.random(), world1.random()];
    const numbers2 = [world2.random(), world2.random(), world2.random()];
    
    expect(numbers1).toEqual(numbers2);
  });

  it('should generate different sequences for different seeds', () => {
    const world1 = new World(12345);
    const world2 = new World(54321);
    
    const num1 = world1.random();
    const num2 = world2.random();
    
    expect(num1).not.toBe(num2);
  });

  it('should generate random integers in range', () => {
    for (let i = 0; i < 100; i++) {
      const num = world.randomInt(0, 10);
      expect(num).toBeGreaterThanOrEqual(0);
      expect(num).toBeLessThan(10);
      expect(Number.isInteger(num)).toBe(true);
    }
  });

  it('should add and execute systems', () => {
    const mockSystemUpdate = vi.fn();
    
    world.addSystem({
      name: 'testSystem',
      priority: 1,
      update: mockSystemUpdate,
    });
    
    world.start();
    
    // Wait for a few ticks
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        world.stop();
        expect(mockSystemUpdate).toHaveBeenCalled();
        resolve();
      }, 100);
    });
  });

  it('should execute systems in priority order', () => {
    const executionOrder: number[] = [];
    
    world.addSystem({
      name: 'system2',
      priority: 2,
      update: () => executionOrder.push(2),
    });
    
    world.addSystem({
      name: 'system1',
      priority: 1,
      update: () => executionOrder.push(1),
    });
    
    world.addSystem({
      name: 'system3',
      priority: 3,
      update: () => executionOrder.push(3),
    });
    
    world.start();
    
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        world.stop();
        
        // Check that systems executed in order 1, 2, 3
        const uniqueOrder = [...new Set(executionOrder)];
        expect(uniqueOrder).toEqual([1, 2, 3]);
        
        resolve();
      }, 100);
    });
  });

  it('should reset RNG to initial seed', () => {
    const num1 = world.random();
    const num2 = world.random();
    
    world.resetRNG();
    
    const num3 = world.random();
    const num4 = world.random();
    
    expect(num3).toBe(num1);
    expect(num4).toBe(num2);
  });

  it('should clear the world', () => {
    world.entityManager.createEntity();
    world.entityManager.createEntity();
    
    world.addSystem({
      name: 'test',
      update: () => {},
    });
    
    world.start();
    
    expect(world.entityManager.getEntityCount()).toBe(2);
    
    world.clear();
    
    expect(world.entityManager.getEntityCount()).toBe(0);
    expect(world.getTick()).toBe(0);
  });
});







