/**
 * Node used in A* pathfinding algorithm
 */
public class PathNode implements Comparable<PathNode> {
    public Vector3 pos;
    public float gScore; // Cost from start to this node
    public float fScore; // gScore + heuristic (estimated total cost)
    
    public PathNode(Vector3 pos, float gScore, float fScore) {
        this.pos = pos;
        this.gScore = gScore;
        this.fScore = fScore;
    }
    
    @Override
    public int compareTo(PathNode other) {
        return Float.compare(this.fScore, other.fScore);
    }
}
