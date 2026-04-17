/**
 * EXAMPLE: How to integrate AI entities into your game
 * 
 * This shows you how to use the AI system with your existing game structure
 */

import java.util.*;

public class GameIntegrationExample {
    
    /**
     * Example 1: Your game world class should implement VoxelWorld
     */
    public static class MyGameWorld implements VoxelWorld {
        private int[][][] blocks; // Your voxel data [x][y][z]
        private long tickCounter = 0;
        
        public MyGameWorld(int sizeX, int sizeY, int sizeZ) {
            blocks = new int[sizeX][sizeY][sizeZ];
            // Initialize your world...
        }
        
        @Override
        public boolean isBlockSolid(int x, int y, int z) {
            // Check bounds
            if (x < 0 || y < 0 || z < 0 || 
                x >= blocks.length || y >= blocks[0].length || z >= blocks[0][0].length) {
                return true; // Out of bounds = solid
            }
            
            // 0 = air, anything else = solid block
            return blocks[x][y][z] != 0;
        }
        
        @Override
        public boolean raycastBlocks(Vector3 start, Vector3 end) {
            // Simple raycast implementation
            float dx = end.x - start.x;
            float dy = end.y - start.y;
            float dz = end.z - start.z;
            float distance = (float)Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            int steps = (int)(distance * 2); // Sample along ray
            
            for (int i = 0; i <= steps; i++) {
                float t = i / (float)steps;
                int x = (int)(start.x + dx * t);
                int y = (int)(start.y + dy * t);
                int z = (int)(start.z + dz * t);
                
                if (isBlockSolid(x, y, z)) {
                    return true; // Hit a block
                }
            }
            
            return false; // Clear line of sight
        }
        
        @Override
        public long getTickCount() {
            return tickCounter;
        }
        
        public void tick() {
            tickCounter++;
        }
    }
    
    /**
     * Example 2: Managing AI entities in your game
     */
    public static class EntityManager {
        private List<AIEntity> entities;
        private MyGameWorld world;
        private AIEntity player;
        
        public EntityManager(MyGameWorld world) {
            this.entities = new ArrayList<>();
            this.world = world;
        }
        
        public void setPlayer(AIEntity player) {
            this.player = player;
        }
        
        // Spawn a zombie at a location
        public void spawnZombie(float x, float y, float z) {
            ZombieMob zombie = new ZombieMob(world, x, y, z);
            entities.add(zombie);
        }
        
        // Spawn a passive animal
        public void spawnAnimal(float x, float y, float z) {
            PassiveAnimal animal = new PassiveAnimal(world, x, y, z);
            entities.add(animal);
        }
        
        // Update all entities (call this every game tick)
        public void updateAllEntities() {
            // Remove dead entities
            entities.removeIf(entity -> entity.getHealth() <= 0);
            
            // Update each entity
            for (AIEntity entity : entities) {
                entity.update(player);
            }
        }
        
        // Get all entities for rendering
        public List<AIEntity> getEntities() {
            return entities;
        }
    }
    
    /**
     * Example 3: Main game loop integration
     */
    public static void exampleGameLoop() {
        // Create world
        MyGameWorld world = new MyGameWorld(256, 128, 256);
        
        // Create entity manager
        EntityManager entityManager = new EntityManager(world);
        
        // Create player (you would use your actual player class)
        AIEntity player = new AIEntity(world, 128, 64, 128);
        entityManager.setPlayer(player);
        
        // Spawn some mobs
        entityManager.spawnZombie(140, 64, 140);
        entityManager.spawnZombie(120, 64, 130);
        entityManager.spawnAnimal(130, 64, 135);
        entityManager.spawnAnimal(135, 64, 140);
        
        // Game loop
        while (true) {
            // Update world
            world.tick();
            
            // Update all AI entities
            entityManager.updateAllEntities();
            
            // Render entities
            for (AIEntity entity : entityManager.getEntities()) {
                // Your rendering code here
                renderEntity(entity);
            }
            
            // Sleep to maintain FPS
            try {
                Thread.sleep(50); // 20 TPS (ticks per second)
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }
    
    // Dummy render method (replace with your actual rendering)
    private static void renderEntity(AIEntity entity) {
        // Draw entity at (entity.getX(), entity.getY(), entity.getZ())
        // Use entity.getYaw() for rotation
        // Different rendering for different mob types
        
        if (entity instanceof ZombieMob) {
            // Render zombie model
        } else if (entity instanceof PassiveAnimal) {
            // Render animal model
        }
    }
    
    /**
     * Example 4: Advanced - Custom mob with unique behavior
     */
    public static class SpiderMob extends AIEntity {
        public SpiderMob(VoxelWorld world, float x, float y, float z) {
            super(world, x, y, z);
            this.speed = 0.15f; // Spiders are faster
            this.health = 16.0f;
        }
        
        @Override
        protected void updateAIBehavior(AIEntity player) {
            // Spiders can climb walls!
            if (isAgainstWall()) {
                velocityY = 0.1f; // Climb up
            }
            
            // Spiders jump at players
            if (currentState == AIState.CHASE_PLAYER && 
                distanceTo(targetEntity) < 5.0f && 
                isOnGround && 
                Math.random() < 0.05) {
                
                // Leap towards player
                float dx = targetEntity.x - x;
                float dz = targetEntity.z - z;
                float dist = (float)Math.sqrt(dx*dx + dz*dz);
                
                velocityX = (dx / dist) * 0.6f;
                velocityZ = (dz / dist) * 0.6f;
                velocityY = 0.5f;
            }
            
            super.updateAIBehavior(player);
        }
        
        private boolean isAgainstWall() {
            // Check if touching a wall
            return world.isBlockSolid((int)(x + 1), (int)y, (int)z) ||
                   world.isBlockSolid((int)(x - 1), (int)y, (int)z) ||
                   world.isBlockSolid((int)x, (int)y, (int)(z + 1)) ||
                   world.isBlockSolid((int)x, (int)y, (int)(z - 1));
        }
    }
}
