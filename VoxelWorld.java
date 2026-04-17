/**
 * Interface that your game world should implement
 * This allows the AI to interact with the voxel environment
 */
public interface VoxelWorld {
    /**
     * Check if a block at the given coordinates is solid (not air)
     * @param x Block X coordinate
     * @param y Block Y coordinate
     * @param z Block Z coordinate
     * @return true if block is solid, false if air or invalid
     */
    boolean isBlockSolid(int x, int y, int z);
    
    /**
     * Cast a ray from start to end and check if it hits any blocks
     * Used for line-of-sight checks
     * @param start Starting position
     * @param end Ending position
     * @return true if ray hit a block, false if clear path
     */
    boolean raycastBlocks(Vector3 start, Vector3 end);
    
    /**
     * Get current game tick count (for timing attacks, etc.)
     * @return Current tick number
     */
    long getTickCount();
    
    /**
     * Get block type at coordinates (optional - for advanced AI)
     * @param x Block X coordinate
     * @param y Block Y coordinate
     * @param z Block Z coordinate
     * @return Block ID/type
     */
    default int getBlockType(int x, int y, int z) {
        return isBlockSolid(x, y, z) ? 1 : 0;
    }
}
