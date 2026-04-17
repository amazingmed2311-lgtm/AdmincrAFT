# Minecraft-Like Game AI System

This is a complete AI system for voxel-based games like Minecraft. It includes pathfinding, behavior states, combat, and easy customization.

## Features

✅ **A* Pathfinding** - Smart navigation around obstacles in 3D voxel worlds
✅ **Behavior State Machine** - Idle, Wander, Chase, Attack, Flee states
✅ **Line-of-Sight Detection** - Mobs only react when they can see the player
✅ **Physics & Collision** - Gravity, jumping, block collision detection
✅ **Combat System** - Attack damage, knockback, health management
✅ **Easy to Extend** - Create custom mobs by extending AIEntity

## Files Included

1. **AIEntity.java** - Base class for all AI entities
2. **Vector3.java** - 3D vector math utilities
3. **PathNode.java** - Helper class for A* pathfinding
4. **VoxelWorld.java** - Interface your world must implement
5. **ZombieMob.java** - Example hostile mob
6. **PassiveAnimal.java** - Example peaceful mob
7. **GameIntegrationExample.java** - How to use it in your game

## Quick Start

### Step 1: Implement VoxelWorld Interface

Your game world class needs to implement the VoxelWorld interface:

```java
public class YourGameWorld implements VoxelWorld {
    
    @Override
    public boolean isBlockSolid(int x, int y, int z) {
        // Return true if block is solid, false if air
        return yourBlocks[x][y][z] != 0;
    }
    
    @Override
    public boolean raycastBlocks(Vector3 start, Vector3 end) {
        // Check if there are blocks between start and end
        // (See GameIntegrationExample.java for implementation)
    }
    
    @Override
    public long getTickCount() {
        return yourTickCounter;
    }
}
```

### Step 2: Create an Entity Manager

```java
public class EntityManager {
    private List<AIEntity> entities = new ArrayList<>();
    private VoxelWorld world;
    private AIEntity player;
    
    public EntityManager(VoxelWorld world) {
        this.world = world;
    }
    
    public void spawnZombie(float x, float y, float z) {
        entities.add(new ZombieMob(world, x, y, z));
    }
    
    public void updateAll() {
        for (AIEntity entity : entities) {
            entity.update(player);
        }
    }
}
```

### Step 3: Update in Game Loop

```java
// In your main game loop (called every tick)
entityManager.updateAll();

// Render all entities
for (AIEntity entity : entityManager.getEntities()) {
    renderEntityAt(entity.getX(), entity.getY(), entity.getZ());
}
```

## Creating Custom Mobs

Extend the AIEntity class and override methods:

```java
public class CreepyMob extends AIEntity {
    
    public CreepyMob(VoxelWorld world, float x, float y, float z) {
        super(world, x, y, z);
        this.speed = 0.2f;
        this.health = 30.0f;
        this.detectionRange = 25.0f;
    }
    
    @Override
    protected void updateAIBehavior(AIEntity player) {
        // Add custom behavior here
        
        // Then call parent for default behavior
        super.updateAIBehavior(player);
    }
    
    @Override
    protected void attackEntity(AIEntity target) {
        // Custom attack behavior
        target.damage(10.0f);
    }
}
```

## AI States Explained

- **IDLE** - Standing still, occasionally switches to wander
- **WANDER** - Walking to random nearby locations
- **CHASE_PLAYER** - Following the player using pathfinding
- **ATTACK** - Close enough to player, performing attacks
- **FLEE** - Running away from threats (passive mobs)

## Customization Tips

### 1. Change Movement Speed
```java
this.speed = 0.15f; // Faster mob
```

### 2. Change Detection Range
```java
this.detectionRange = 30.0f; // Can see player from farther
```

### 3. Make Mob Jump Higher
```java
@Override
protected void jump() {
    if (isOnGround) {
        velocityY = 0.6f; // Higher jump
    }
}
```

### 4. Add Special Abilities
```java
@Override
protected void updateAIBehavior(AIEntity player) {
    // Teleport when low health
    if (health < 5.0f && Math.random() < 0.01) {
        x = player.x + (float)(Math.random() - 0.5) * 20;
        z = player.z + (float)(Math.random() - 0.5) * 20;
    }
    
    super.updateAIBehavior(player);
}
```

### 5. Create Flying Mobs
```java
@Override
protected void move(float dx, float dy, float dz) {
    // Disable gravity for flying
    x += dx;
    y += dy;
    z += dz;
    // No collision check for flying mobs
}
```

## Optimization Tips

### For Many Entities (100+):

1. **Limit Pathfinding Updates**
   - Don't recalculate path every tick
   - Update path every 10-20 ticks instead

2. **Use Spatial Partitioning**
   - Only update entities near the player
   - Put distant entities to "sleep"

3. **Simplify Distant Mobs**
   - Use simpler behavior for far-away entities
   - Reduce pathfinding quality for distant mobs

4. **Async Pathfinding**
   - Calculate paths in separate threads
   - Spread pathfinding over multiple frames

Example optimization:
```java
// Only update entities within 64 blocks
if (distanceTo(player) < 64.0f) {
    entity.update(player);
} else {
    // Simple update without pathfinding
    entity.simpleUpdate();
}
```

## Performance Notes

- **A* Pathfinding** limits itself to 500 nodes checked
- Entities check for path updates randomly (5% chance per tick)
- Collision checks only examine nearby blocks
- Line-of-sight uses simple raycast

## Common Issues

### Issue: Mobs get stuck in blocks
**Solution:** Increase collision box size or improve collision detection

### Issue: Pathfinding fails
**Solution:** Check that VoxelWorld.isBlockSolid() returns correct values

### Issue: Mobs don't see player
**Solution:** Verify raycastBlocks() implementation is correct

### Issue: Too much lag with many mobs
**Solution:** Implement the optimization tips above

## Next Steps

1. ✅ Integrate with your existing world
2. ✅ Test with a few mobs
3. ✅ Create custom mob types
4. ✅ Add sounds and particles
5. ✅ Implement mob spawning system
6. ✅ Add AI behavior variety
7. ✅ Optimize for performance

## Example Mob Ideas

- **Archer Mob** - Shoots projectiles from distance
- **Boss Mob** - Multiple phases, special attacks
- **Flying Mob** - Ignores ground pathfinding
- **Pack Hunter** - Coordinates with nearby mobs
- **Exploding Mob** - Runs at player and explodes
- **Neutral Mob** - Only attacks when provoked
- **Pet/Companion** - Follows and helps player

## License

Free to use in your game! No attribution required.
