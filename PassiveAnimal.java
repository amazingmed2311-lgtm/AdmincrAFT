/**
 * Example passive mob - similar to Minecraft sheep or pigs
 * Wanders around and flees when attacked
 */
public class PassiveAnimal extends AIEntity {
    private static final float ANIMAL_SPEED = 0.08f;
    private static final float ANIMAL_HEALTH = 10.0f;
    private static final float ANIMAL_FLEE_RANGE = 12.0f;
    
    private int fleeTimer = 0;
    
    public PassiveAnimal(VoxelWorld world, float x, float y, float z) {
        super(world, x, y, z);
        
        // Set animal properties
        this.speed = ANIMAL_SPEED;
        this.health = ANIMAL_HEALTH;
        this.detectionRange = ANIMAL_FLEE_RANGE;
        
        // Animals start by wandering
        this.currentState = AIState.WANDER;
        setRandomWanderTarget();
    }
    
    @Override
    protected void updateAIBehavior(AIEntity player) {
        // Update flee timer
        if (fleeTimer > 0) {
            fleeTimer--;
            if (fleeTimer == 0) {
                currentState = AIState.IDLE;
                targetEntity = null;
            }
        }
        
        // Animals don't chase players, but might be curious
        if (currentState == AIState.IDLE || currentState == AIState.WANDER) {
            // Random wandering
            if (Math.random() < 0.02) {
                currentState = AIState.WANDER;
                setRandomWanderTarget();
            }
        }
        
        // Call parent behavior for movement
        super.updateAIBehavior(player);
    }
    
    @Override
    public void damage(float amount) {
        super.damage(amount);
        
        // Start fleeing when hurt
        if (health > 0) {
            currentState = AIState.FLEE;
            fleeTimer = 100; // Flee for ~5 seconds (100 ticks)
            
            // Find nearest threat (could be player or other entity)
            // For simplicity, just flee in random direction
            targetEntity = new AIEntity(world, 
                x + (float)(Math.random() - 0.5) * 10,
                y,
                z + (float)(Math.random() - 0.5) * 10
            );
        }
        
        // Animal hurt sound
        // world.playSound("animal_hurt", x, y, z);
    }
    
    @Override
    protected void onDeath() {
        // Drop meat, wool, etc.
        // world.spawnItem("meat", x, y, z);
        // world.playSound("animal_death", x, y, z);
        // world.removeEntity(this);
    }
    
    /**
     * Animals can be bred (optional feature)
     */
    public void feed() {
        // Healing effect
        health = Math.min(health + 5.0f, 10.0f);
        
        // Heart particles
        // world.spawnParticles("heart", x, y + 1, z);
    }
}
