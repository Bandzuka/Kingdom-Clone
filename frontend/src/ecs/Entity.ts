// Entity Manager for ECS

import type { EntityId, GameComponent } from '../types';

export class EntityManager {
  private nextEntityId: EntityId = 1;
  private recycledIds: EntityId[] = [];
  private components: Map<EntityId, Map<string, GameComponent>> = new Map();
  private entities: Set<EntityId> = new Set();

  /**
   * Create a new entity and return its ID
   */
  createEntity(): EntityId {
    let id: EntityId;
    
    // Reuse recycled IDs for memory efficiency
    if (this.recycledIds.length > 0) {
      id = this.recycledIds.pop()!;
    } else {
      id = this.nextEntityId++;
    }
    
    this.entities.add(id);
    this.components.set(id, new Map());
    return id;
  }

  /**
   * Destroy an entity and recycle its ID
   */
  destroyEntity(entityId: EntityId): void {
    if (!this.entities.has(entityId)) {
      console.warn(`Attempted to destroy non-existent entity ${entityId}`);
      return;
    }

    this.components.delete(entityId);
    this.entities.delete(entityId);
    this.recycledIds.push(entityId);
  }

  /**
   * Add a component to an entity
   */
  addComponent<T extends GameComponent>(entityId: EntityId, component: T): void {
    const entityComponents = this.components.get(entityId);
    if (!entityComponents) {
      console.warn(`Entity ${entityId} does not exist`);
      return;
    }
    entityComponents.set(component.type, component);
  }

  /**
   * Get a specific component from an entity
   */
  getComponent<T extends GameComponent>(
    entityId: EntityId,
    componentType: string
  ): T | undefined {
    const entityComponents = this.components.get(entityId);
    return entityComponents?.get(componentType) as T | undefined;
  }

  /**
   * Check if an entity has a specific component
   */
  hasComponent(entityId: EntityId, componentType: string): boolean {
    return this.components.get(entityId)?.has(componentType) ?? false;
  }

  /**
   * Remove a component from an entity
   */
  removeComponent(entityId: EntityId, componentType: string): void {
    this.components.get(entityId)?.delete(componentType);
  }

  /**
   * Get all entities that have a specific set of components
   */
  getEntitiesWithComponents(...componentTypes: string[]): EntityId[] {
    const result: EntityId[] = [];
    
    for (const entityId of this.entities) {
      const hasAll = componentTypes.every(type => 
        this.hasComponent(entityId, type)
      );
      if (hasAll) {
        result.push(entityId);
      }
    }
    
    return result;
  }

  /**
   * Get all components of an entity
   */
  getAllComponents(entityId: EntityId): GameComponent[] {
    const entityComponents = this.components.get(entityId);
    if (!entityComponents) return [];
    return Array.from(entityComponents.values());
  }

  /**
   * Clear all entities and components
   */
  clear(): void {
    this.entities.clear();
    this.components.clear();
    this.recycledIds = [];
    this.nextEntityId = 1;
  }

  /**
   * Get the total number of active entities
   */
  getEntityCount(): number {
    return this.entities.size;
  }
}







